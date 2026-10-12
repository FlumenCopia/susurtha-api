"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.optimizeUploadedFile = optimizeUploadedFile;
const sharp_1 = __importDefault(require("sharp"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const child_process_1 = require("child_process");
const util_1 = __importDefault(require("util"));
const execPromise = util_1.default.promisify(child_process_1.exec);
let ffmpegPath = null;
try {
    ffmpegPath = require('ffmpeg-static');
}
catch (e) {
    // ffmpeg-static not available
}
/**
 * Ensures a directory exists synchronously.
 */
function ensureDir(dirPath) {
    try {
        if (!fs_1.default.existsSync(dirPath)) {
            fs_1.default.mkdirSync(dirPath, { recursive: true });
        }
    }
    catch (e) {
        // Ignore filesystem errors on read-only environments
    }
}
/**
 * Optimizes uploaded files (Images -> WebP via Sharp, Videos -> MP4 via FFmpeg).
 * Automatically creates target upload directory if missing.
 */
async function optimizeUploadedFile(file) {
    const isVercel = Boolean(process.env.VERCEL);
    const mime = file.mimetype.toLowerCase();
    const ext = path_1.default.extname(file.originalname).toLowerCase();
    const uploadDir = isVercel ? '/tmp/uploads' : path_1.default.join(process.cwd(), 'uploads');
    // Always ensure destination upload directory exists
    ensureDir(uploadDir);
    const isImage = mime.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif|bmp|tiff|avif)$/i.test(ext);
    const isSvg = mime.includes('svg') || ext === '.svg';
    const isVideo = mime.startsWith('video/') || /\.(mp4|webm|mov|mkv|avi)$/i.test(ext);
    // Leave SVGs, PDFs, DOCs, and other non-media files as is
    if (isSvg || (!isImage && !isVideo)) {
        return {
            filename: file.filename || file.originalname,
            originalname: file.originalname,
            mimetype: file.mimetype,
            size: file.size,
            path: file.path,
            buffer: file.buffer,
        };
    }
    // --- IMAGE OPTIMIZATION (SHARP -> WEBP) ---
    if (isImage) {
        const rawFilename = file.filename || file.originalname;
        const baseName = path_1.default.basename(rawFilename, path_1.default.extname(rawFilename));
        const webpFilename = `${baseName}.webp`;
        const outputPath = path_1.default.join(uploadDir, webpFilename);
        ensureDir(path_1.default.dirname(outputPath));
        try {
            let sharpInstance;
            if (file.buffer) {
                sharpInstance = (0, sharp_1.default)(file.buffer, { animated: mime.includes('gif') });
            }
            else if (file.path && fs_1.default.existsSync(file.path)) {
                sharpInstance = (0, sharp_1.default)(file.path, { animated: mime.includes('gif') });
            }
            else {
                throw new Error(`File source path not found on disk: ${file.path}`);
            }
            const processedBuffer = await sharpInstance
                .resize(1920, 1920, {
                fit: 'inside',
                withoutEnlargement: true,
            })
                .webp({
                quality: 80,
                effort: 4,
            })
                .toBuffer();
            if (!isVercel) {
                fs_1.default.writeFileSync(outputPath, processedBuffer);
                // Remove raw original file if different and exists
                if (file.path && file.path !== outputPath && fs_1.default.existsSync(file.path)) {
                    try {
                        fs_1.default.unlinkSync(file.path);
                    }
                    catch (e) {
                        // Ignore unlink errors
                    }
                }
            }
            const originalBaseName = path_1.default.basename(file.originalname, ext);
            return {
                filename: webpFilename,
                originalname: `${originalBaseName}.webp`,
                mimetype: 'image/webp',
                size: processedBuffer.length,
                path: isVercel ? undefined : outputPath,
                buffer: processedBuffer,
            };
        }
        catch (error) {
            console.error('[FileOptimizer] Sharp image optimization failed, using original file:', error);
            // If optimization fails, fallback cleanly to original file
            return {
                filename: file.filename || file.originalname,
                originalname: file.originalname,
                mimetype: file.mimetype,
                size: file.size,
                path: file.path,
                buffer: file.buffer,
            };
        }
    }
    // --- VIDEO OPTIMIZATION (FFMPEG -> MP4) ---
    if (isVideo && ffmpegPath && !isVercel && file.path && fs_1.default.existsSync(file.path)) {
        const baseName = path_1.default.basename(file.filename, path_1.default.extname(file.filename));
        const mp4Filename = `${baseName}-opt.mp4`;
        const outputPath = path_1.default.join(uploadDir, mp4Filename);
        ensureDir(path_1.default.dirname(outputPath));
        try {
            const cmd = `"${ffmpegPath}" -y -i "${file.path}" -vf "scale='min(1920,iw)':-2" -c:v libx264 -crf 26 -preset veryfast -c:a aac -b:a 128k "${outputPath}"`;
            await execPromise(cmd, { timeout: 120000 });
            if (fs_1.default.existsSync(outputPath)) {
                const newStats = fs_1.default.statSync(outputPath);
                if (file.path !== outputPath && fs_1.default.existsSync(file.path)) {
                    try {
                        fs_1.default.unlinkSync(file.path);
                    }
                    catch (e) {
                        // Ignore cleanup error
                    }
                }
                return {
                    filename: mp4Filename,
                    originalname: file.originalname,
                    mimetype: 'video/mp4',
                    size: newStats.size,
                    path: outputPath,
                };
            }
        }
        catch (error) {
            console.error('[FileOptimizer] FFmpeg video optimization failed, using original file:', error);
        }
    }
    // Fallback if no optimizer ran
    return {
        filename: file.filename || file.originalname,
        originalname: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        path: file.path,
        buffer: file.buffer,
    };
}
