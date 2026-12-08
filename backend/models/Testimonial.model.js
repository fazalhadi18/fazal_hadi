import mongoose from 'mongoose';

const testimonialSchema = new mongoose.Schema({
  clientName: { type: String, required: true, trim: true, maxlength: 100 },
  clientImage: { type: String, default: '' },
  clientImagePublicId: { type: String, default: '' },
  feedback: { type: String, required: true, trim: true, maxlength: 1000 },
  project: { type: String, trim: true, maxlength: 100, default: '' },
  rating: { type: Number, min: 1, max: 5, default: 5 },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Testimonial || mongoose.model('Testimonial', testimonialSchema);
