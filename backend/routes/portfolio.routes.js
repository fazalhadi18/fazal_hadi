import { Router } from 'express';
import { body } from 'express-validator';
import { getPortfolio, updatePortfolio, uploadResumeFile } from '../controllers/portfolio.controller.js';
import { adminOnly } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/error.middleware.js';
import { requireImageStorage, uploadResume } from '../middleware/upload.middleware.js';

const router = Router();
router.get('/', getPortfolio);
router.post('/resume', adminOnly, requireImageStorage, uploadResume, uploadResumeFile);
router.put('/', adminOnly, [body('email').optional({ checkFalsy: true }).isEmail().withMessage('Enter a valid email'), body('name').optional().trim().notEmpty().withMessage('Name cannot be empty')], validate, updatePortfolio);

export default router;
