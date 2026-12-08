import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { body, param } from 'express-validator';
import {
  listTestimonials,
  submitPublicTestimonial,
  uploadTestimonialImage,
  createTestimonial,
  updateTestimonial,
  setTestimonialStatus,
  deleteTestimonial,
} from '../controllers/testimonial.controller.js';
import { adminOnly, optionalAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/error.middleware.js';
import { uploadImage } from '../middleware/upload.middleware.js';

const router = Router();
const id = param('id').isMongoId().withMessage('Invalid testimonial ID');

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many testimonial submissions. Please try again later.' },
});

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many photo uploads. Please try again later.' },
});

const adminRules = [
  body('clientName').trim().notEmpty().withMessage('Client name is required').isLength({ max: 100 }).withMessage('Client name is too long (max 100)'),
  body('project').optional().trim().isLength({ max: 100 }).withMessage('Project name is too long (max 100)'),
  body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5').toInt(),
  body('status').optional().isIn(['pending', 'approved', 'rejected']).withMessage('Invalid status'),
  body('feedback').trim().notEmpty().withMessage('Feedback is required').isLength({ max: 1000 }).withMessage('Feedback is too long (max 1000)'),
];

const publicRules = [
  body('clientName').trim().isLength({ min: 2, max: 100 }).withMessage('Enter your name (2–100 characters)'),
  body('project').trim().isLength({ min: 2, max: 100 }).withMessage('Enter the project name (2–100 characters)'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Select a star rating from 1 to 5').toInt(),
  body('feedback').trim().isLength({ min: 10, max: 1000 }).withMessage('Write at least 10 characters of feedback (max 1000)'),
  body('clientImage').optional({ checkFalsy: true }).isURL({ protocols: ['http', 'https'], require_protocol: true, require_tld: false }).withMessage('Invalid client photo URL'),
];

router.get('/', optionalAuth, listTestimonials);
router.post('/upload-image', uploadLimiter, uploadImage, uploadTestimonialImage);
router.post('/submit', submitLimiter, publicRules, validate, submitPublicTestimonial);

router.post('/', adminOnly, adminRules, validate, createTestimonial);
router.put('/:id', adminOnly, [id, ...adminRules], validate, updateTestimonial);
router.patch('/:id/status', adminOnly, [id, body('status').isIn(['pending', 'approved', 'rejected']).withMessage('Invalid status')], validate, setTestimonialStatus);
router.delete('/:id', adminOnly, [id], validate, deleteTestimonial);

export default router;
