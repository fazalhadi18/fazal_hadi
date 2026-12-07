import mongoose from 'mongoose';

const videoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    thumbnail: { type: String, default: '' },
    videoSource: { type: String, enum: ['upload', 'youtube', 'vimeo', 'google-drive'], default: 'upload' },
    videoUrl: { type: String, required: true },
    cloudinaryPublicId: { type: String, default: '' },
    thumbnailPublicId: { type: String, default: '' },
    category: { type: String, required: true, index: true }, // category slug
    projectDate: { type: Date, default: Date.now },
    duration: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
  },
  { timestamps: true }
);

videoSchema.index({ title: 'text', description: 'text' });
videoSchema.index({ status: 1, category: 1, projectDate: -1 });

export default mongoose.models.Video || mongoose.model('Video', videoSchema);
