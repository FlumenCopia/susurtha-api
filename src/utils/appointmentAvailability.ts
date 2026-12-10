import mongoose from 'mongoose';
import { Appointment } from '../models/Appointment.model';
import { Branch } from '../models/Branch.model';
import { Doctor } from '../models/Doctor.model';
import {
  evaluateDoctorDateAvailability,
  findNextAvailableDates,
  formatMinutes12h,
  getISTDateKey,
  getISTDayBounds,
  getSlotPeriod,
  normalizeAvailabilityEntry,
  parseTimeToMinutes,
  resolveEffectiveBranchSchedule,
  formatTimeRange12h,
} from './scheduleResolver';

export function normalizeSlotLabel(slot?: string | null): string {
  if (!slot || typeof slot !== 'string') return '';
  const mins = parseTimeToMinutes(slot);
  if (mins !== null) return formatMinutes12h(mins);
  return slot.trim().replace(/\s+/g, ' ').toUpperCase();
}

export async function resolveBranchDoc(branchRef?: any) {
  if (!branchRef) return null;
  const raw = String(branchRef).trim();
  if (!raw || raw.toUpperCase() === 'ALL') return null;

  if (mongoose.Types.ObjectId.isValid(raw) && /^[0-9a-fA-F]{24}$/.test(raw)) {
    const byId = await Branch.findOne({ _id: raw, isDeleted: false });
    if (byId) return byId;
  }

  const upper = raw.toUpperCase();
  // Support legacy KWR -> KDR fallback cleanly without breaking old references
  const codeCandidates = upper === 'KWR' || upper === 'KDR' ? ['KDR', 'KWR'] : [upper];
  const byCode = await Branch.findOne({ code: { $in: codeCandidates }, isDeleted: false });
  if (byCode) return byCode;

  const escaped = raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return Branch.findOne({ name: new RegExp(escaped, 'i'), isDeleted: false });
}

export async function resolveDoctorDoc(doctorRef?: any) {
  if (!doctorRef) return null;
  const raw = String(doctorRef).trim();
  if (!raw) return null;

  if (mongoose.Types.ObjectId.isValid(raw) && /^[0-9a-fA-F]{24}$/.test(raw)) {
    const byId = await Doctor.findOne({ _id: raw, isDeleted: false })
      .populate('departmentId', 'title slug code')
      .populate('assignedBranchIds', 'name code type opdTimings scheduleConfig');
    if (byId) return byId;
  }

  const bySlug = await Doctor.findOne({ slug: raw.toLowerCase(), isDeleted: false })
    .populate('departmentId', 'title slug code')
    .populate('assignedBranchIds', 'name code type opdTimings scheduleConfig');
  if (bySlug) return bySlug;

  const escaped = raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return Doctor.findOne({ name: new RegExp(`^${escaped}$`, 'i'), isDeleted: false })
    .populate('departmentId', 'title slug code')
    .populate('assignedBranchIds', 'name code type opdTimings scheduleConfig');
}

export function hydrateDoctorDynamicSchedules(doctorObj: any, allBranches: any[]) {
  if (!doctorObj || typeof doctorObj !== 'object') return doctorObj;
  const branchMap = new Map<string, any>();
  for (const b of allBranches) {
    if (b?._id) branchMap.set(String(b._id), b);
    if (b?.code) branchMap.set(String(b.code).toUpperCase(), b);
  }

  const rawAvail = Array.isArray(doctorObj.availability) ? doctorObj.availability : [];
  if (rawAvail.length > 0) {
    doctorObj.availability = rawAvail.map((entry: any) => {
      const bId = typeof entry.branchId === 'object' ? String(entry.branchId?._id || '') : String(entry.branchId || '');
      const bCode = String(entry.branchCode || entry.branchId?.code || '').toUpperCase();
      const matchedBranch = branchMap.get(bId) || branchMap.get(bCode) || (bCode === 'KWR' ? branchMap.get('KDR') : undefined);
      const norm = normalizeAvailabilityEntry(entry, matchedBranch);
      return {
        ...entry,
        ...norm,
        branchId: entry.branchId || matchedBranch?._id,
        branchCode: norm.branchCode || matchedBranch?.code,
        branchName: norm.branchName || matchedBranch?.name,
      };
    });
  } else if (Array.isArray(doctorObj.assignedBranchIds) && doctorObj.assignedBranchIds.length > 0) {
    // Graceful branch schedule inheritance when availability has not yet been customized
    doctorObj.availability = doctorObj.assignedBranchIds.map((bRef: any) => {
      const bId = typeof bRef === 'object' ? String(bRef?._id || '') : String(bRef || '');
      const bCode = typeof bRef === 'object' ? String(bRef?.code || '').toUpperCase() : '';
      const matchedBranch = branchMap.get(bId) || branchMap.get(bCode);
      const branchCfg = matchedBranch ? resolveEffectiveBranchSchedule(matchedBranch) : null;
      return normalizeAvailabilityEntry(
        {
          branchId: matchedBranch?._id || bId,
          branchCode: matchedBranch?.code || bCode,
          branchName: matchedBranch?.name,
          days: branchCfg?.openDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          useBranchTimings: true,
        },
        matchedBranch
      );
    });
  }

  return doctorObj;
}

