import Testimonial from '../models/Testimonial.model.js';
import { deleteAsset, isOwnCloudinaryUrl } from '../library/cloudinary.js';
import { storeImageAsset } from '../middleware/upload.middleware.js';
import { ApiError, asyncHandler } from '../utils/helper.js';

const FIELDS = ['clientName', 'clientImage', 'clientImagePublicId', 'feedback', 'project', 'rating', 'status'];
const pick = (b) => Object.fromEntries(FIELDS.filter((k) => b[k] !== undefined).map((k) => [k, b[k]]));

export const listTestimonials = asyncHandler(async (req, res) => {
  const adminView = Boolean(req.admin) && req.query.all === 'true';
  let filter = { $or: [{ status: 'approved' }, { status: { $exists: false } }] };

  if (adminView) {
    if (req.query.status === 'pending') filter = { status: 'pending' };
    else if (req.query.status === 'rejected') filter = { status: 'rejected' };
    else if (req.query.status === 'approved') filter = { $or: [{ status: 'approved' }, { status: { $exists: false } }] };
    else filter = {};
  }

  const rows = await Testimonial.find(filter).sort({ createdAt: -1 }).lean();
  const data = rows.map((t) => ({ ...t, rating: t.rating ?? 5, status: t.status || 'approved' }));
  res.json({ success: true, data });
});

export const uploadTestimonialImage = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await storeImageAsset(req, req.file, 'fazal-hadi/testimonials') });
});

export const submitPublicTestimonial = asyncHandler(async (req, res) => {
  if (String(req.body.website || '').trim()) {
    throw new ApiError(400, 'Submission rejected');
  }
  const loadedAt = Number(req.body.formLoadedAt);
  if (!Number.isFinite(loadedAt) || Date.now() - loadedAt < 2000) {
    throw new ApiError(422, 'Please take a moment to complete the form before submitting.');
  }
  if (/https?:\/\//i.test(req.body.feedback || '')) {
    throw new ApiError(422, 'Links are not allowed in testimonial feedback.');
  }
  const clientImage = String(req.body.clientImage || '').trim();
  const clientImagePublicId = String(req.body.clientImagePublicId || '').trim();
  if (clientImage && (!isOwnCloudinaryUrl(clientImage) || !clientImagePublicId)) {
    throw new ApiError(422, 'Invalid client photo');
  }

  const created = await Testimonial.create({
    clientName: req.body.clientName,
    project: req.body.project,
    rating: Number(req.body.rating),
    feedback: req.body.feedback,
    clientImage,
    clientImagePublicId: clientImage ? clientImagePublicId : '',
    status: 'pending',
  });

  res.status(201).json({
    success: true,
    message: 'Thank you! Your testimonial has been submitted and is pending admin approval.',
    data: { _id: created._id, status: created.status },
  });
});

export const createTestimonial = asyncHandler(async (req, res) => {
  const data = pick(req.body);
  if (!data.status) data.status = 'approved';
  res.status(201).json({ success: true, data: await Testimonial.create(data) });
});

export const updateTestimonial = asyncHandler(async (req, res) => {
  const t = await Testimonial.findById(req.params.id);
  if (!t) throw new ApiError(404, 'Testimonial not found');
  const data = pick(req.body);
  if (data.clientImagePublicId !== undefined && t.clientImagePublicId && t.clientImagePublicId !== data.clientImagePublicId) {
    await deleteAsset(t.clientImagePublicId);
  }
  t.set(data);
  await t.save();
  res.json({ success: true, data: t });
});

export const setTestimonialStatus = asyncHandler(async (req, res) => {
  const t = await Testimonial.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!t) throw new ApiError(404, 'Testimonial not found');
  res.json({ success: true, data: t });
});

export const deleteTestimonial = asyncHandler(async (req, res) => {
  const t = await Testimonial.findById(req.params.id);
  if (!t) throw new ApiError(404, 'Testimonial not found');
  await deleteAsset(t.clientImagePublicId);
  await t.deleteOne();
  res.json({ success: true, message: 'Testimonial deleted' });
});
