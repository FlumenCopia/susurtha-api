export interface OptimizedFileResult {
    filename: string;
    originalname: string;
    mimetype: string;
    size: number;
    path?: string;
    buffer?: Buffer;
}
/**
 * Optimizes uploaded files (Images -> WebP via Sharp, Videos -> MP4 via FFmpeg).
 * Automatically creates target upload directory if missing.
 */
export declare function optimizeUploadedFile(file: Express.Multer.File): Promise<OptimizedFileResult>;
