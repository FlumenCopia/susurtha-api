"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteVideo = exports.updateVideo = exports.createVideo = exports.getVideos = void 0;
const Video_model_1 = __importDefault(require("../models/Video.model"));
const getVideos = async (req, res) => {
    try {
        const { category, status } = req.query;
        const filter = { isDeleted: false };
        if (status)
            filter.status = status;
        if (category)
            filter.category = category;
        const videos = await Video_model_1.default.find(filter)
            .populate('doctorId', 'name designation photo')
            .populate('treatmentId', 'title category')
            .sort({ sortOrder: 1, createdAt: -1 });
        // Auto-heal legacy video records where videoUrl was stored in thumbnailUrl or url
        const sanitizedVideos = videos.map((vid) => {
            const doc = vid.toObject ? vid.toObject() : { ...vid };
            const rawUrl = doc.videoUrl || doc.youtubeUrl || '';
            const fallbackUrl = doc.thumbnailUrl || doc.url || '';
            const isRawVideo = rawUrl && (rawUrl.includes('/uploads/') || /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(rawUrl) || rawUrl.includes('youtube.com') || rawUrl.includes('youtu.be') || /^[a-zA-Z0-9_-]{11}$/.test(rawUrl));
            const isFallbackVideo = fallbackUrl && (fallbackUrl.includes('/uploads/') || /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(fallbackUrl) || fallbackUrl.includes('youtube.com') || fallbackUrl.includes('youtu.be'));
            if (!isRawVideo && isFallbackVideo) {
                doc.videoUrl = fallbackUrl;
                doc.youtubeUrl = fallbackUrl;
            }
            else if (!doc.videoUrl && doc.youtubeUrl) {
                doc.videoUrl = doc.youtubeUrl;
            }
            else if (doc.videoUrl && !doc.youtubeUrl) {
                doc.youtubeUrl = doc.videoUrl;
            }
            return doc;
        });
        res.status(200).json({ success: true, data: sanitizedVideos });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getVideos = getVideos;
const createVideo = async (req, res) => {
    try {
        if (!req.body.slug && req.body.title) {
            const baseSlug = req.body.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            req.body.slug = `${baseSlug}-${Date.now()}`;
        }
        if (!req.body.status || req.body.status === 'ACTIVE') {
            req.body.status = 'published';
        }
        const inputUrl = req.body.videoUrl || req.body.youtubeUrl || req.body.thumbnailUrl || '';
        if (inputUrl) {
            req.body.youtubeUrl = inputUrl;
            req.body.videoUrl = inputUrl;
            const isUploaded = inputUrl.includes('/uploads/') || /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(inputUrl);
            req.body.videoHost = isUploaded ? 'uploaded' : 'youtube';
        }
        const video = await Video_model_1.default.create(req.body);
        res.status(201).json({ success: true, data: video });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};
exports.createVideo = createVideo;
const updateVideo = async (req, res) => {
    try {
        if (req.body.title && !req.body.slug) {
            req.body.slug = req.body.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        }
        if (req.body.status === 'ACTIVE') {
            req.body.status = 'published';
        }
        const inputUrl = req.body.videoUrl || req.body.youtubeUrl || req.body.thumbnailUrl || '';
        if (inputUrl) {
            req.body.youtubeUrl = inputUrl;
            req.body.videoUrl = inputUrl;
            const isUploaded = inputUrl.includes('/uploads/') || /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(inputUrl);
            req.body.videoHost = isUploaded ? 'uploaded' : 'youtube';
        }
        const video = await Video_model_1.default.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!video) {
            res.status(404).json({ success: false, message: 'Video not found' });
            return;
        }
        res.status(200).json({ success: true, data: video });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};
exports.updateVideo = updateVideo;
const deleteVideo = async (req, res) => {
    try {
        const video = await Video_model_1.default.findByIdAndUpdate(req.params.id, { isDeleted: true }, { new: true });
        if (!video) {
            res.status(404).json({ success: false, message: 'Video not found' });
            return;
        }
        res.status(200).json({ success: true, message: 'Deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.deleteVideo = deleteVideo;
