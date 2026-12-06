import mongoose from 'mongoose';

const testimonialSchema = new mongoose.Schema({
  clientName: { type: String, required: true, trim: true, maxlength: 100 },
  clientImage: { type: String, default: '' },
  clientImagePublicId: { type: String, default: '' },
  feedback: { type: String, required: true, trim: true, maxlength: 1000 },
  project: { type: String, trim: true, default: '' },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Testimonial || mongoose.model('Testimonial', testimonialSchema);
