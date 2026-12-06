import { Router } from 'express';
import mongoose from 'mongoose';
import Asset from '../models/Asset.model.js';
import { ApiError, asyncHandler } from '../utils/helper.js';

const router = Router();

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'File not found');
    const asset = await Asset.findById(id);
    if (!asset) throw new ApiError(404, 'File not found');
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
