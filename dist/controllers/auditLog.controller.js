"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAuditLogs = void 0;
const AuditLog_model_1 = __importDefault(require("../models/AuditLog.model"));
const getAuditLogs = async (req, res) => {
    try {
        const { module, action, q, page = 1, limit = 15 } = req.query;
        const filter = {};
        if (module && module !== 'ALL') {
            filter.module = module;
        }
        if (action && action !== 'ALL') {
            filter.action = action;
        }
        if (q) {
            const searchRegex = { $regex: q, $options: 'i' };
            filter.$or = [
                { userName: searchRegex },
                { userEmail: searchRegex },
                { action: searchRegex },
                { module: searchRegex },
                { entityId: searchRegex },
                { 'details.summary': searchRegex },
            ];
        }
        const pageNum = Math.max(1, Number(page) || 1);
        const limitNum = Math.max(1, Math.min(100, Number(limit) || 15));
        const skip = (pageNum - 1) * limitNum;
        const [logs, total] = await Promise.all([
            AuditLog_model_1.default.find(filter)
                .populate('user', 'name email')
                .sort({ timestamp: -1, createdAt: -1 })
                .skip(skip)
                .limit(limitNum),
            AuditLog_model_1.default.countDocuments(filter),
        ]);
        const totalPages = Math.ceil(total / limitNum) || 1;
        res.status(200).json({
            success: true,
            data: logs,
            meta: {
                total,
                page: pageNum,
                limit: limitNum,
                totalPages,
            },
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getAuditLogs = getAuditLogs;
