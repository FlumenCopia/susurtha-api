"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BranchController = void 0;
const Branch_model_1 = require("../models/Branch.model");
const ApiResponse_1 = require("../utils/ApiResponse");
const ApiError_1 = require("../utils/ApiError");
const scheduleResolver_1 = require("../utils/scheduleResolver");
function normalizeBranchPayloadSchedule(body) {
    if (!body || typeof body !== 'object')
        return body;
    const payload = { ...body };
    if (payload.code) {
        payload.code = String(payload.code).toUpperCase().trim();
    }
    if (payload.scheduleConfig && typeof payload.scheduleConfig === 'object') {
        const sc = payload.scheduleConfig;
        const openDays = Array.isArray(sc.openDays)
            ? sc.openDays.map((d) => (0, scheduleResolver_1.normalizeShortDay)(d)).filter((d) => Boolean(d))
            : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const sMin = (0, scheduleResolver_1.parseTimeToMinutes)(sc.startTime) ?? 9 * 60;
        const eMin = (0, scheduleResolver_1.parseTimeToMinutes)(sc.endTime) ?? 19 * 60;
        const startTime = (0, scheduleResolver_1.formatMinutes24h)(sMin);
        const endTime = (0, scheduleResolver_1.formatMinutes24h)(eMin > sMin ? eMin : 19 * 60);
        const slotDurationMinutes = Math.max(10, Math.min(180, Number(sc.slotDurationMinutes) || 30));
        payload.scheduleConfig = {
            openDays: Array.from(new Set(openDays)),
            startTime,
            endTime,
            breakStart: sc.breakStart || '',
            breakEnd: sc.breakEnd || '',
            slotDurationMinutes,
            blockedDates: Array.isArray(sc.blockedDates)
                ? sc.blockedDates.map((d) => String(d).trim()).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
                : [],
        };
        const formattedRange = (0, scheduleResolver_1.formatTimeRange12h)(startTime, endTime);
        if (formattedRange && (!payload.opdTimings || payload.autoSyncOpdTimings !== false)) {
            payload.opdTimings = formattedRange;
        }
    }
    else if (payload.opdTimings) {
        const resolved = (0, scheduleResolver_1.resolveEffectiveBranchSchedule)(payload);
        payload.scheduleConfig = resolved;
    }
    delete payload.autoSyncOpdTimings;
    return payload;
}
class BranchController {
    static async getAllBranches(req, res, next) {
        try {
            const { q, type, page: reqPage, limit: reqLimit } = req.query;
            const query = { isDeleted: false };
            if (type && type !== 'ALL')
                query.type = type;
            if (q) {
                query.$or = [
                    { name: { $regex: q, $options: 'i' } },
                    { code: { $regex: q, $options: 'i' } },
                    { 'address.city': { $regex: q, $options: 'i' } },
                ];
            }
            const limit = reqLimit ? parseInt(reqLimit, 10) : 10;
            const page = reqPage ? parseInt(reqPage, 10) : 1;
            const skip = (page - 1) * limit;
            const [branches, total] = await Promise.all([
                Branch_model_1.Branch.find(query).sort({ isMainBranch: -1, name: 1 }).skip(skip).limit(limit),
                Branch_model_1.Branch.countDocuments(query),
            ]);
            const hydratedBranches = branches.map((b) => {
                const obj = b.toObject();
                obj.scheduleConfig = (0, scheduleResolver_1.resolveEffectiveBranchSchedule)(obj);
                return obj;
            });
            res.status(200).json({
                statusCode: 200,
                success: true,
                message: 'Branches fetched successfully',
                data: hydratedBranches,
                meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async getBranchById(req, res, next) {
        try {
            const branch = await Branch_model_1.Branch.findOne({ _id: req.params.id, isDeleted: false });
            if (!branch)
                throw new ApiError_1.ApiError(404, 'Branch not found');
            res.status(200).json(new ApiResponse_1.ApiResponse(200, 'Branch fetched successfully', branch));
        }
        catch (error) {
            next(error);
        }
    }
    static async createBranch(req, res, next) {
        try {
            const payload = normalizeBranchPayloadSchedule(req.body);
            const newBranch = await Branch_model_1.Branch.create(payload);
            res.status(201).json(new ApiResponse_1.ApiResponse(201, 'Branch created successfully', newBranch));
        }
        catch (error) {
            next(error);
        }
    }
    static async updateBranch(req, res, next) {
        try {
            const payload = normalizeBranchPayloadSchedule(req.body);
            const updated = await Branch_model_1.Branch.findOneAndUpdate({ _id: req.params.id, isDeleted: false }, payload, { new: true, runValidators: true });
            if (!updated)
                throw new ApiError_1.ApiError(404, 'Branch not found');
            res.status(200).json(new ApiResponse_1.ApiResponse(200, 'Branch updated successfully', updated));
        }
        catch (error) {
            next(error);
        }
    }
    static async deleteBranch(req, res, next) {
        try {
            const deleted = await Branch_model_1.Branch.findOneAndUpdate({ _id: req.params.id }, { isDeleted: true, deletedAt: new Date() }, { new: true });
            if (!deleted)
                throw new ApiError_1.ApiError(404, 'Branch not found');
            res.status(200).json(new ApiResponse_1.ApiResponse(200, 'Branch deleted successfully', null));
        }
        catch (error) {
            next(error);
        }
    }
}
exports.BranchController = BranchController;
