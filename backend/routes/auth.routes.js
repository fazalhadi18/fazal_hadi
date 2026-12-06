import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { body } from 'express-validator';
import { login, me, logout, changePassword } from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/error.middleware.js';

const router = Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many login attempts. Try again in 15 minutes.' },
});

router.post('/login', loginLimiter, [body('email').isEmail().withMessage('Enter a valid email').normalizeEmail(), body('password').notEmpty().withMessage('Password is required')], validate, login);
router.get('/me', protect, me);
router.post('/logout', protect, logout);
router.put('/password', protect, [body('currentPassword').notEmpty().withMessage('Current password is required'), body('newPassword').isLength({ min: 10 }).withMessage('New password must be at least 10 characters')], validate, changePassword);

export default router;
