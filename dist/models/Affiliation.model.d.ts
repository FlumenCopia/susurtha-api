import mongoose, { Document } from 'mongoose';
export interface IAffiliation extends Document {
    title: string;
    name?: string;
    category?: string;
    type?: string;
    logoUrl?: string;
    issuingBody?: string;
    validityYear?: string;
    certificateUrl?: string;
    websiteUrl?: string;
    description?: string;
    sortOrder: number;
    status: 'published' | 'draft' | 'archived' | 'ACTIVE' | 'INACTIVE';
    isDeleted: boolean;
    createdBy?: mongoose.Types.ObjectId;
    updatedBy?: mongoose.Types.ObjectId;
}
declare const _default: mongoose.Model<any, {}, {}, {}, any, any>;
export default _default;
