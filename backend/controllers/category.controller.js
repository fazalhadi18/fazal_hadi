import Category from '../models/Category.model.js';
import Video from '../models/Video.model.js';
import { ApiError, asyncHandler, defaultCategories, slugify } from '../utils/helper.js';

export const listCategories = asyncHandler(async (req, res) => {
  if ((await Category.estimatedDocumentCount()) === 0) {
    await Category.insertMany(defaultCategories, { ordered: false }).catch(() => {});
  }
  const categories = await Category.find().sort({ createdAt: 1 }).lean();
  const match = req.admin && req.query.all === 'true' ? {} : { status: 'published' };
  const counts = await Video.aggregate([{ $match: match }, { $group: { _id: '$category', n: { $sum: 1 } } }]);
  const map = Object.fromEntries(counts.map((c) => [c._id, c.n]));
  res.json({ success: true, data: categories.map((c) => ({ ...c, videoCount: map[c.slug] || 0 })) });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description = '' } = req.body;
  const category = await Category.create({ name, description, slug: slugify(name) });
  res.status(201).json({ success: true, data: category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');
  const oldSlug = category.slug;
  category.name = req.body.name;
  category.slug = slugify(req.body.name);
  category.description = req.body.description ?? category.description;
  await category.save();
  if (oldSlug !== category.slug) await Video.updateMany({ category: oldSlug }, { category: category.slug });
  res.json({ success: true, data: category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');
  const inUse = await Video.countDocuments({ category: category.slug });
  if (inUse) throw new ApiError(409, `${inUse} video(s) use this category. Move or delete them first.`);
  await category.deleteOne();
  res.json({ success: true, message: 'Category deleted' });
});
