import { Request, Response, NextFunction } from 'express';
import { Doctor } from '../models/Doctor.model';
import { Branch } from '../models/Branch.model';
import { ApiResponse } from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';
import { resolveBranchObjectId, resolveBranchObjectIds } from '../utils/branchResolver';
import { normalizeAvailabilityEntry } from '../utils/scheduleResolver';
import { hydrateDoctorDynamicSchedules } from '../utils/appointmentAvailability';

async function normalizeDoctorAvailabilityPayload(body: any) {
  if (!body || !Array.isArray(body.availability)) return body;
  const branches = await Branch.find({ isDeleted: false });
  const branchMap = new Map<string, any>();
  for (const b of branches) {
    branchMap.set(String(b._id), b);
    if (b.code) branchMap.set(String(b.code).toUpperCase(), b);
  }

  const normalizedEntries: any[] = [];
  for (const entry of body.availability) {
    if (!entry || typeof entry !== 'object') continue;
    const rawId = typeof entry.branchId === 'object' ? entry.branchId?._id : entry.branchId;
    const rawCode = String(entry.branchCode || entry.branchId?.code || '').toUpperCase();
    let matchedBranch =
      (rawId ? branchMap.get(String(rawId)) : undefined) ||
      (rawCode ? branchMap.get(rawCode) : undefined) ||
      (rawCode === 'KWR' ? branchMap.get('KDR') : undefined);

    if (!matchedBranch && (rawId || rawCode)) {
      const resolvedId = await resolveBranchObjectId(rawId || rawCode);
      if (resolvedId) matchedBranch = branchMap.get(String(resolvedId));
    }

    const clean = normalizeAvailabilityEntry(entry, matchedBranch);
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

export class DoctorController {
  public static async getAllDoctors(req: Request, res: Response, next: NextFunction) {
    try {
      const { branchId, branchCode, departmentId, isDirector, q, page: reqPage, limit: reqLimit } = req.query;
      const query: any = { isDeleted: false };

      const branchParam = branchId || branchCode || req.query.assignedBranchIds;
      if (branchParam) {
        const resolvedBranchId = await resolveBranchObjectId(branchParam);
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
          { name: { $regex: q as string, $options: 'i' } },
          { qualifications: { $regex: q as string, $options: 'i' } },
          { designation: { $regex: q as string, $options: 'i' } },
          { specialties: { $regex: q as string, $options: 'i' } },
        ];
      }

      const isAll = req.query.all === 'true' || reqLimit === '0' || reqLimit === 'all';
      const limit = isAll ? 1000 : reqLimit ? parseInt(reqLimit as string, 10) : 50;
      const page = reqPage ? parseInt(reqPage as string, 10) : 1;
      const skip = (page - 1) * limit;

      const [doctors, total, branches] = await Promise.all([
        Doctor.find(query)
          .populate('departmentId', 'title slug code')
          .populate('assignedBranchIds', 'name code type opdTimings scheduleConfig')
          .sort({ sortOrder: 1, name: 1 })
          .skip(skip)
          .limit(limit),
        Doctor.countDocuments(query),
        Branch.find({ isDeleted: false }),
      ]);

      const hydrated = doctors.map((d) => hydrateDoctorDynamicSchedules(d.toObject(), branches));

      res.status(200).json({
        statusCode: 200,
        success: true,
        message: 'Doctors fetched successfully',
        data: hydrated,
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getDoctorBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const [doctor, branches] = await Promise.all([
        Doctor.findOne({ slug: req.params.slug, isDeleted: false })
          .populate('departmentId', 'title slug code')
          .populate('assignedBranchIds', 'name code type address opdTimings scheduleConfig'),
        Branch.find({ isDeleted: false }),
      ]);

      if (!doctor) throw new ApiError(404, 'Doctor not found');
      const hydrated = hydrateDoctorDynamicSchedules(doctor.toObject(), branches);
      res.status(200).json(new ApiResponse(200, 'Doctor details fetched', hydrated));
    } catch (error) {
      next(error);
    }
  }

  public static async createDoctor(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.body.slug && req.body.name) {
        req.body.slug = req.body.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      }

      if (req.body.assignedBranchIds || req.body.branchCode) {
        const rawBranches = req.body.assignedBranchIds || req.body.branchCode;
        req.body.assignedBranchIds = await resolveBranchObjectIds(rawBranches);
      }

      await normalizeDoctorAvailabilityPayload(req.body);

      const doctor = await Doctor.create(req.body);
      res.status(201).json(new ApiResponse(201, 'Doctor profile created', doctor));
    } catch (error) {
      next(error);
    }
  }

  public static async updateDoctor(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.body.slug && req.body.name) {
        req.body.slug = req.body.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      }

      if (req.body.assignedBranchIds || req.body.branchCode) {
        const rawBranches = req.body.assignedBranchIds || req.body.branchCode;
        req.body.assignedBranchIds = await resolveBranchObjectIds(rawBranches);
      }

      await normalizeDoctorAvailabilityPayload(req.body);

      const updated = await Doctor.findOneAndUpdate(
        { _id: req.params.id, isDeleted: false },
        req.body,
        { new: true, runValidators: true }
      )
        .populate('departmentId', 'title slug code')
        .populate('assignedBranchIds', 'name code type opdTimings scheduleConfig');
      if (!updated) throw new ApiError(404, 'Doctor not found');
      res.status(200).json(new ApiResponse(200, 'Doctor profile updated', updated));
    } catch (error) {
      next(error);
    }
  }

  public static async deleteDoctor(req: Request, res: Response, next: NextFunction) {
    try {
      const deleted = await Doctor.findOneAndUpdate(
        { _id: req.params.id },
        { isDeleted: true },
        { new: true }
      );
      if (!deleted) throw new ApiError(404, 'Doctor not found');
      res.status(200).json(new ApiResponse(200, 'Doctor deleted successfully', null));
    } catch (error) {
      next(error);
    }
  }
}
