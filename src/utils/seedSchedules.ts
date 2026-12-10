import { Branch } from '../models/Branch.model';
import { Doctor } from '../models/Doctor.model';
import { Appointment } from '../models/Appointment.model';
import { logger } from './logger';
import {
  getISTDateKey,
  normalizeAvailabilityEntry,
  resolveEffectiveBranchSchedule,
} from './scheduleResolver';

export async function ensureDefaultSchedules(): Promise<{
  branchesUpdated: number;
  doctorsSeeded: number;
  appointmentsBackfilled: number;
}> {
  let branchesUpdated = 0;
  let doctorsSeeded = 0;
  let appointmentsBackfilled = 0;

  const branches = await Branch.find({ isDeleted: false });
  if (branches.length === 0) {
    return { branchesUpdated, doctorsSeeded, appointmentsBackfilled };
  }

  for (const branch of branches) {
    const hasConfiguredOpenDays =
      Array.isArray(branch.scheduleConfig?.openDays) && branch.scheduleConfig!.openDays.length > 0;
    const hasTimes = Boolean(branch.scheduleConfig?.startTime && branch.scheduleConfig?.endTime);

    if (!hasConfiguredOpenDays || !hasTimes) {
      branch.scheduleConfig = resolveEffectiveBranchSchedule(branch.toObject());
      await branch.save();
      branchesUpdated++;
    }
  }

  const branchById = new Map<string, any>();
  let ktkBranch: any = null;
  let kdrBranch: any = null;

  for (const b of branches) {
    branchById.set(String(b._id), b);
    const code = String(b.code || '').toUpperCase();
    const name = String(b.name || '').toLowerCase();
    if (code === 'KTK' || name.includes('kattakada')) ktkBranch = b;
    if (code === 'KDR' || code === 'KWR' || name.includes('kowdiar')) kdrBranch = b;
  }

  const doctors = await Doctor.find({ isDeleted: false });

  for (const doc of doctors) {
    if (Array.isArray(doc.availability) && doc.availability.length > 0) {
      continue; // Preserve admin-configured availability unconditionally
    }

    const slug = String(doc.slug || '').toLowerCase();
    const name = String(doc.name || '').toLowerCase();
    const entries: any[] = [];

    if (slug.includes('sreeja') || name.includes('sreeja')) {
      if (ktkBranch) {
        entries.push(
          normalizeAvailabilityEntry(
            {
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
            },
            ktkBranch
          )
        );
      }
      if (kdrBranch) {
        entries.push(
          normalizeAvailabilityEntry(
            {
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
            },
            kdrBranch
          )
        );
      }
    } else if (slug.includes('krishnakumar') || name.includes('krishnakumar')) {
      if (ktkBranch) {
        entries.push(
          normalizeAvailabilityEntry(
            {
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
            },
            ktkBranch
          )
        );
      }
      if (kdrBranch) {
        entries.push(
          normalizeAvailabilityEntry(
            {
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
            },
            kdrBranch
          )
        );
      }
    } else {
      const assignedList = Array.isArray(doc.assignedBranchIds) ? doc.assignedBranchIds : [];
      for (const bRef of assignedList) {
        const bDoc = branchById.get(String(bRef));
        if (!bDoc) continue;
        const cfg = resolveEffectiveBranchSchedule(bDoc.toObject());
        entries.push(
          normalizeAvailabilityEntry(
            {
              branchId: bDoc._id,
              branchCode: bDoc.code,
              branchName: bDoc.name,
              days: cfg.openDays,
              monthlyRules: [],
              useBranchTimings: true,
              maxPatientsPerSlot: 1,
            },
            bDoc
          )
        );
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
  const missingKeyApts = await Appointment.find({
    isDeleted: false,
    $or: [{ preferredDateKey: { $exists: false } }, { preferredDateKey: '' }, { preferredDateKey: null }],
  }).limit(1000);

  for (const apt of missingKeyApts) {
    if (apt.preferredDate) {
      apt.preferredDateKey = getISTDateKey(apt.preferredDate);
      await apt.save();
      appointmentsBackfilled++;
    }
  }

  if (branchesUpdated > 0 || doctorsSeeded > 0 || appointmentsBackfilled > 0) {
    logger.info(
      `[Schedule Migration] Backfilled branches=${branchesUpdated}, doctors=${doctorsSeeded}, appointmentDateKeys=${appointmentsBackfilled}`
    );
  }

  return { branchesUpdated, doctorsSeeded, appointmentsBackfilled };
}
