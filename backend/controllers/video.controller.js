import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import Video from '../models/Video.model.js';
import Category from '../models/Category.model.js';
import cloudinary, { deleteAsset, isCloudinaryConfigured, isOwnCloudinaryUrl } from '../library/cloudinary.js';
import { canStoreUploadsLocally, signedUploadParams, uploadBufferToCloudinary } from '../middleware/upload.middleware.js';
import { ApiError, asyncHandler, escapeRegex } from '../utils/helper.js';

const FIELDS = ['title', 'description', 'thumbnail', 'thumbnailPublicId', 'videoSource', 'videoUrl', 'cloudinaryPublicId', 'category', 'projectDate', 'duration', 'featured', 'status'];
const pick = (body) => Object.fromEntries(FIELDS.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));

async function assertValidVideo(data) {
  if (!(await Category.exists({ slug: data.category }))) throw new ApiError(422, 'Unknown category');
  const host = new URL(data.videoUrl).hostname.replace(/^www\./, '');
  if (data.videoSource === 'youtube' && !['youtube.com', 'm.youtube.com', 'youtu.be'].includes(host)) throw new ApiError(422, 'Enter a valid YouTube URL');
  if (data.videoSource === 'vimeo' && !['vimeo.com', 'player.vimeo.com'].includes(host)) throw new ApiError(422, 'Enter a valid Vimeo URL');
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
  if (!canStoreUploadsLocally()) throw new ApiError(503, 'Image uploads need Cloudinary outside local development');
  const extension = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }[req.file.mimetype];
  const filename = `${randomUUID()}${extension}`;
  const uploadDir = fileURLToPath(new URL('../uploads/', import.meta.url));
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, filename), req.file.buffer);
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  res.status(201).json({ success: true, data: { url: `${baseUrl}/uploads/${filename}`, publicId: `local:${filename}` } });
});

export { cloudinary };
