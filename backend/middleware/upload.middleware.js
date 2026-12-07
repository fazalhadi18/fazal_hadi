import multer from 'multer';
import cloudinary from '../library/cloudinary.js';
import { isCloudinaryConfigured } from '../library/cloudinary.js';
import Asset from '../models/Asset.model.js';
import { ApiError } from '../utils/helper.js';

// Images go through the API (Vercel body limit is ~4.5 MB, so cap at 4 MB).
export const IMAGE_MAX_BYTES = 4 * 1024 * 1024;
// Videos are uploaded directly from the browser with a signed request (see signedUploadParams).
export const VIDEO_MAX_BYTES = 500 * 1024 * 1024;
export const VIDEO_CHUNK_BYTES = 3 * 1024 * 1024;

export const canStoreUploadsLocally = () => !process.env.VERCEL && process.env.NODE_ENV !== 'production';

export const requireCloudinary = (_req, _res, next) => {
  if (!isCloudinaryConfigured()) return next(new ApiError(503, 'Video uploads need Cloudinary'));
  next();
};

export const requireImageStorage = (_req, _res, next) => next();

export async function saveBufferToDb(req, file) {
  const asset = await Asset.create({
    contentType: file.mimetype,
    filename: file.originalname || '',
    size: file.size ?? file.buffer.length,
    data: file.buffer,
  });
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  return { url: `${baseUrl}/api/uploads/${asset._id}`, publicId: `db:${asset._id}` };
}

const ALLOWED_IMAGES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_VIDEOS = ['video/mp4', 'video/quicktime', 'video/webm', 'video/x-matroska', 'video/x-msvideo'];

export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: IMAGE_MAX_BYTES, files: 1 },
  fileFilter: (_req, file, cb) =>
    ALLOWED_IMAGES.includes(file.mimetype) ? cb(null, true) : cb(new ApiError(400, 'Only JPG, PNG or WebP images are allowed')),
}).single('image');

export const uploadSmallVideo = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: IMAGE_MAX_BYTES, files: 1 },
  fileFilter: (_req, file, cb) =>
    ALLOWED_VIDEOS.includes(file.mimetype) ? cb(null, true) : cb(new ApiError(400, 'Use an MP4, MOV, WebM, MKV or AVI video')),
}).single('video');

export const uploadVideoChunk = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: VIDEO_CHUNK_BYTES, files: 1 },
}).single('chunk');

export const uploadResume = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const isPdf = file.mimetype === 'application/pdf' && /\.pdf$/i.test(file.originalname);
    cb(isPdf ? null : new ApiError(400, 'Resume must be a PDF file'), isPdf);
  },
}).single('resume');

export const uploadBufferToCloudinary = (buffer, folder = 'fazal-hadi/images') =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image', transformation: [{ width: 1600, crop: 'limit', quality: 'auto', fetch_format: 'auto' }] },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(buffer);
  });

/** Parameters the browser needs to upload straight to Cloudinary. The API secret never leaves the server. */
export const signedUploadParams = (resourceType) => {
  const timestamp = Math.round(Date.now() / 1000);
  const folder = `fazal-hadi/${resourceType}s`;
  const signature = cloudinary.utils.api_sign_request({ timestamp, folder }, process.env.CLOUDINARY_API_SECRET);
  return {
    signature,
    timestamp,
    folder,
    resourceType,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    maxBytes: resourceType === 'video' ? VIDEO_MAX_BYTES : IMAGE_MAX_BYTES,
  };
};
