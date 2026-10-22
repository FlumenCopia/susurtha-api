import { Schema, Document } from 'mongoose';
export interface ILead extends Document {
    name: string;
    phone: string;
    email?: string;
    subject?: string;
    message?: string;
    leadType: 'PACKAGE_BOOKING' | 'SINGLE_TREATMENT' | 'GENERAL_INQUIRY' | 'FEEDBACK_RATING' | 'INTERNATIONAL_PATIENT';
    packageId?: Schema.Types.ObjectId;
    treatmentId?: Schema.Types.ObjectId;
    doctorId?: Schema.Types.ObjectId;
    branchId?: Schema.Types.ObjectId;
    rating?: number;
    preferredDate?: Date;
    preferredTimeSlot?: string;
    symptomsNote?: string;
    source: 'WEBSITE_CONTACT' | 'HERO_CALLBACK' | 'FOOTER_NEWSLETTER' | 'WHATSAPP' | 'BOOKING_WIZARD' | 'FEEDBACK_FORM';
    status: 'NEW' | 'CONTACTED' | 'SCHEDULED' | 'CLOSED';
    notes?: string;
    isDeleted: boolean;
}
export declare const Lead: import("mongoose").Model<ILead, {}, {}, {}, Document<unknown, {}, ILead, {}, {}> & ILead & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}, any>;
