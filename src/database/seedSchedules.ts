import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { ensureDefaultSchedules } from '../utils/seedSchedules';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/susrutha_db';

async function run() {
  try {
    console.log('Connecting to MongoDB for non-destructive schedule backfill...');
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
    const result = await ensureDefaultSchedules();
    console.log('Schedule backfill completed safely:', JSON.stringify(result));
  } catch (err: any) {
    console.error('Schedule backfill failed:', err?.message || err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

run();
