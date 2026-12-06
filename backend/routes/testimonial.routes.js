import { Router } from 'express';
import { body, param } from 'express-validator';
import { listTestimonials, createTestimonial, updateTestimonial, deleteTestimonial } from '../controllers/testimonial.controller.js';
import { adminOnly } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/error.middleware.js';

const router = Router();
const rules = [body('clientName').trim().notEmpty().withMessage('Client name is required'), body('feedback').trim().notEmpty().withMessage('Feedback is required').isLength({ max: 1000 }).withMessage('Feedback is too long (max 1000)')];
const id = param('id').isMongoId().withMessage('Invalid testimonial ID');

router.get('/', listTestimonials);
router.post('/', adminOnly, rules, validate, createTestimonial);
router.put('/:id', adminOnly, [id, ...rules], validate, updateTestimonial);
router.delete('/:id', adminOnly, [id], validate, deleteTestimonial);

export default router;