export interface SlotStatusItem {
  time: string;
  period: 'Morning' | 'Afternoon' | 'Evening';
  bookedCount: number;
  confirmedCount: number;
  pendingCount: number;
  maxPerSlot: number;
  isBooked: boolean;
  status: 'AVAILABLE' | 'PENDING_HOLD' | 'BOOKED';
  bookings?: {
    _id: string;
    appointmentNumber: string;
    patientName: string;
    patientPhone: string;
    status: string;
    consultationType: string;
  }[];
}

export async function checkDoctorBranchDateAvailability({
  branchRef,
  doctorRef,
  date,
  excludeAppointmentId,
  includePatientDetails = false,
}: {
  branchRef?: any;
  doctorRef?: any;
  date?: string;
  excludeAppointmentId?: string;
  includePatientDetails?: boolean;
}) {
  const dateKey = getISTDateKey(date);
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
            scheduleConfig: resolveEffectiveBranchSchedule(branch),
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
      slots: [] as SlotStatusItem[],
      nextAvailableDates: [] as { date: string; dayName: string; timings: string; label: string }[],
      dayBookingsCount: 0,
      dayAppointments: [] as any[],
      branchDayTotal: 0,
    };
  }

  const evalResult = evaluateDoctorDateAvailability(doctor.toObject(), branch.toObject(), dateKey);
  const { start, end } = getISTDayBounds(dateKey);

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

  const baseActiveAptFilter: any = {
    isDeleted: false,
    status: { $in: ['PENDING', 'CONFIRMED'] },
    ...(excludeAppointmentId && mongoose.Types.ObjectId.isValid(excludeAppointmentId)
      ? { _id: { $ne: new mongoose.Types.ObjectId(excludeAppointmentId) } }
      : {}),
  };

  const [doctorDateApts, branchDayTotal] = await Promise.all([
    Appointment.find({
      ...baseActiveAptFilter,
      $and: [dateFilter, docFilter, branchFilter],
    })
      .select('appointmentNumber patientName patientPhone preferredTimeSlot status consultationType preferredDateKey')
      .sort({ createdAt: 1 }),
    Appointment.countDocuments({
      ...baseActiveAptFilter,
      $and: [dateFilter, branchFilter],
    }),
  ]);

  const occupancyMap = new Map<string, typeof doctorDateApts>();
  for (const apt of doctorDateApts) {
    const key = normalizeSlotLabel(apt.preferredTimeSlot);
    if (!occupancyMap.has(key)) occupancyMap.set(key, []);
    occupancyMap.get(key)!.push(apt);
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
  const slots: SlotStatusItem[] = slotLabels.map((slotLabel) => {
    const normKey = normalizeSlotLabel(slotLabel);
    const matching = occupancyMap.get(normKey) || [];
    const confirmedCount = matching.filter((m) => m.status === 'CONFIRMED').length;
    const pendingCount = matching.filter((m) => m.status === 'PENDING').length;
    const bookedCount = matching.length;
    const isBooked = bookedCount >= maxPerSlot;

    const item: SlotStatusItem = {
      time: slotLabel,
      period: getSlotPeriod(slotLabel),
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

  const nextAvailableDates = findNextAvailableDates(doctor.toObject(), branch.toObject(), dateKey, 5, 65);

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
      scheduleConfig: resolveEffectiveBranchSchedule(branch),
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
