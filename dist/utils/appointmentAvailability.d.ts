import mongoose from 'mongoose';
export declare function normalizeSlotLabel(slot?: string | null): string;
export declare function resolveBranchDoc(branchRef?: any): Promise<(mongoose.Document<unknown, {}, import("../models/Branch.model").IBranch, {}, {}> & import("../models/Branch.model").IBranch & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}) | null>;
export declare function resolveDoctorDoc(doctorRef?: any): Promise<(mongoose.Document<unknown, {}, import("../models/Doctor.model").IDoctor, {}, {}> & import("../models/Doctor.model").IDoctor & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}) | null>;
export declare function hydrateDoctorDynamicSchedules(doctorObj: any, allBranches: any[]): any;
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
export declare function checkDoctorBranchDateAvailability({ branchRef, doctorRef, date, excludeAppointmentId, includePatientDetails, }: {
    branchRef?: any;
    doctorRef?: any;
    date?: string;
    excludeAppointmentId?: string;
    includePatientDetails?: boolean;
}): Promise<{
    found: boolean;
    date: string;
    isAvailable: boolean;
    reason: string;
    branch: {
        _id: mongoose.Types.ObjectId;
        name: string;
        code: string;
        opdTimings: string;
        scheduleConfig: import("./scheduleResolver").BranchScheduleConfig;
    } | null;
    doctor: {
        _id: mongoose.Types.ObjectId;
        name: string;
        slug: string;
        status: "ACTIVE" | "INACTIVE" | "ON_LEAVE";
        designation?: undefined;
    } | null;
    scheduleSummary: string;
    timings: string;
    slots: SlotStatusItem[];
    nextAvailableDates: {
        date: string;
        dayName: string;
        timings: string;
        label: string;
    }[];
    dayBookingsCount: number;
    dayAppointments: any[];
    branchDayTotal: number;
    dayName?: undefined;
    inheritedFromBranch?: undefined;
} | {
    found: boolean;
    date: string;
    dayName: string;
    isAvailable: boolean;
    reason: string;
    scheduleSummary: string;
    timings: string;
    inheritedFromBranch: boolean;
    branch: {
        _id: mongoose.Types.ObjectId;
        name: string;
        code: string;
        opdTimings: string;
        scheduleConfig: import("./scheduleResolver").BranchScheduleConfig;
    };
    doctor: {
        _id: mongoose.Types.ObjectId;
        name: string;
        slug: string;
        designation: string;
        status: "ACTIVE" | "INACTIVE" | "ON_LEAVE";
    };
    slots: SlotStatusItem[];
    nextAvailableDates: {
        date: string;
        dayName: string;
        timings: string;
        label: string;
    }[];
    dayBookingsCount: number;
    dayAppointments: {
        _id: string;
        appointmentNumber: string;
        patientName: string;
        patientPhone: string;
        preferredTimeSlot: string;
        status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
        consultationType: "OPD_INPERSON" | "ONLINE_VIDEO" | "HOME_VISIT";
    }[];
    branchDayTotal: number;
}>;
