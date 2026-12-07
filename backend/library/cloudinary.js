import { v2 as cloudinary } from 'cloudinary';
import { unlink } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import mongoose from 'mongoose';
import Asset from '../models/Asset.model.js';
import AssetChunk from '../models/AssetChunk.model.js';

export const isCloudinaryConfigured = () =>
  Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

/** Delete an asset. Never throws – a missing asset must not block a DB delete. */
export async function deleteAsset(publicId, resourceType = 'image') {
  if (!publicId) return;
  if (publicId.startsWith('local:')) {
    const filename = path.basename(publicId.slice('local:'.length));
    if (filename !== publicId.slice('local:'.length)) return;
    try { await unlink(fileURLToPath(new URL(`../uploads/${filename}`, import.meta.url))); } catch (err) {
      if (err.code !== 'ENOENT') console.error('Local upload delete failed:', err.message);
    }
    return;
  }
  if (publicId.startsWith('db:')) {
    const id = publicId.slice('db:'.length);
    if (mongoose.isValidObjectId(id)) {
      try {
        await Promise.all([Asset.findByIdAndDelete(id), AssetChunk.deleteMany({ assetId: id })]);
      } catch (err) {
        console.error(`DB asset delete failed (${id}):`, err.message);
      }
    }
    return;
  }
  if (!isCloudinaryConfigured()) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType, invalidate: true });
  } catch (err) {
    console.error(`Cloudinary delete failed (${publicId}):`, err.message);
  }
}

/** True if the URL really points at this project's Cloudinary account. */
export function isOwnCloudinaryUrl(url) {
  try {
    const u = new URL(url);
    if (/^\/api\/uploads\/[a-f0-9]{24}$/i.test(u.pathname)) return true;
    if (!process.env.VERCEL && process.env.NODE_ENV !== 'production' && u.pathname.startsWith('/uploads/')) return true;
    if (!isCloudinaryConfigured()) return false;
    return u.hostname === 'res.cloudinary.com' && u.pathname.startsWith(`/${process.env.CLOUDINARY_CLOUD_NAME}/`);
  } catch {
    return false;
  }
}

export default cloudinary;
