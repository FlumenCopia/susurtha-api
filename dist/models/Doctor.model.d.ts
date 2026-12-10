import { Schema, Document } from 'mongoose';
export interface IDoctorMonthlyRule {
    nth: number;
    day: string;
}
export interface IDoctorAvailabilityEntry {
    branchId?: Schema.Types.ObjectId;
    branchCode?: string;
    branchName?: string;
    days: string[];
    monthlyRules?: IDoctorMonthlyRule[];
    useBranchTimings?: boolean;
    startTime?: string;
    endTime?: string;
    breakStart?: string;
    breakEnd?: string;
    slotDurationMinutes?: number;
    timings?: string;
    scheduleSummary?: string;
    timeSlots: string[];
    blockedDates?: string[];
    maxPatientsPerSlot?: number;
}
export interface IDoctor extends Document {
    name: string;
    slug: string;
    designation: string;
    qualifications: string;
    registrationNumber?: string;
    experienceYears: number;
    experienceText?: string;
    departmentId: Schema.Types.ObjectId;
    assignedBranchIds: Schema.Types.ObjectId[];
    bio: string;
    photo?: string;
    photoUrl?: string;
    rating?: number;
    reviewCount?: number;
    consultationType?: string;
    consultationModes?: string[];
    patientsCount?: string;
    credentials?: string[];
    branchNames?: string[];
    quote?: string;
    consultationFee: number;
    availability: IDoctorAvailabilityEntry[];
    specialties: string[];
    languagesSpoken: string[];
    sortOrder: number;
    isDirector: boolean;
    isFounder?: boolean;
    isPopular?: boolean;
    isFeatured: boolean;
    status: 'ACTIVE' | 'ON_LEAVE' | 'INACTIVE';
    isDeleted: boolean;
}
export declare const Doctor: import("mongoose").Model<IDoctor, {}, {}, {}, Document<unknown, {}, IDoctor, {}, {}> & IDoctor & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}, any>;
