import { Schema, Document } from 'mongoose';
export interface IBranchScheduleConfig {
    openDays: string[];
    startTime: string;
    endTime: string;
    breakStart?: string;
    breakEnd?: string;
    slotDurationMinutes: number;
    blockedDates?: string[];
}
export interface IBranch extends Document {
    name: string;
    code: string;
    type: 'INPATIENT_HOSPITAL' | 'CITY_CLINIC' | 'DIAGNOSTIC_CENTER';
    tagline?: string;
    mapsUrl?: string;
    address: {
        street: string;
        city: string;
        state: string;
        pincode: string;
        coordinates?: {
            lat: number;
            lng: number;
        };
    };
    contact: {
        phone: string[];
        email: string;
        emergencyPhone?: string;
    };
    opdTimings: string;
    scheduleConfig?: IBranchScheduleConfig;
    bedCapacity?: number;
    features: string[];
    coverImage?: string;
    galleryImages: string[];
    isMainBranch: boolean;
    status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE';
    isDeleted: boolean;
    deletedAt?: Date;
    createdBy?: Schema.Types.ObjectId;
    updatedBy?: Schema.Types.ObjectId;
}
export declare const Branch: import("mongoose").Model<IBranch, {}, {}, {}, Document<unknown, {}, IBranch, {}, {}> & IBranch & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}, any>;
