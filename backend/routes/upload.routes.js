import { Router } from 'express';
import mongoose from 'mongoose';
import Asset from '../models/Asset.model.js';
import AssetChunk from '../models/AssetChunk.model.js';
import { VIDEO_CHUNK_BYTES } from '../middleware/upload.middleware.js';
import { ApiError, asyncHandler } from '../utils/helper.js';

const router = Router();

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'File not found');
    const asset = await Asset.findById(id);
    if (!asset) throw new ApiError(404, 'File not found');
    if (asset.chunked) {
      const rangeMatch = req.headers.range?.match(/^bytes=(\d*)-(\d*)$/);
      let start = 0;
      let end = asset.size - 1;
      if (rangeMatch) {
        if (!rangeMatch[1] && rangeMatch[2]) start = Math.max(0, asset.size - Number(rangeMatch[2]));
        else start = Number(rangeMatch[1] || 0);
        if (rangeMatch[2] && rangeMatch[1]) end = Math.min(Number(rangeMatch[2]), asset.size - 1);
        if (start > end || start >= asset.size) return res.status(416).set('Content-Range', `bytes */${asset.size}`).end();
        res.status(206).set('Content-Range', `bytes ${start}-${end}/${asset.size}`);
      }
      const first = Math.floor(start / VIDEO_CHUNK_BYTES);
      const last = Math.floor(end / VIDEO_CHUNK_BYTES);
      res.set('Content-Type', asset.contentType);
      res.set('Accept-Ranges', 'bytes');
      res.set('Cache-Control', 'public, max-age=31536000, immutable');
      res.set('Content-Length', String(end - start + 1));
      res.removeHeader('X-Frame-Options');
      res.set('Content-Security-Policy', 'frame-ancestors *');
      for (let i = first; i <= last; i += 1) {
        const chunk = await AssetChunk.findOne({ assetId: asset._id, index: i }).lean();
        if (!chunk) throw new ApiError(500, 'Video data is incomplete');
        const from = i === first ? start - i * VIDEO_CHUNK_BYTES : 0;
        const to = i === last ? end - i * VIDEO_CHUNK_BYTES + 1 : chunk.data.length;
        res.write(chunk.data.subarray(from, to));
      }
      return res.end();
    }
    const buf = asset.data;
    res.set('Content-Type', asset.contentType);
    res.set('Accept-Ranges', 'bytes');
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    res.removeHeader('X-Frame-Options');
    res.set('Content-Security-Policy', 'frame-ancestors *');
    if (asset.contentType === 'application/pdf') {
      const safeName = (asset.filename || 'resume.pdf').replace(/["\\/\r\n]/g, '_');
      res.set('Content-Disposition', req.query.download === '1' ? `attachment; filename="${safeName}"` : `inline; filename="${safeName}"`);
    }

    const range = req.headers.range;
    const match = range?.match(/^bytes=(\d*)-(\d*)$/);
    if (match) {
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Math.min(Number(match[2]), buf.length - 1) : buf.length - 1;
      if (start <= end && start < buf.length) {
        res.status(206);
        res.set('Content-Range', `bytes ${start}-${end}/${buf.length}`);
        res.set('Content-Length', String(end - start + 1));
        return res.send(buf.subarray(start, end + 1));
      }
    }
    res.set('Content-Length', String(buf.length));
    res.send(buf);
  })
);

export default router;
