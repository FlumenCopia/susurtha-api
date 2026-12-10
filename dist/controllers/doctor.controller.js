"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DoctorController = void 0;
const Doctor_model_1 = require("../models/Doctor.model");
const Branch_model_1 = require("../models/Branch.model");
const ApiResponse_1 = require("../utils/ApiResponse");
const ApiError_1 = require("../utils/ApiError");
const branchResolver_1 = require("../utils/branchResolver");
const scheduleResolver_1 = require("../utils/scheduleResolver");
const appointmentAvailability_1 = require("../utils/appointmentAvailability");
async function normalizeDoctorAvailabilityPayload(body) {
    if (!body || !Array.isArray(body.availability))
        return body;
    const branches = await Branch_model_1.Branch.find({ isDeleted: false });
    const branchMap = new Map();
    for (const b of branches) {
        branchMap.set(String(b._id), b);
        if (b.code)
            branchMap.set(String(b.code).toUpperCase(), b);
    }
    const normalizedEntries = [];
    for (const entry of body.availability) {
        if (!entry || typeof entry !== 'object')
            continue;
        const rawId = typeof entry.branchId === 'object' ? entry.branchId?._id : entry.branchId;
        const rawCode = String(entry.branchCode || entry.branchId?.code || '').toUpperCase();
        let matchedBranch = (rawId ? branchMap.get(String(rawId)) : undefined) ||
            (rawCode ? branchMap.get(rawCode) : undefined) ||
            (rawCode === 'KWR' ? branchMap.get('KDR') : undefined);
        if (!matchedBranch && (rawId || rawCode)) {
            const resolvedId = await (0, branchResolver_1.resolveBranchObjectId)(rawId || rawCode);
            if (resolvedId)
                matchedBranch = branchMap.get(String(resolvedId));
        }
        const clean = (0, scheduleResolver_1.normalizeAvailabilityEntry)(entry, matchedBranch);
        normalizedEntries.push({
            ...clean,
            branchId: matchedBranch?._id || clean.branchId,
            branchCode: clean.branchCode || matchedBranch?.code,
            branchName: clean.branchName || matchedBranch?.name,
        });
    }
    body.availability = normalizedEntries;
    return body;
}
class DoctorController {
    static async getAllDoctors(req, res, next) {
        try {
            const { branchId, branchCode, departmentId, isDirector, q, page: reqPage, limit: reqLimit } = req.query;
            const query = { isDeleted: false };
            const branchParam = branchId || branchCode || req.query.assignedBranchIds;
            if (branchParam) {
                const resolvedBranchId = await (0, branchResolver_1.resolveBranchObjectId)(branchParam);
                if (resolvedBranchId) {
                    query.assignedBranchIds = resolvedBranchId;
                }
            }
            if (departmentId) {
                query.departmentId = departmentId;
            }
            if (isDirector !== undefined) {
                query.isDirector = isDirector === 'true';
            }
            if (q) {
                query.$or = [
                    { name: { $regex: q, $options: 'i' } },
                    { qualifications: { $regex: q, $options: 'i' } },
                    { designation: { $regex: q, $options: 'i' } },
                    { specialties: { $regex: q, $options: 'i' } },
                ];
            }
            const isAll = req.query.all === 'true' || reqLimit === '0' || reqLimit === 'all';
            const limit = isAll ? 1000 : reqLimit ? parseInt(reqLimit, 10) : 50;
            const page = reqPage ? parseInt(reqPage, 10) : 1;
            const skip = (page - 1) * limit;
            const [doctors, total, branches] = await Promise.all([
                Doctor_model_1.Doctor.find(query)
                    .populate('departmentId', 'title slug code')
                    .populate('assignedBranchIds', 'name code type opdTimings scheduleConfig')
                    .sort({ sortOrder: 1, name: 1 })
                    .skip(skip)
                    .limit(limit),
                Doctor_model_1.Doctor.countDocuments(query),
                Branch_model_1.Branch.find({ isDeleted: false }),
            ]);
            const hydrated = doctors.map((d) => (0, appointmentAvailability_1.hydrateDoctorDynamicSchedules)(d.toObject(), branches));
            res.status(200).json({
                statusCode: 200,
                success: true,
                message: 'Doctors fetched successfully',
                data: hydrated,
                meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async getDoctorBySlug(req, res, next) {
        try {
            const [doctor, branches] = await Promise.all([
                Doctor_model_1.Doctor.findOne({ slug: req.params.slug, isDeleted: false })
                    .populate('departmentId', 'title slug code')
                    .populate('assignedBranchIds', 'name code type address opdTimings scheduleConfig'),
                Branch_model_1.Branch.find({ isDeleted: false }),
            ]);
            if (!doctor)
                throw new ApiError_1.ApiError(404, 'Doctor not found');
            const hydrated = (0, appointmentAvailability_1.hydrateDoctorDynamicSchedules)(doctor.toObject(), branches);
            res.status(200).json(new ApiResponse_1.ApiResponse(200, 'Doctor details fetched', hydrated));
        }
        catch (error) {
            next(error);
        }
    }
    static async createDoctor(req, res, next) {
        try {
            if (!req.body.slug && req.body.name) {
                req.body.slug = req.body.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            }
            if (req.body.assignedBranchIds || req.body.branchCode) {
                const rawBranches = req.body.assignedBranchIds || req.body.branchCode;
                req.body.assignedBranchIds = await (0, branchResolver_1.resolveBranchObjectIds)(rawBranches);
            }
            await normalizeDoctorAvailabilityPayload(req.body);
            const doctor = await Doctor_model_1.Doctor.create(req.body);
            res.status(201).json(new ApiResponse_1.ApiResponse(201, 'Doctor profile created', doctor));
        }
        catch (error) {
            next(error);
        }
    }
    static async updateDoctor(req, res, next) {
        try {
            if (!req.body.slug && req.body.name) {
                req.body.slug = req.body.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            }
            if (req.body.assignedBranchIds || req.body.branchCode) {
                const rawBranches = req.body.assignedBranchIds || req.body.branchCode;
                req.body.assignedBranchIds = await (0, branchResolver_1.resolveBranchObjectIds)(rawBranches);
            }
            await normalizeDoctorAvailabilityPayload(req.body);
            const updated = await Doctor_model_1.Doctor.findOneAndUpdate({ _id: req.params.id, isDeleted: false }, req.body, { new: true, runValidators: true })
                .populate('departmentId', 'title slug code')
                .populate('assignedBranchIds', 'name code type opdTimings scheduleConfig');
            if (!updated)
                throw new ApiError_1.ApiError(404, 'Doctor not found');
            res.status(200).json(new ApiResponse_1.ApiResponse(200, 'Doctor profile updated', updated));
        }
        catch (error) {
            next(error);
        }
    }
    static async deleteDoctor(req, res, next) {
        try {
            const deleted = await Doctor_model_1.Doctor.findOneAndUpdate({ _id: req.params.id }, { isDeleted: true }, { new: true });
            if (!deleted)
                throw new ApiError_1.ApiError(404, 'Doctor not found');
            res.status(200).json(new ApiResponse_1.ApiResponse(200, 'Doctor deleted successfully', null));
        }
        catch (error) {
            next(error);
        }
    }
}
exports.DoctorController = DoctorController;
