import Video from '../models/Video.model.js';
import mongoose from 'mongoose';
import Asset from '../models/Asset.model.js';
import AssetChunk from '../models/AssetChunk.model.js';
import Category from '../models/Category.model.js';
import cloudinary, { deleteAsset, isCloudinaryConfigured, isOwnCloudinaryUrl } from '../library/cloudinary.js';
import { saveBufferToDb, signedUploadParams, uploadBufferToCloudinary, VIDEO_CHUNK_BYTES, VIDEO_MAX_BYTES } from '../middleware/upload.middleware.js';
import { ApiError, asyncHandler, escapeRegex } from '../utils/helper.js';

const FIELDS = ['title', 'description', 'thumbnail', 'thumbnailPublicId', 'videoSource', 'videoUrl', 'cloudinaryPublicId', 'category', 'projectDate', 'duration', 'featured', 'status'];
const pick = (body) => Object.fromEntries(FIELDS.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));

async function assertValidVideo(data) {
  if (!(await Category.exists({ slug: data.category }))) throw new ApiError(422, 'Unknown category');
  const host = new URL(data.videoUrl).hostname.replace(/^www\./, '');
  if (data.videoSource === 'youtube' && !['youtube.com', 'm.youtube.com', 'youtu.be'].includes(host)) throw new ApiError(422, 'Enter a valid YouTube URL');
  if (data.videoSource === 'vimeo' && !['vimeo.com', 'player.vimeo.com'].includes(host)) throw new ApiError(422, 'Enter a valid Vimeo URL');
  if (data.videoSource === 'google-drive') {
    const driveId = new URL(data.videoUrl).searchParams.get('id') || data.videoUrl.match(/\/file\/d\/([^/]+)/)?.[1];
    if (host !== 'drive.google.com' || !driveId || !/^[\w-]+$/.test(driveId)) throw new ApiError(422, 'Enter a valid Google Drive share link');
  }
  if (data.videoSource === 'upload') {
    if (!isOwnCloudinaryUrl(data.videoUrl) || !data.cloudinaryPublicId) throw new ApiError(422, 'Upload a video file first');
  }
  if (data.thumbnail && !isOwnCloudinaryUrl(data.thumbnail) && data.thumbnailPublicId) throw new ApiError(422, 'Invalid thumbnail');
}

export const listVideos = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 9));
  const adminView = Boolean(req.admin) && req.query.all === 'true';

  const filter = {};
  if (!adminView) filter.status = 'published'; // drafts are never public
  else if (['draft', 'published'].includes(req.query.status)) filter.status = req.query.status;
  if (req.query.category && req.query.category !== 'all') filter.category = String(req.query.category);
  if (req.query.featured === 'true') filter.featured = true;
  if (req.query.search) {
    const rx = new RegExp(escapeRegex(String(req.query.search).slice(0, 60)), 'i');
    filter.$or = [{ title: rx }, { description: rx }];
  }

  const [data, total] = await Promise.all([
    Video.find(filter).sort({ featured: -1, projectDate: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Video.countDocuments(filter),
  ]);
  res.json({ success: true, data, pagination: { page, limit, total, pages: Math.ceil(total / limit), hasMore: page * limit < total } });
});

export const getVideo = asyncHandler(async (req, res) => {
  const video = await Video.findById(req.params.id).lean();
  if (!video || (video.status !== 'published' && !req.admin)) throw new ApiError(404, 'Video not found');
  res.json({ success: true, data: video });
});

export const createVideo = asyncHandler(async (req, res) => {
  const data = pick(req.body);
  await assertValidVideo(data);
  const video = await Video.create(data);
  res.status(201).json({ success: true, data: video });
});

export const updateVideo = asyncHandler(async (req, res) => {
  const video = await Video.findById(req.params.id);
  if (!video) throw new ApiError(404, 'Video not found');
  const data = pick(req.body);
  await assertValidVideo({ ...video.toObject(), ...data });

  // Remove assets that were replaced so Cloudinary does not fill up with orphans.
  if (video.cloudinaryPublicId && video.cloudinaryPublicId !== (data.cloudinaryPublicId ?? video.cloudinaryPublicId)) await deleteAsset(video.cloudinaryPublicId, 'video');
  if (video.thumbnailPublicId && video.thumbnailPublicId !== (data.thumbnailPublicId ?? video.thumbnailPublicId)) await deleteAsset(video.thumbnailPublicId, 'image');
  if (data.videoSource && data.videoSource !== 'upload' && video.cloudinaryPublicId) { await deleteAsset(video.cloudinaryPublicId, 'video'); data.cloudinaryPublicId = ''; }

  video.set(data);
  await video.save();
  res.json({ success: true, data: video });
});

