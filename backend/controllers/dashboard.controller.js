import Video from '../models/Video.model.js';
import Category from '../models/Category.model.js';
import Testimonial from '../models/Testimonial.model.js';
import { asyncHandler } from '../utils/helper.js';

export const getStats = asyncHandler(async (_req, res) => {
  const [totalVideos, published, drafts, totalCategories, featuredProjects, testimonials] = await Promise.all([
    Video.countDocuments(),
    Video.countDocuments({ status: 'published' }),
    Video.countDocuments({ status: 'draft' }),
    Category.countDocuments(),
    Video.countDocuments({ featured: true }),
    Testimonial.countDocuments(),
  ]);
  const recentVideos = await Video.find().sort({ createdAt: -1 }).limit(5).lean();
  res.json({ success: true, data: { totalVideos, published, drafts, totalCategories, featuredProjects, testimonials, recentVideos } });
});

export const getRecentActivity = asyncHandler(async (_req, res) => {
  const [videos, testimonials] = await Promise.all([
    Video.find().sort({ updatedAt: -1 }).limit(8).lean(),
    Testimonial.find().sort({ createdAt: -1 }).limit(3).lean(),
  ]);
  const items = [
    ...videos.map((v) => ({
      id: String(v._id),
      type: v.createdAt.getTime() === v.updatedAt.getTime() ? 'video_created' : 'video_updated',
      text: `${v.createdAt.getTime() === v.updatedAt.getTime() ? 'Added' : 'Updated'} “${v.title}” (${v.status})`,
      at: v.updatedAt,
    })),
    ...testimonials.map((t) => ({ id: String(t._id), type: 'testimonial', text: `Testimonial from ${t.clientName}`, at: t.createdAt })),
  ].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 10);
  res.json({ success: true, data: items });
});
