import Testimonial from '../models/Testimonial.model.js';
import { deleteAsset } from '../library/cloudinary.js';
import { ApiError, asyncHandler } from '../utils/helper.js';

const pick = (b) => Object.fromEntries(['clientName', 'clientImage', 'clientImagePublicId', 'feedback', 'project'].filter((k) => b[k] !== undefined).map((k) => [k, b[k]]));

export const listTestimonials = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await Testimonial.find().sort({ createdAt: -1 }).lean() });
});

export const createTestimonial = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await Testimonial.create(pick(req.body)) });
});

export const updateTestimonial = asyncHandler(async (req, res) => {
  const t = await Testimonial.findById(req.params.id);
  if (!t) throw new ApiError(404, 'Testimonial not found');
  const data = pick(req.body);
  if (data.clientImagePublicId !== undefined && t.clientImagePublicId && t.clientImagePublicId !== data.clientImagePublicId) await deleteAsset(t.clientImagePublicId);
  t.set(data);
  await t.save();
  res.json({ success: true, data: t });
});

export const deleteTestimonial = asyncHandler(async (req, res) => {
  const t = await Testimonial.findById(req.params.id);
  if (!t) throw new ApiError(404, 'Testimonial not found');
  await deleteAsset(t.clientImagePublicId);
  await t.deleteOne();
  res.json({ success: true, message: 'Testimonial deleted' });
});
