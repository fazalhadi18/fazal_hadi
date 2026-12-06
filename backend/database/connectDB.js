import mongoose from 'mongoose';

// Cached connection so serverless invocations (Vercel) reuse it.
const cache = global.__mongoose || (global.__mongoose = { conn: null, promise: null });

export default async function connectDB() {
  if (cache.conn) return cache.conn;
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set');
  cache.promise ||= mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
  try {
    cache.conn = await cache.promise;
  } catch (err) {
    cache.promise = null;
    throw err;
  }
  return cache.conn;
}
