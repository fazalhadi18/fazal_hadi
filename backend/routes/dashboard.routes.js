import { Router } from 'express';
import { getStats, getRecentActivity } from '../controllers/dashboard.controller.js';
import { adminOnly } from '../middleware/auth.middleware.js';

const router = Router();
router.use(adminOnly);
router.get('/stats', getStats);
router.get('/recent-activity', getRecentActivity);

export default router;
