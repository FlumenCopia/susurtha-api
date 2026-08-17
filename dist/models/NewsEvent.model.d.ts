import mongoose, { Document } from 'mongoose';
export interface INewsEvent extends Document {
    title: string;
    slug: string;
    type: string;
    publisherName: string;
    publishedDate: Date;
    summary: string;
    content: string;
    coverImage?: string;
    externalLink?: string;
    articleUrl?: string;
    attachmentUrl?: string;
    publicationType?: string;
    isFeatured: boolean;
    status: 'draft' | 'published' | 'archived' | 'ACTIVE' | 'INACTIVE';
    isDeleted: boolean;
    seo?: {
        metaTitle?: string;
        metaDescription?: string;
    };
    createdBy?: mongoose.Types.ObjectId;
    updatedBy?: mongoose.Types.ObjectId;
}
declare const _default: mongoose.Model<any, {}, {}, {}, any, any>;
export default _default;
