import { Request, Response, NextFunction } from 'express';
import { Appointment } from '../models/Appointment.model';
import { Branch } from '../models/Branch.model';
import { Doctor } from '../models/Doctor.model';
import { ApiResponse } from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';
import {
  checkDoctorBranchDateAvailability,
  normalizeSlotLabel,
  resolveBranchDoc,
  resolveDoctorDoc,
} from '../utils/appointmentAvailability';
import { evaluateDoctorDateAvailability, getISTDateKey, getISTDayBounds } from '../utils/scheduleResolver';

async function resolveAppointmentRefsPayload(rawBody: any) {
  const payload: any = { ...rawBody };

  if (payload.branchId || payload.branchCode) {
    const branch = await resolveBranchDoc(payload.branchId || payload.branchCode);
    if (branch) {
      payload.branchId = branch._id;
      payload.branchCode = branch.code;
    }
  }

  if (payload.doctorId || payload.doctorName) {
    const doc = await resolveDoctorDoc(payload.doctorId || payload.doctorName);
    if (doc) {
      payload.doctorId = doc._id;
      payload.doctorName = doc.name;
    }
  }

  if (payload.date || payload.preferredDate || payload.preferredDateKey) {
    const dateKey = getISTDateKey(payload.preferredDateKey || payload.date || payload.preferredDate);
    payload.preferredDateKey = dateKey;
    payload.preferredDate = new Date(`${dateKey}T00:00:00.000+05:30`);
  }

  if (payload.preferredTimeSlot || payload.timeSlot) {
    payload.preferredTimeSlot = normalizeSlotLabel(payload.preferredTimeSlot || payload.timeSlot);
  }

  return payload;
}

export class AppointmentController {
  public static async checkAvailability(req: Request, res: Response, next: NextFunction) {
    try {
      const { branchId, branchCode, doctorId, doctorName, date, excludeId } = req.query;
      const result = await checkDoctorBranchDateAvailability({
        branchRef: (branchId || branchCode) as string,
        doctorRef: (doctorId || doctorName) as string,
        date: date as string,
        excludeAppointmentId: excludeId as string,
        includePatientDetails: true,
      });

      res.status(200).json(new ApiResponse(200, 'Availability checked successfully', result));
    } catch (error) {
      next(error);
    }
  }

