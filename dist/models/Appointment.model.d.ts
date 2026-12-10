import { Schema, Document } from 'mongoose';
export interface IAppointment extends Document {
    appointmentNumber: string;
    patientName: string;
    patientPhone: string;
    patientEmail?: string;
    patientAge?: number;
    patientGender?: 'MALE' | 'FEMALE' | 'OTHER';
    branchId: Schema.Types.ObjectId;
    branchCode?: string;
    departmentId?: Schema.Types.ObjectId;
    doctorId?: Schema.Types.ObjectId;
    doctorName?: string;
    consultationType: 'OPD_INPERSON' | 'ONLINE_VIDEO' | 'HOME_VISIT';
    preferredDate: Date;
    preferredDateKey?: string;
    preferredTimeSlot: string;
    symptomsNote?: string;
    status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
    adminNotes?: string;
    isDeleted: boolean;
}
export declare const Appointment: import("mongoose").Model<IAppointment, {}, {}, {}, Document<unknown, {}, IAppointment, {}, {}> & IAppointment & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}, any>;
