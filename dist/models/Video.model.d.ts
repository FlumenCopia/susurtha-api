import mongoose, { Document } from 'mongoose';
export interface IVideo extends Document {
    title: string;
    slug: string;
    category: string;
    youtubeUrl?: string;
    videoUrl?: string;
    videoHost?: string;
    thumbnailUrl?: string;
    duration?: string;
    level?: string;
    rating?: string;
    description: string;
    doctorId?: mongoose.Types.ObjectId;
    treatmentId?: mongoose.Types.ObjectId;
    isFeatured: boolean;
    sortOrder: number;
    status: 'published' | 'draft' | 'archived' | 'ACTIVE' | 'INACTIVE';
    isDeleted: boolean;
    createdBy?: mongoose.Types.ObjectId;
    updatedBy?: mongoose.Types.ObjectId;
}
declare const _default: mongoose.Model<any, {}, {}, {}, any, any>;
export default _default;
