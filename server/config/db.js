import mongoose from 'mongoose';

/**
 * Connects to MongoDB. Left inert (not called from server.js yet) per
 * your request — call `connectDB()` from server.js once MONGODB_URI in
 * .env points at a real instance.
 */
export async function connectDB() {
  // try {
  //   await mongoose.connect(process.env.MONGODB_URI);
  //   console.log('MongoDB connected');
  // } catch (err) {
  //   console.error('MongoDB connection failed:', err.message);
  //   process.exit(1);
  // }
  console.log('[connectDB] Not yet enabled — uncomment in server/config/db.js when ready.');
}

export default connectDB;
