"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeSlotLabel = normalizeSlotLabel;
exports.resolveBranchDoc = resolveBranchDoc;
exports.resolveDoctorDoc = resolveDoctorDoc;
exports.hydrateDoctorDynamicSchedules = hydrateDoctorDynamicSchedules;
exports.checkDoctorBranchDateAvailability = checkDoctorBranchDateAvailability;
const mongoose_1 = __importDefault(require("mongoose"));
const Appointment_model_1 = require("../models/Appointment.model");
const Branch_model_1 = require("../models/Branch.model");
const Doctor_model_1 = require("../models/Doctor.model");
const scheduleResolver_1 = require("./scheduleResolver");
function normalizeSlotLabel(slot) {
    if (!slot || typeof slot !== 'string')
        return '';
    const mins = (0, scheduleResolver_1.parseTimeToMinutes)(slot);
    if (mins !== null)
        return (0, scheduleResolver_1.formatMinutes12h)(mins);
    return slot.trim().replace(/\s+/g, ' ').toUpperCase();
}
async function resolveBranchDoc(branchRef) {
    if (!branchRef)
        return null;
    const raw = String(branchRef).trim();
    if (!raw || raw.toUpperCase() === 'ALL')
        return null;
    if (mongoose_1.default.Types.ObjectId.isValid(raw) && /^[0-9a-fA-F]{24}$/.test(raw)) {
        const byId = await Branch_model_1.Branch.findOne({ _id: raw, isDeleted: false });
        if (byId)
            return byId;
    }
    const upper = raw.toUpperCase();
    // Support legacy KWR -> KDR fallback cleanly without breaking old references
    const codeCandidates = upper === 'KWR' || upper === 'KDR' ? ['KDR', 'KWR'] : [upper];
    const byCode = await Branch_model_1.Branch.findOne({ code: { $in: codeCandidates }, isDeleted: false });
    if (byCode)
        return byCode;
    const escaped = raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return Branch_model_1.Branch.findOne({ name: new RegExp(escaped, 'i'), isDeleted: false });
}
async function resolveDoctorDoc(doctorRef) {
    if (!doctorRef)
        return null;
    const raw = String(doctorRef).trim();
    if (!raw)
        return null;
    if (mongoose_1.default.Types.ObjectId.isValid(raw) && /^[0-9a-fA-F]{24}$/.test(raw)) {
        const byId = await Doctor_model_1.Doctor.findOne({ _id: raw, isDeleted: false })
            .populate('departmentId', 'title slug code')
            .populate('assignedBranchIds', 'name code type opdTimings scheduleConfig');
        if (byId)
            return byId;
    }
    const bySlug = await Doctor_model_1.Doctor.findOne({ slug: raw.toLowerCase(), isDeleted: false })
        .populate('departmentId', 'title slug code')
        .populate('assignedBranchIds', 'name code type opdTimings scheduleConfig');
    if (bySlug)
        return bySlug;
    const escaped = raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return Doctor_model_1.Doctor.findOne({ name: new RegExp(`^${escaped}$`, 'i'), isDeleted: false })
        .populate('departmentId', 'title slug code')
        .populate('assignedBranchIds', 'name code type opdTimings scheduleConfig');
}
function hydrateDoctorDynamicSchedules(doctorObj, allBranches) {
    if (!doctorObj || typeof doctorObj !== 'object')
        return doctorObj;
    const branchMap = new Map();
    for (const b of allBranches) {
        if (b?._id)
            branchMap.set(String(b._id), b);
        if (b?.code)
            branchMap.set(String(b.code).toUpperCase(), b);
    }
    const rawAvail = Array.isArray(doctorObj.availability) ? doctorObj.availability : [];
    if (rawAvail.length > 0) {
        doctorObj.availability = rawAvail.map((entry) => {
            const bId = typeof entry.branchId === 'object' ? String(entry.branchId?._id || '') : String(entry.branchId || '');
            const bCode = String(entry.branchCode || entry.branchId?.code || '').toUpperCase();
            const matchedBranch = branchMap.get(bId) || branchMap.get(bCode) || (bCode === 'KWR' ? branchMap.get('KDR') : undefined);
            const norm = (0, scheduleResolver_1.normalizeAvailabilityEntry)(entry, matchedBranch);
            return {
                ...entry,
                ...norm,
                branchId: entry.branchId || matchedBranch?._id,
                branchCode: norm.branchCode || matchedBranch?.code,
                branchName: norm.branchName || matchedBranch?.name,
            };
        });
    }
    else if (Array.isArray(doctorObj.assignedBranchIds) && doctorObj.assignedBranchIds.length > 0) {
        // Graceful branch schedule inheritance when availability has not yet been customized
        doctorObj.availability = doctorObj.assignedBranchIds.map((bRef) => {
            const bId = typeof bRef === 'object' ? String(bRef?._id || '') : String(bRef || '');
            const bCode = typeof bRef === 'object' ? String(bRef?.code || '').toUpperCase() : '';
            const matchedBranch = branchMap.get(bId) || branchMap.get(bCode);
            const branchCfg = matchedBranch ? (0, scheduleResolver_1.resolveEffectiveBranchSchedule)(matchedBranch) : null;
            return (0, scheduleResolver_1.normalizeAvailabilityEntry)({
                branchId: matchedBranch?._id || bId,
                branchCode: matchedBranch?.code || bCode,
                branchName: matchedBranch?.name,
                days: branchCfg?.openDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                useBranchTimings: true,
            }, matchedBranch);
        });
    }
    return doctorObj;
}
async function checkDoctorBranchDateAvailability({ branchRef, doctorRef, date, excludeAppointmentId, includePatientDetails = false, }) {
    const dateKey = (0, scheduleResolver_1.getISTDateKey)(date);
    const [branch, doctor] = await Promise.all([
        resolveBranchDoc(branchRef),
        resolveDoctorDoc(doctorRef),
    ]);
    if (!branch || !doctor) {
        return {
            found: false,
            date: dateKey,
            isAvailable: false,
            reason: !branch ? 'Hospital branch not found.' : 'Doctor profile not found.',
            branch: branch
                ? {
                    _id: branch._id,
                    name: branch.name,
                    code: branch.code,
                    opdTimings: branch.opdTimings,
                    scheduleConfig: (0, scheduleResolver_1.resolveEffectiveBranchSchedule)(branch),
                }
                : null,
            doctor: doctor
                ? {
                    _id: doctor._id,
                    name: doctor.name,
                    slug: doctor.slug,
                    status: doctor.status,
                }
                : null,
            scheduleSummary: '',
            timings: '',
            slots: [],
            nextAvailableDates: [],
            dayBookingsCount: 0,
            dayAppointments: [],
            branchDayTotal: 0,
        };
    }
    const evalResult = (0, scheduleResolver_1.evaluateDoctorDateAvailability)(doctor.toObject(), branch.toObject(), dateKey);
    const { start, end } = (0, scheduleResolver_1.getISTDayBounds)(dateKey);
    // Match appointments for this doctor+branch on this IST date (both modern preferredDateKey and legacy preferredDate range)
    const dateFilter = {
        $or: [
            { preferredDateKey: dateKey },
            { preferredDateKey: { $in: [null, ''] }, preferredDate: { $gte: start, $lte: end } },
        ],
    };
    const docNameEscaped = doctor.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const docFilter = {
        $or: [
            { doctorId: doctor._id },
            { doctorId: { $exists: false }, doctorName: new RegExp(`^${docNameEscaped}$`, 'i') },
            { doctorId: null, doctorName: new RegExp(`^${docNameEscaped}$`, 'i') },
        ],
    };
    const branchCodeCandidates = branch.code === 'KDR' ? ['KDR', 'KWR'] : [branch.code];
    const branchFilter = {
        $or: [
            { branchId: branch._id },
            { branchId: { $exists: false }, branchCode: { $in: branchCodeCandidates } },
            { branchId: null, branchCode: { $in: branchCodeCandidates } },
        ],
    };
    const baseActiveAptFilter = {
        isDeleted: false,
        status: { $in: ['PENDING', 'CONFIRMED'] },
        ...(excludeAppointmentId && mongoose_1.default.Types.ObjectId.isValid(excludeAppointmentId)
            ? { _id: { $ne: new mongoose_1.default.Types.ObjectId(excludeAppointmentId) } }
            : {}),
    };
    const [doctorDateApts, branchDayTotal] = await Promise.all([
        Appointment_model_1.Appointment.find({
            ...baseActiveAptFilter,
            $and: [dateFilter, docFilter, branchFilter],
        })
            .select('appointmentNumber patientName patientPhone preferredTimeSlot status consultationType preferredDateKey')
            .sort({ createdAt: 1 }),
        Appointment_model_1.Appointment.countDocuments({
            ...baseActiveAptFilter,
            $and: [dateFilter, branchFilter],
        }),
    ]);
    const occupancyMap = new Map();
    for (const apt of doctorDateApts) {
        const key = normalizeSlotLabel(apt.preferredTimeSlot);
        if (!occupancyMap.has(key))
            occupancyMap.set(key, []);
        occupancyMap.get(key).push(apt);
    }
    // Merge doctor's configured slots + any extra slots already occupied by existing bookings (for admin clarity)
    const slotLabels = [...evalResult.timeSlots];
    if (includePatientDetails) {
        for (const apt of doctorDateApts) {
            const normalizedSlot = normalizeSlotLabel(apt.preferredTimeSlot);
            if (normalizedSlot && !slotLabels.some((s) => normalizeSlotLabel(s) === normalizedSlot)) {
                slotLabels.push(normalizedSlot);
            }
        }
    }
    const maxPerSlot = evalResult.maxPatientsPerSlot || 1;
    const slots = slotLabels.map((slotLabel) => {
        const normKey = normalizeSlotLabel(slotLabel);
        const matching = occupancyMap.get(normKey) || [];
        const confirmedCount = matching.filter((m) => m.status === 'CONFIRMED').length;
        const pendingCount = matching.filter((m) => m.status === 'PENDING').length;
        const bookedCount = matching.length;
        const isBooked = bookedCount >= maxPerSlot;
        const item = {
            time: slotLabel,
            period: (0, scheduleResolver_1.getSlotPeriod)(slotLabel),
            bookedCount,
            confirmedCount,
            pendingCount,
            maxPerSlot,
            isBooked,
            status: isBooked ? 'BOOKED' : pendingCount > 0 ? 'PENDING_HOLD' : 'AVAILABLE',
        };
        if (includePatientDetails) {
            item.bookings = matching.map((m) => ({
                _id: String(m._id),
                appointmentNumber: m.appointmentNumber,
                patientName: m.patientName,
                patientPhone: m.patientPhone,
                status: m.status,
                consultationType: m.consultationType,
            }));
        }
        return item;
    });
    const nextAvailableDates = (0, scheduleResolver_1.findNextAvailableDates)(doctor.toObject(), branch.toObject(), dateKey, 5, 65);
    return {
        found: true,
        date: dateKey,
        dayName: evalResult.dayName,
        isAvailable: evalResult.isAvailable,
        reason: evalResult.reason,
        scheduleSummary: evalResult.scheduleSummary,
        timings: evalResult.timings,
        inheritedFromBranch: evalResult.inheritedFromBranch,
        branch: {
            _id: branch._id,
            name: branch.name,
            code: branch.code,
            opdTimings: branch.opdTimings,
            scheduleConfig: (0, scheduleResolver_1.resolveEffectiveBranchSchedule)(branch),
        },
        doctor: {
            _id: doctor._id,
            name: doctor.name,
            slug: doctor.slug,
            designation: doctor.designation,
            status: doctor.status,
        },
        slots,
        nextAvailableDates,
        dayBookingsCount: doctorDateApts.length,
        dayAppointments: includePatientDetails
            ? doctorDateApts.map((m) => ({
                _id: String(m._id),
                appointmentNumber: m.appointmentNumber,
                patientName: m.patientName,
                patientPhone: m.patientPhone,
                preferredTimeSlot: m.preferredTimeSlot,
                status: m.status,
                consultationType: m.consultationType,
            }))
            : [],
        branchDayTotal,
    };
}
