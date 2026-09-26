import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { ApiError } from '../utils/ApiError';

const isVercel = Boolean(process.env.VERCEL);
const uploadDir = isVercel ? '/tmp/uploads' : path.join(process.cwd(), 'uploads');

if (!isVercel) {
  try {
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
  } catch (e) {
    // Ignore filesystem creation errors on read-only environments
  }
}

const storage = isVercel
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (_req, _file, cb) => {
        if (!isVercel && !fs.existsSync(uploadDir)) {
          try {
            fs.mkdirSync(uploadDir, { recursive: true });
          } catch (e) {}
        }
        cb(null, uploadDir);
      },
      filename: (_req, file, cb) => {
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        const ext = path.extname(file.originalname);
        cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
      },
    });

const fileFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedExtensions = /\.(jpeg|jpg|png|webp|svg|gif|mp4|webm|mov|mkv|avi|m4v|pdf|doc|docx)$/i;
  const ext = path.extname(file.originalname).toLowerCase();
  const extValid = allowedExtensions.test(ext);
  const mime = (file.mimetype || '').toLowerCase();
  const mimeValid =
    mime.startsWith('image/') ||
    mime.startsWith('video/') ||
    mime.startsWith('application/pdf') ||
    mime.includes('quicktime') ||
    mime === 'application/octet-stream' ||
    !mime;

  if (extValid && mimeValid) {
    return cb(null, true);
  }
  if (extValid) {
    return cb(null, true);
  }
  cb(new ApiError(400, 'Invalid file type. Allowed formats: Images (JPEG, PNG, WEBP, SVG, GIF), Videos (MP4, WEBM, MOV, MKV, AVI, M4V), Documents (PDF, DOC, DOCX)'));
};

export const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB max limit (allows video uploads)
  fileFilter,
});

