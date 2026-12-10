"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentController = void 0;
const Appointment_model_1 = require("../models/Appointment.model");
const Branch_model_1 = require("../models/Branch.model");
const Doctor_model_1 = require("../models/Doctor.model");
const ApiResponse_1 = require("../utils/ApiResponse");
const ApiError_1 = require("../utils/ApiError");
const appointmentAvailability_1 = require("../utils/appointmentAvailability");
const scheduleResolver_1 = require("../utils/scheduleResolver");
async function resolveAppointmentRefsPayload(rawBody) {
    const payload = { ...rawBody };
    if (payload.branchId || payload.branchCode) {
        const branch = await (0, appointmentAvailability_1.resolveBranchDoc)(payload.branchId || payload.branchCode);
        if (branch) {
            payload.branchId = branch._id;
            payload.branchCode = branch.code;
        }
    }
    if (payload.doctorId || payload.doctorName) {
        const doc = await (0, appointmentAvailability_1.resolveDoctorDoc)(payload.doctorId || payload.doctorName);
        if (doc) {
            payload.doctorId = doc._id;
            payload.doctorName = doc.name;
        }
    }
    if (payload.date || payload.preferredDate || payload.preferredDateKey) {
        const dateKey = (0, scheduleResolver_1.getISTDateKey)(payload.preferredDateKey || payload.date || payload.preferredDate);
        payload.preferredDateKey = dateKey;
        payload.preferredDate = new Date(`${dateKey}T00:00:00.000+05:30`);
    }
    if (payload.preferredTimeSlot || payload.timeSlot) {
        payload.preferredTimeSlot = (0, appointmentAvailability_1.normalizeSlotLabel)(payload.preferredTimeSlot || payload.timeSlot);
    }
    return payload;
}
class AppointmentController {
    static async checkAvailability(req, res, next) {
        try {
            const { branchId, branchCode, doctorId, doctorName, date, excludeId } = req.query;
            const result = await (0, appointmentAvailability_1.checkDoctorBranchDateAvailability)({
                branchRef: (branchId || branchCode),
                doctorRef: (doctorId || doctorName),
                date: date,
                excludeAppointmentId: excludeId,
                includePatientDetails: true,
            });
            res.status(200).json(new ApiResponse_1.ApiResponse(200, 'Availability checked successfully', result));
        }
        catch (error) {
            next(error);
        }
    }
    static async getAllAppointments(req, res, next) {
        try {
            const { branchId, branchCode, doctorId, status, date, q, page: reqPage, limit: reqLimit } = req.query;
            const query = { isDeleted: false };
            if (branchId && branchId !== 'ALL') {
                const resolved = await (0, appointmentAvailability_1.resolveBranchDoc)(branchId);
                query.branchId = resolved ? resolved._id : branchId;
            }
            else if (branchCode && branchCode !== 'ALL') {
                const resolved = await (0, appointmentAvailability_1.resolveBranchDoc)(branchCode);
                if (resolved) {
                    query.branchId = resolved._id;
                }
            }
            if (doctorId)
                query.doctorId = doctorId;
            if (status)
                query.status = status;
            if (date) {
                const dateKey = (0, scheduleResolver_1.getISTDateKey)(date);
                const { start, end } = (0, scheduleResolver_1.getISTDayBounds)(dateKey);
                query.$and = [
                    ...(query.$and || []),
                    {
                        $or: [
                            { preferredDateKey: dateKey },
                            { preferredDateKey: { $in: [null, ''] }, preferredDate: { $gte: start, $lte: end } },
                        ],
                    },
                ];
            }
            if (q) {
                query.$or = [
                    { patientName: { $regex: q, $options: 'i' } },
                    { patientPhone: { $regex: q, $options: 'i' } },
                    { patientEmail: { $regex: q, $options: 'i' } },
                    { appointmentNumber: { $regex: q, $options: 'i' } },
                    { doctorName: { $regex: q, $options: 'i' } },
                ];
            }
            const limit = reqLimit ? parseInt(reqLimit, 10) : 10;
            const page = reqPage ? parseInt(reqPage, 10) : 1;
            const skip = (page - 1) * limit;
            const [appointments, total, allBranches, allDoctors] = await Promise.all([
                Appointment_model_1.Appointment.find(query)
                    .populate('branchId', 'name code type opdTimings scheduleConfig')
                    .populate('departmentId', 'title slug')
                    .populate('doctorId', 'name slug designation photo availability assignedBranchIds status')
                    .sort({ preferredDate: -1, createdAt: -1 })
                    .skip(skip)
                    .limit(limit),
                Appointment_model_1.Appointment.countDocuments(query),
                Branch_model_1.Branch.find({ isDeleted: false }),
                Doctor_model_1.Doctor.find({ isDeleted: false }).select('name slug assignedBranchIds availability status'),
            ]);
            // Attach fast cross-check flags (schedule validity + same-slot booking count) for reception visibility
            const activeIds = appointments.map((a) => a._id);
            const dateKeys = Array.from(new Set(appointments.map((a) => a.preferredDateKey || (0, scheduleResolver_1.getISTDateKey)(a.preferredDate)).filter(Boolean)));
            const peerBounds = dateKeys.map((dk) => {
                const { start, end } = (0, scheduleResolver_1.getISTDayBounds)(dk);
                return {
                    $or: [
                        { preferredDateKey: dk },
                        { preferredDate: { $gte: start, $lte: end } },
                    ],
                };
            });
            const peerAppointments = peerBounds.length > 0
                ? await Appointment_model_1.Appointment.find({
                    isDeleted: false,
                    status: { $in: ['PENDING', 'CONFIRMED'] },
                    $or: peerBounds,
                    _id: { $nin: [] },
                }).select('branchId branchCode doctorId doctorName preferredDate preferredDateKey preferredTimeSlot status')
                : [];
            const branchById = new Map(allBranches.map((b) => [String(b._id), b]));
            const branchByCode = new Map(allBranches.map((b) => [String(b.code).toUpperCase(), b]));
            const doctorById = new Map(allDoctors.map((d) => [String(d._id), d]));
            const doctorByName = new Map(allDoctors.map((d) => [d.name.trim().toLowerCase(), d]));
            const enriched = appointments.map((apt) => {
                const obj = apt.toObject();
                const dateKey = obj.preferredDateKey || (0, scheduleResolver_1.getISTDateKey)(obj.preferredDate);
                obj.date = dateKey;
                obj.preferredDateKey = dateKey;
                const bRefId = typeof obj.branchId === 'object' ? String(obj.branchId?._id || '') : String(obj.branchId || '');
                const bCode = String(obj.branchCode || obj.branchId?.code || '').toUpperCase();
                const resolvedBranch = branchById.get(bRefId) || branchByCode.get(bCode) || (bCode === 'KWR' ? branchByCode.get('KDR') : undefined);
                const dRefId = typeof obj.doctorId === 'object' ? String(obj.doctorId?._id || '') : String(obj.doctorId || '');
                const dName = String(obj.doctorName || obj.doctorId?.name || '').trim().toLowerCase();
                const resolvedDoc = doctorById.get(dRefId) || doctorByName.get(dName);
                let scheduleValid = true;
                let scheduleNote = 'Schedule verified';
                let maxPerSlot = 1;
                if (obj.consultationType === 'ONLINE_VIDEO') {
                    scheduleValid = true;
                    scheduleNote = 'Online video consultation';
                }
                else if (resolvedBranch && resolvedDoc) {
                    const evalRes = (0, scheduleResolver_1.evaluateDoctorDateAvailability)(resolvedDoc.toObject(), resolvedBranch.toObject(), dateKey);
                    scheduleValid = evalRes.isAvailable;
                    scheduleNote = evalRes.isAvailable
                        ? `${resolvedBranch.code}: ${evalRes.timings || evalRes.scheduleSummary}`
                        : evalRes.reason;
                    maxPerSlot = evalRes.maxPatientsPerSlot || 1;
                }
                const normSlot = (0, appointmentAvailability_1.normalizeSlotLabel)(obj.preferredTimeSlot);
                const sameSlotPeers = peerAppointments.filter((p) => {
                    if (String(p._id) === String(obj._id))
                        return false;
                    const pDateKey = p.preferredDateKey || (0, scheduleResolver_1.getISTDateKey)(p.preferredDate);
                    if (pDateKey !== dateKey)
                        return false;
                    if ((0, appointmentAvailability_1.normalizeSlotLabel)(p.preferredTimeSlot) !== normSlot)
                        return false;
                    const pBranchId = p.branchId ? String(p.branchId) : '';
                    const pBranchCode = String(p.branchCode || '').toUpperCase();
                    const sameBranch = (resolvedBranch && pBranchId === String(resolvedBranch._id)) ||
                        (resolvedBranch && pBranchCode === resolvedBranch.code) ||
                        (bCode && pBranchCode === bCode);
                    const pDocId = p.doctorId ? String(p.doctorId) : '';
                    const pDocName = String(p.doctorName || '').trim().toLowerCase();
                    const sameDoc = (resolvedDoc && pDocId === String(resolvedDoc._id)) ||
                        (dName && pDocName === dName);
                    return Boolean(sameBranch && sameDoc);
                });
                const confirmedPeers = sameSlotPeers.filter((p) => p.status === 'CONFIRMED').length;
                const pendingPeers = sameSlotPeers.filter((p) => p.status === 'PENDING').length;
                obj.conflictCheck = {
                    dateKey,
                    scheduleValid,
                    scheduleNote,
                    confirmedPeers,
                    pendingPeers,
                    totalPeers: sameSlotPeers.length,
                    maxPerSlot,
                    hasSlotClash: sameSlotPeers.length >= maxPerSlot,
                };
                return obj;
            });
            void activeIds;
            res.status(200).json({
                statusCode: 200,
                success: true,
                message: 'Appointments list fetched',
                data: enriched,
                meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async getAppointmentById(req, res, next) {
        try {
            const appointment = await Appointment_model_1.Appointment.findOne({ _id: req.params.id, isDeleted: false })
                .populate('branchId', 'name code address type')
                .populate('departmentId', 'title slug')
                .populate('doctorId', 'name designation photo specialties');
            if (!appointment)
                throw new ApiError_1.ApiError(404, 'Appointment not found');
            res.status(200).json(new ApiResponse_1.ApiResponse(200, 'Appointment details fetched successfully', appointment));
        }
        catch (error) {
            next(error);
        }
    }
    static async createAppointment(req, res, next) {
        try {
            const apptNum = `SUS-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 100)}`;
            const cleanPayload = await resolveAppointmentRefsPayload(req.body);
            const appointment = await Appointment_model_1.Appointment.create({
                ...cleanPayload,
                appointmentNumber: apptNum,
            });
            res.status(201).json(new ApiResponse_1.ApiResponse(201, 'Appointment booked successfully', appointment));
        }
        catch (error) {
            next(error);
        }
    }
    static async updateAppointmentStatus(req, res, next) {
        try {
            const cleanPayload = await resolveAppointmentRefsPayload(req.body);
            const updated = await Appointment_model_1.Appointment.findOneAndUpdate({ _id: req.params.id, isDeleted: false }, cleanPayload, { new: true, runValidators: true });
            if (!updated)
                throw new ApiError_1.ApiError(404, 'Appointment not found');
            res.status(200).json(new ApiResponse_1.ApiResponse(200, 'Appointment status updated', updated));
        }
        catch (error) {
            next(error);
        }
    }
    static async updateAppointment(req, res, next) {
        return AppointmentController.updateAppointmentStatus(req, res, next);
    }
    static async deleteAppointment(req, res, next) {
        try {
            const deleted = await Appointment_model_1.Appointment.findOneAndUpdate({ _id: req.params.id }, { isDeleted: true }, { new: true });
            if (!deleted)
                throw new ApiError_1.ApiError(404, 'Appointment not found');
            res.status(200).json(new ApiResponse_1.ApiResponse(200, 'Appointment deleted successfully', null));
        }
        catch (error) {
            next(error);
        }
    }
}
exports.AppointmentController = AppointmentController;
