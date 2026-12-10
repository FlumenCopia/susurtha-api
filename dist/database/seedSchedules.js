"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const mongoose_1 = __importDefault(require("mongoose"));
const seedSchedules_1 = require("../utils/seedSchedules");
dotenv_1.default.config();
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/susrutha_db';
async function run() {
    try {
        console.log('Connecting to MongoDB for non-destructive schedule backfill...');
        await mongoose_1.default.connect(MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
        const result = await (0, seedSchedules_1.ensureDefaultSchedules)();
        console.log('Schedule backfill completed safely:', JSON.stringify(result));
    }
    catch (err) {
        console.error('Schedule backfill failed:', err?.message || err);
        process.exitCode = 1;
    }
    finally {
        await mongoose_1.default.disconnect().catch(() => { });
    }
}
run();
