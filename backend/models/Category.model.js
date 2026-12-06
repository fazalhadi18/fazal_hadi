import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, unique: true },
  slug: { type: String, required: true, unique: true, index: true },
  description: { type: String, trim: true, default: '' },
});

export default mongoose.models.Category || mongoose.model('Category', categorySchema);
