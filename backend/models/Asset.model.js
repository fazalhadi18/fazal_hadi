import mongoose from 'mongoose';

const assetSchema = new mongoose.Schema(
  {
    contentType: { type: String, required: true },
    filename: { type: String, default: '' },
    size: { type: Number, required: true },
    data: { type: Buffer },
    chunked: { type: Boolean, default: false },
  },
  { timestamps: true }
);


export default mongoose.models.Asset || mongoose.model('Asset', assetSchema);
