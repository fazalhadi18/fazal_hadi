import mongoose from 'mongoose';

const assetChunkSchema = new mongoose.Schema({
  assetId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  index: { type: Number, required: true },
  data: { type: Buffer, required: true },
}, { timestamps: true });

assetChunkSchema.index({ assetId: 1, index: 1 }, { unique: true });

export default mongoose.models.AssetChunk || mongoose.model('AssetChunk', assetChunkSchema);