  public static async getAllAppointments(req: Request, res: Response, next: NextFunction) {
    try {
      const { branchId, branchCode, doctorId, status, date, q, page: reqPage, limit: reqLimit } = req.query;
      const query: any = { isDeleted: false };

      if (branchId && branchId !== 'ALL') {
        const resolved = await resolveBranchDoc(branchId);
        query.branchId = resolved ? resolved._id : branchId;
      } else if (branchCode && branchCode !== 'ALL') {
        const resolved = await resolveBranchDoc(branchCode);
        if (resolved) {
          query.branchId = resolved._id;
        }
      }
      if (doctorId) query.doctorId = doctorId;
      if (status) query.status = status;
      if (date) {
        const dateKey = getISTDateKey(date as string);
        const { start, end } = getISTDayBounds(dateKey);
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
          { patientName: { $regex: q as string, $options: 'i' } },
          { patientPhone: { $regex: q as string, $options: 'i' } },
          { patientEmail: { $regex: q as string, $options: 'i' } },
          { appointmentNumber: { $regex: q as string, $options: 'i' } },
          { doctorName: { $regex: q as string, $options: 'i' } },
        ];
      }

      const limit = reqLimit ? parseInt(reqLimit as string, 10) : 10;
      const page = reqPage ? parseInt(reqPage as string, 10) : 1;
      const skip = (page - 1) * limit;

      const [appointments, total, allBranches, allDoctors] = await Promise.all([
        Appointment.find(query)
          .populate('branchId', 'name code type opdTimings scheduleConfig')
          .populate('departmentId', 'title slug')
          .populate('doctorId', 'name slug designation photo availability assignedBranchIds status')
          .sort({ preferredDate: -1, createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Appointment.countDocuments(query),
        Branch.find({ isDeleted: false }),
        Doctor.find({ isDeleted: false }).select('name slug assignedBranchIds availability status'),
      ]);

      // Attach fast cross-check flags (schedule validity + same-slot booking count) for reception visibility
      const activeIds = appointments.map((a) => a._id);
      const dateKeys = Array.from(
        new Set(appointments.map((a) => a.preferredDateKey || getISTDateKey(a.preferredDate)).filter(Boolean))
      );

      const peerBounds = dateKeys.map((dk) => {
        const { start, end } = getISTDayBounds(dk);
        return {
          $or: [
            { preferredDateKey: dk },
            { preferredDate: { $gte: start, $lte: end } },
          ],
        };
      });

      const peerAppointments =
        peerBounds.length > 0
          ? await Appointment.find({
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
        const obj: any = apt.toObject();
        const dateKey = obj.preferredDateKey || getISTDateKey(obj.preferredDate);
        obj.date = dateKey;
        obj.preferredDateKey = dateKey;

        const bRefId = typeof obj.branchId === 'object' ? String(obj.branchId?._id || '') : String(obj.branchId || '');
        const bCode = String(obj.branchCode || obj.branchId?.code || '').toUpperCase();
        const resolvedBranch =
          branchById.get(bRefId) || branchByCode.get(bCode) || (bCode === 'KWR' ? branchByCode.get('KDR') : undefined);

        const dRefId = typeof obj.doctorId === 'object' ? String(obj.doctorId?._id || '') : String(obj.doctorId || '');
        const dName = String(obj.doctorName || obj.doctorId?.name || '').trim().toLowerCase();
        const resolvedDoc = doctorById.get(dRefId) || doctorByName.get(dName);

        let scheduleValid = true;
        let scheduleNote = 'Schedule verified';
        let maxPerSlot = 1;

        if (obj.consultationType === 'ONLINE_VIDEO') {
          scheduleValid = true;
          scheduleNote = 'Online video consultation';
        } else if (resolvedBranch && resolvedDoc) {
          const evalRes = evaluateDoctorDateAvailability(resolvedDoc.toObject(), resolvedBranch.toObject(), dateKey);
          scheduleValid = evalRes.isAvailable;
          scheduleNote = evalRes.isAvailable
            ? `${resolvedBranch.code}: ${evalRes.timings || evalRes.scheduleSummary}`
            : evalRes.reason;
          maxPerSlot = evalRes.maxPatientsPerSlot || 1;
        }

        const normSlot = normalizeSlotLabel(obj.preferredTimeSlot);
        const sameSlotPeers = peerAppointments.filter((p) => {
          if (String(p._id) === String(obj._id)) return false;
          const pDateKey = p.preferredDateKey || getISTDateKey(p.preferredDate);
          if (pDateKey !== dateKey) return false;
          if (normalizeSlotLabel(p.preferredTimeSlot) !== normSlot) return false;

          const pBranchId = p.branchId ? String(p.branchId) : '';
          const pBranchCode = String(p.branchCode || '').toUpperCase();
          const sameBranch =
            (resolvedBranch && pBranchId === String(resolvedBranch._id)) ||
            (resolvedBranch && pBranchCode === resolvedBranch.code) ||
            (bCode && pBranchCode === bCode);

          const pDocId = p.doctorId ? String(p.doctorId) : '';
          const pDocName = String(p.doctorName || '').trim().toLowerCase();
          const sameDoc =
            (resolvedDoc && pDocId === String(resolvedDoc._id)) ||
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
    } catch (error) {
      next(error);
    }
  }

  public static async getAppointmentById(req: Request, res: Response, next: NextFunction) {
    try {
      const appointment = await Appointment.findOne({ _id: req.params.id, isDeleted: false })
        .populate('branchId', 'name code address type')
        .populate('departmentId', 'title slug')
        .populate('doctorId', 'name designation photo specialties');

      if (!appointment) throw new ApiError(404, 'Appointment not found');
      res.status(200).json(new ApiResponse(200, 'Appointment details fetched successfully', appointment));
    } catch (error) {
      next(error);
    }
  }

  public static async createAppointment(req: Request, res: Response, next: NextFunction) {
    try {
      const apptNum = `SUS-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 100)}`;
      const cleanPayload = await resolveAppointmentRefsPayload(req.body);
      const appointment = await Appointment.create({
        ...cleanPayload,
        appointmentNumber: apptNum,
      });
      res.status(201).json(new ApiResponse(201, 'Appointment booked successfully', appointment));
    } catch (error) {
      next(error);
    }
  }

  public static async updateAppointmentStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const cleanPayload = await resolveAppointmentRefsPayload(req.body);
      const updated = await Appointment.findOneAndUpdate(
        { _id: req.params.id, isDeleted: false },
        cleanPayload,
        { new: true, runValidators: true }
      );
      if (!updated) throw new ApiError(404, 'Appointment not found');
      res.status(200).json(new ApiResponse(200, 'Appointment status updated', updated));
    } catch (error) {
      next(error);
    }
  }

  public static async updateAppointment(req: Request, res: Response, next: NextFunction) {
    return AppointmentController.updateAppointmentStatus(req, res, next);
  }

  public static async deleteAppointment(req: Request, res: Response, next: NextFunction) {
    try {
      const deleted = await Appointment.findOneAndUpdate(
        { _id: req.params.id },
        { isDeleted: true },
        { new: true }
      );
      if (!deleted) throw new ApiError(404, 'Appointment not found');
      res.status(200).json(new ApiResponse(200, 'Appointment deleted successfully', null));
    } catch (error) {
      next(error);
    }
  }
}
