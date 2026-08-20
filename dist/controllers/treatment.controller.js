"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteTreatment = exports.updateTreatment = exports.createTreatment = exports.getTreatmentBySlug = exports.getTreatments = void 0;
const Treatment_model_1 = __importDefault(require("../models/Treatment.model"));
const getTreatments = async (req, res) => {
    try {
        const { category, search, q, status, sort, page = 1, limit = 10 } = req.query;
        const filter = { isDeleted: false };
        if (status)
            filter.status = status;
        if (category)
            filter.category = category;
        const searchTerm = (search || q);
        if (searchTerm && searchTerm.trim()) {
            filter.$or = [
                { title: { $regex: searchTerm.trim(), $options: 'i' } },
                { shortDescription: { $regex: searchTerm.trim(), $options: 'i' } },
            ];
        }
        let sortOption = { createdAt: -1 };
        if (sort === 'name') {
            sortOption = { title: 1, name: 1 };
        }
        else if (sort === 'duration') {
            sortOption = { durationMinutes: 1, duration: 1, createdAt: -1 };
        }
        else if (sort === 'popular') {
            sortOption = { rating: -1, isFeatured: -1, createdAt: -1 };
        }
        const isAll = req.query.all === 'true' || limit === '0' || limit === 'all';
        const limitNum = isAll ? 1000 : Number(limit) || 50;
        const pageNum = Number(page) || 1;
        const skip = (pageNum - 1) * limitNum;
        const [treatments, total] = await Promise.all([
            Treatment_model_1.default.find(filter)
                .populate('doctorIds', 'name designation photo slug')
                .sort(sortOption)
                .skip(skip)
                .limit(limitNum),
            Treatment_model_1.default.countDocuments(filter),
        ]);
        res.status(200).json({
            success: true,
            data: treatments,
            meta: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) || 1 },
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getTreatments = getTreatments;
const getTreatmentBySlug = async (req, res) => {
    try {
        const treatment = await Treatment_model_1.default.findOne({ slug: req.params.slug, isDeleted: false })
            .populate('doctorIds');
        if (!treatment) {
            res.status(404).json({ success: false, message: 'Treatment not found' });
            return;
        }
        res.status(200).json({ success: true, data: treatment });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getTreatmentBySlug = getTreatmentBySlug;
const createTreatment = async (req, res) => {
    try {
        if (!req.body.slug && req.body.title) {
            req.body.slug = req.body.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        }
        const treatment = await Treatment_model_1.default.create(req.body);
        res.status(201).json({ success: true, data: treatment });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};
exports.createTreatment = createTreatment;
const updateTreatment = async (req, res) => {
    try {
        if (!req.body.slug && req.body.title) {
            req.body.slug = req.body.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        }
        const treatment = await Treatment_model_1.default.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!treatment) {
            res.status(404).json({ success: false, message: 'Treatment not found' });
            return;
        }
        res.status(200).json({ success: true, data: treatment });
    }
    catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};
exports.updateTreatment = updateTreatment;
const deleteTreatment = async (req, res) => {
    try {
        const treatment = await Treatment_model_1.default.findByIdAndUpdate(req.params.id, { isDeleted: true }, { new: true });
        if (!treatment) {
            res.status(404).json({ success: false, message: 'Treatment not found' });
            return;
        }
        res.status(200).json({ success: true, message: 'Treatment deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.deleteTreatment = deleteTreatment;
