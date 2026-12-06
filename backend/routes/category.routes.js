import { Router } from 'express';
import { body, param } from 'express-validator';
import { listCategories, createCategory, updateCategory, deleteCategory } from '../controllers/category.controller.js';
import { adminOnly, optionalAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/error.middleware.js';

const router = Router();
const rules = [body('name').trim().notEmpty().withMessage('Category name is required').isLength({ max: 60 }), body('description').optional().trim().isLength({ max: 300 })];
const id = param('id').isMongoId().withMessage('Invalid category ID');

router.get('/', optionalAuth, listCategories);
router.post('/', adminOnly, rules, validate, createCategory);
router.put('/:id', adminOnly, [id, ...rules], validate, updateCategory);
router.delete('/:id', adminOnly, [id], validate, deleteCategory);

export default router;
