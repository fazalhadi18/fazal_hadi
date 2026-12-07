import { Router } from 'express';
import { body, param } from 'express-validator';
import { listVideos, getVideo, createVideo, updateVideo, deleteVideo, setVideoStatus, getUploadSignature, uploadImageFile, uploadSmallVideoFile, startChunkedVideoUpload, saveVideoChunk, finishChunkedVideoUpload, cancelChunkedVideoUpload } from '../controllers/video.controller.js';
import { adminOnly, optionalAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/error.middleware.js';
import { requireCloudinary, requireImageStorage, uploadImage, uploadSmallVideo, uploadVideoChunk } from '../middleware/upload.middleware.js';

const router = Router();
const id = param('id').isMongoId().withMessage('Invalid video ID');

const videoRules = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 150 }).withMessage('Title is too long (max 150)'),
  body('description').optional().trim().isLength({ max: 2000 }).withMessage('Description is too long (max 2000)'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('videoSource').isIn(['upload', 'youtube', 'vimeo', 'google-drive']).withMessage('Invalid video source'),
  body('videoUrl').trim().isURL({ protocols: ['http', 'https'], require_protocol: true, require_tld: false }).withMessage('A valid video URL is required'),
  body('thumbnail').optional({ checkFalsy: true }).isURL({ protocols: ['http', 'https'], require_protocol: true, require_tld: false }).withMessage('Invalid thumbnail URL'),
  body('status').optional().isIn(['draft', 'published']).withMessage('Invalid status'),
  body('featured').optional().isBoolean().withMessage('Featured must be true or false'),
  body('projectDate').optional({ checkFalsy: true }).isISO8601().withMessage('Invalid project date'),
  body('duration').optional().trim().isLength({ max: 20 }).withMessage('Duration is too long'),
];

// Admin upload helpers — declared before "/:id" so they are not treated as IDs.
router.get('/upload/signature', adminOnly, requireCloudinary, getUploadSignature);
router.post('/upload/image', adminOnly, requireImageStorage, uploadImage, uploadImageFile);
router.post('/upload/video', adminOnly, uploadSmallVideo, uploadSmallVideoFile);
router.post('/upload/video/init', adminOnly, startChunkedVideoUpload);
router.put('/upload/video/:id/chunks/:index', adminOnly, uploadVideoChunk, saveVideoChunk);
router.post('/upload/video/:id/complete', adminOnly, finishChunkedVideoUpload);
router.delete('/upload/video/:id', adminOnly, cancelChunkedVideoUpload);

router.get('/', optionalAuth, listVideos);
router.get('/:id', optionalAuth, [id], validate, getVideo);
router.post('/', adminOnly, videoRules, validate, createVideo);
router.put('/:id', adminOnly, [id, ...videoRules], validate, updateVideo);
router.delete('/:id', adminOnly, [id], validate, deleteVideo);
router.patch('/:id/status', adminOnly, [id, body('status').isIn(['draft', 'published']).withMessage('Status must be draft or published')], validate, setVideoStatus);

export default router;
