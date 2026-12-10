import { Request, Response, NextFunction } from 'express';
import { Branch } from '../models/Branch.model';
import { ApiResponse } from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';
import {
  formatTimeRange12h,
  normalizeShortDay,
  parseTimeToMinutes,
  formatMinutes24h,
  resolveEffectiveBranchSchedule,
} from '../utils/scheduleResolver';

function normalizeBranchPayloadSchedule(body: any) {
  if (!body || typeof body !== 'object') return body;
  const payload = { ...body };
  if (payload.code) {
    payload.code = String(payload.code).toUpperCase().trim();
  }
  if (payload.scheduleConfig && typeof payload.scheduleConfig === 'object') {
    const sc = payload.scheduleConfig;
    const openDays = Array.isArray(sc.openDays)
      ? sc.openDays.map((d: string) => normalizeShortDay(d)).filter((d: string | null): d is string => Boolean(d))
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const sMin = parseTimeToMinutes(sc.startTime) ?? 9 * 60;
    const eMin = parseTimeToMinutes(sc.endTime) ?? 19 * 60;
    const startTime = formatMinutes24h(sMin);
    const endTime = formatMinutes24h(eMin > sMin ? eMin : 19 * 60);
    const slotDurationMinutes = Math.max(10, Math.min(180, Number(sc.slotDurationMinutes) || 30));
    payload.scheduleConfig = {
      openDays: Array.from(new Set(openDays)),
      startTime,
      endTime,
      breakStart: sc.breakStart || '',
      breakEnd: sc.breakEnd || '',
      slotDurationMinutes,
      blockedDates: Array.isArray(sc.blockedDates)
        ? sc.blockedDates.map((d: string) => String(d).trim()).filter((d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d))
        : [],
    };
    const formattedRange = formatTimeRange12h(startTime, endTime);
    if (formattedRange && (!payload.opdTimings || payload.autoSyncOpdTimings !== false)) {
      payload.opdTimings = formattedRange;
    }
  } else if (payload.opdTimings) {
    const resolved = resolveEffectiveBranchSchedule(payload);
    payload.scheduleConfig = resolved;
  }
  delete payload.autoSyncOpdTimings;
  return payload;
}

export class BranchController {
  public static async getAllBranches(req: Request, res: Response, next: NextFunction) {
    try {
      const { q, type, page: reqPage, limit: reqLimit } = req.query;
      const query: any = { isDeleted: false };
      if (type && type !== 'ALL') query.type = type;
      if (q) {
        query.$or = [
          { name: { $regex: q as string, $options: 'i' } },
          { code: { $regex: q as string, $options: 'i' } },
          { 'address.city': { $regex: q as string, $options: 'i' } },
        ];
      }

      const limit = reqLimit ? parseInt(reqLimit as string, 10) : 10;
      const page = reqPage ? parseInt(reqPage as string, 10) : 1;
      const skip = (page - 1) * limit;

      const [branches, total] = await Promise.all([
        Branch.find(query).sort({ isMainBranch: -1, name: 1 }).skip(skip).limit(limit),
        Branch.countDocuments(query),
      ]);

      const hydratedBranches = branches.map((b) => {
        const obj = b.toObject();
        obj.scheduleConfig = resolveEffectiveBranchSchedule(obj);
        return obj;
      });

      res.status(200).json({
        statusCode: 200,
        success: true,
        message: 'Branches fetched successfully',
        data: hydratedBranches,
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getBranchById(req: Request, res: Response, next: NextFunction) {
    try {
      const branch = await Branch.findOne({ _id: req.params.id, isDeleted: false });
      if (!branch) throw new ApiError(404, 'Branch not found');
      res.status(200).json(new ApiResponse(200, 'Branch fetched successfully', branch));
    } catch (error) {
      next(error);
    }
  }

  public static async createBranch(req: Request, res: Response, next: NextFunction) {
    try {
      const payload = normalizeBranchPayloadSchedule(req.body);
      const newBranch = await Branch.create(payload);
      res.status(201).json(new ApiResponse(201, 'Branch created successfully', newBranch));
    } catch (error) {
      next(error);
    }
  }

  public static async updateBranch(req: Request, res: Response, next: NextFunction) {
    try {
      const payload = normalizeBranchPayloadSchedule(req.body);
      const updated = await Branch.findOneAndUpdate(
        { _id: req.params.id, isDeleted: false },
        payload,
        { new: true, runValidators: true }
      );
      if (!updated) throw new ApiError(404, 'Branch not found');
      res.status(200).json(new ApiResponse(200, 'Branch updated successfully', updated));
    } catch (error) {
      next(error);
    }
  }

  public static async deleteBranch(req: Request, res: Response, next: NextFunction) {
    try {
      const deleted = await Branch.findOneAndUpdate(
        { _id: req.params.id },
        { isDeleted: true, deletedAt: new Date() },
        { new: true }
      );
      if (!deleted) throw new ApiError(404, 'Branch not found');
      res.status(200).json(new ApiResponse(200, 'Branch deleted successfully', null));
    } catch (error) {
      next(error);
    }
  }
}
