"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ensureDefaultSchedules = ensureDefaultSchedules;
const Branch_model_1 = require("../models/Branch.model");
const Doctor_model_1 = require("../models/Doctor.model");
const Appointment_model_1 = require("../models/Appointment.model");
const logger_1 = require("./logger");
const scheduleResolver_1 = require("./scheduleResolver");
async function ensureDefaultSchedules() {
    let branchesUpdated = 0;
    let doctorsSeeded = 0;
    let appointmentsBackfilled = 0;
    const branches = await Branch_model_1.Branch.find({ isDeleted: false });
    if (branches.length === 0) {
        return { branchesUpdated, doctorsSeeded, appointmentsBackfilled };
    }
    for (const branch of branches) {
        const hasConfiguredOpenDays = Array.isArray(branch.scheduleConfig?.openDays) && branch.scheduleConfig.openDays.length > 0;
        const hasTimes = Boolean(branch.scheduleConfig?.startTime && branch.scheduleConfig?.endTime);
        if (!hasConfiguredOpenDays || !hasTimes) {
            branch.scheduleConfig = (0, scheduleResolver_1.resolveEffectiveBranchSchedule)(branch.toObject());
            await branch.save();
            branchesUpdated++;
        }
    }
    const branchById = new Map();
    let ktkBranch = null;
    let kdrBranch = null;
    for (const b of branches) {
        branchById.set(String(b._id), b);
        const code = String(b.code || '').toUpperCase();
        const name = String(b.name || '').toLowerCase();
        if (code === 'KTK' || name.includes('kattakada'))
            ktkBranch = b;
        if (code === 'KDR' || code === 'KWR' || name.includes('kowdiar'))
            kdrBranch = b;
    }
    const doctors = await Doctor_model_1.Doctor.find({ isDeleted: false });
    for (const doc of doctors) {
        if (Array.isArray(doc.availability) && doc.availability.length > 0) {
            continue; // Preserve admin-configured availability unconditionally
        }
        const slug = String(doc.slug || '').toLowerCase();
        const name = String(doc.name || '').toLowerCase();
        const entries = [];
        if (slug.includes('sreeja') || name.includes('sreeja')) {
            if (ktkBranch) {
                entries.push((0, scheduleResolver_1.normalizeAvailabilityEntry)({
                    branchId: ktkBranch._id,
                    branchCode: ktkBranch.code,
                    branchName: ktkBranch.name,
                    days: ['Tue', 'Thu', 'Sat'],
                    monthlyRules: [],
                    useBranchTimings: false,
                    startTime: '09:30',
                    endTime: '17:30',
                    slotDurationMinutes: 30,
                    maxPatientsPerSlot: 1,
                }, ktkBranch));
            }
            if (kdrBranch) {
                entries.push((0, scheduleResolver_1.normalizeAvailabilityEntry)({
                    branchId: kdrBranch._id,
                    branchCode: kdrBranch.code,
                    branchName: kdrBranch.name,
                    days: ['Wed'],
                    monthlyRules: [{ nth: 1, day: 'Sunday' }],
                    useBranchTimings: false,
                    startTime: '09:30',
                    endTime: '17:30',
                    slotDurationMinutes: 30,
                    maxPatientsPerSlot: 1,
                }, kdrBranch));
            }
        }
        else if (slug.includes('krishnakumar') || name.includes('krishnakumar')) {
            if (ktkBranch) {
                entries.push((0, scheduleResolver_1.normalizeAvailabilityEntry)({
                    branchId: ktkBranch._id,
                    branchCode: ktkBranch.code,
                    branchName: ktkBranch.name,
                    days: ['Sun'],
                    monthlyRules: [],
                    useBranchTimings: false,
                    startTime: '09:30',
                    endTime: '15:00',
                    slotDurationMinutes: 30,
                    maxPatientsPerSlot: 1,
                }, ktkBranch));
            }
            if (kdrBranch) {
                entries.push((0, scheduleResolver_1.normalizeAvailabilityEntry)({
                    branchId: kdrBranch._id,
                    branchCode: kdrBranch.code,
                    branchName: kdrBranch.name,
                    days: ['Sat'],
                    monthlyRules: [],
                    useBranchTimings: false,
                    startTime: '09:30',
                    endTime: '15:00',
                    slotDurationMinutes: 30,
                    maxPatientsPerSlot: 1,
                }, kdrBranch));
            }
        }
        else {
            const assignedList = Array.isArray(doc.assignedBranchIds) ? doc.assignedBranchIds : [];
            for (const bRef of assignedList) {
                const bDoc = branchById.get(String(bRef));
                if (!bDoc)
                    continue;
                const cfg = (0, scheduleResolver_1.resolveEffectiveBranchSchedule)(bDoc.toObject());
                entries.push((0, scheduleResolver_1.normalizeAvailabilityEntry)({
                    branchId: bDoc._id,
                    branchCode: bDoc.code,
                    branchName: bDoc.name,
                    days: cfg.openDays,
                    monthlyRules: [],
                    useBranchTimings: true,
                    maxPatientsPerSlot: 1,
                }, bDoc));
            }
        }
        if (entries.length > 0) {
            doc.availability = entries;
            const existingBranchIds = new Set(doc.assignedBranchIds.map((id) => String(id)));
            for (const e of entries) {
                if (e.branchId && !existingBranchIds.has(String(e.branchId))) {
                    doc.assignedBranchIds.push(e.branchId);
                }
            }
            await doc.save();
            doctorsSeeded++;
        }
    }
    // Safely backfill preferredDateKey on existing non-deleted appointments for fast indexed slot matching
    const missingKeyApts = await Appointment_model_1.Appointment.find({
        isDeleted: false,
        $or: [{ preferredDateKey: { $exists: false } }, { preferredDateKey: '' }, { preferredDateKey: null }],
    }).limit(1000);
    for (const apt of missingKeyApts) {
        if (apt.preferredDate) {
            apt.preferredDateKey = (0, scheduleResolver_1.getISTDateKey)(apt.preferredDate);
            await apt.save();
            appointmentsBackfilled++;
        }
    }
    if (branchesUpdated > 0 || doctorsSeeded > 0 || appointmentsBackfilled > 0) {
        logger_1.logger.info(`[Schedule Migration] Backfilled branches=${branchesUpdated}, doctors=${doctorsSeeded}, appointmentDateKeys=${appointmentsBackfilled}`);
    }
    return { branchesUpdated, doctorsSeeded, appointmentsBackfilled };
}