export const deleteVideo = asyncHandler(async (req, res) => {
  const video = await Video.findById(req.params.id);
  if (!video) throw new ApiError(404, 'Video not found');
  await Promise.all([deleteAsset(video.cloudinaryPublicId, 'video'), deleteAsset(video.thumbnailPublicId, 'image')]);
  await video.deleteOne();
  res.json({ success: true, message: 'Video deleted' });
});

export const setVideoStatus = asyncHandler(async (req, res) => {
  const video = await Video.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!video) throw new ApiError(404, 'Video not found');
  res.json({ success: true, data: video });
});

export const getUploadSignature = asyncHandler(async (req, res) => {
  const resourceType = req.query.resourceType === 'image' ? 'image' : 'video';
  if (!isCloudinaryConfigured()) throw new ApiError(503, 'Uploads are unavailable because Cloudinary is not configured');
  res.json({ success: true, data: signedUploadParams(resourceType) });
});

export const uploadImageFile = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No image provided');
  if (isCloudinaryConfigured()) {
    const r = await uploadBufferToCloudinary(req.file.buffer);
    return res.status(201).json({ success: true, data: { url: r.secure_url, publicId: r.public_id } });
  }
  res.status(201).json({ success: true, data: await saveBufferToDb(req, req.file) });
});

export const uploadSmallVideoFile = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No video provided');
  res.status(201).json({ success: true, data: await saveBufferToDb(req, req.file) });
});

export const startChunkedVideoUpload = asyncHandler(async (req, res) => {
  const { filename, size, contentType, chunks } = req.body;
  const allowedTypes = ['video/mp4', 'video/quicktime', 'video/webm', 'video/x-matroska', 'video/x-msvideo'];
  if (!Number.isSafeInteger(size) || size < 1 || size > VIDEO_MAX_BYTES || !allowedTypes.includes(contentType) || !Number.isInteger(chunks) || chunks !== Math.ceil(size / VIDEO_CHUNK_BYTES)) {
    throw new ApiError(422, 'Invalid video upload details');
  }
  const asset = await Asset.create({ contentType, filename: String(filename || '').slice(0, 255), size, chunked: true });
  res.status(201).json({ success: true, data: { uploadId: String(asset._id), chunkSize: VIDEO_CHUNK_BYTES } });
});

export const saveVideoChunk = asyncHandler(async (req, res) => {
  const { id, index } = req.params;
  if (!mongoose.isValidObjectId(id) || !Number.isInteger(Number(index)) || !req.file) throw new ApiError(400, 'Invalid video chunk');
  const asset = await Asset.findById(id);
  const chunkIndex = Number(index);
  const expectedCount = Math.ceil(asset?.size / VIDEO_CHUNK_BYTES);
  if (!asset?.chunked || chunkIndex < 0 || chunkIndex >= expectedCount) throw new ApiError(404, 'Upload not found');
  const expectedSize = chunkIndex === expectedCount - 1 ? asset.size - chunkIndex * VIDEO_CHUNK_BYTES : VIDEO_CHUNK_BYTES;
  if (req.file.size !== expectedSize) throw new ApiError(422, 'Video chunk has an invalid size');
  await AssetChunk.findOneAndUpdate({ assetId: asset._id, index: chunkIndex }, { data: req.file.buffer }, { upsert: true, new: true });
  res.json({ success: true });
});

export const finishChunkedVideoUpload = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'Upload not found');
  const asset = await Asset.findById(id);
  if (!asset?.chunked) throw new ApiError(404, 'Upload not found');
  const count = Math.ceil(asset.size / VIDEO_CHUNK_BYTES);
  const chunks = await AssetChunk.countDocuments({ assetId: asset._id });
  if (chunks !== count) throw new ApiError(422, 'Video upload is incomplete');
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  res.status(201).json({ success: true, data: { url: `${baseUrl}/api/uploads/${asset._id}`, publicId: `db:${asset._id}` } });
});

export const cancelChunkedVideoUpload = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.json({ success: true });
  await Promise.all([Asset.deleteOne({ _id: id, chunked: true }), AssetChunk.deleteMany({ assetId: id })]);
  res.json({ success: true });
});

export { cloudinary };
