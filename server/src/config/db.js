import mongoose from 'mongoose';
import { config } from './env.js';

export async function connectDB(customUri = null) {
  const uri = customUri || config.mongodbUri;

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  try {
    const conn = await mongoose.connect(uri, {
      autoIndex: true,
      serverSelectionTimeoutMS: 5000
    });
    console.log(`[MongoDB] Connected to database: ${conn.connection.name} at ${conn.connection.host}`);
    return conn.connection;
  } catch (err) {
    console.error(`[MongoDB Fatal Error] Could not connect to MongoDB at ${uri}: ${err.message}`);
    throw new Error(`Fatal Database Error: Could not connect to MongoDB at ${uri}. Fallback to JSON files or mock databases is strictly disabled.`);
  }
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('[MongoDB] Disconnected successfully');
  }
}

export const connectDatabase = connectDB;
export default connectDB;
