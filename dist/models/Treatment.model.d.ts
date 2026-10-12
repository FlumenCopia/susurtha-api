import mongoose, { Document } from 'mongoose';
export interface ITreatmentBenefit {
    title: string;
    text?: string;
    description?: string;
    image?: string;
    icon?: string;
}
export interface ITreatmentProcedureStep {
    step?: string;
    phase?: string;
    title?: string;
    detail?: string;
    text?: string;
    icon?: string;
}
export interface ITreatmentIndication {
    title: string;
    subtitle?: string;
    icon?: string;
}
export interface ITreatment extends Document {
    title: string;
    slug: string;
    category: string;
    malayalam?: string;
    badge?: string;
    iconType?: string;
    shortDescription: string;
    fullDescription: string;
    coverImage?: string;
    galleryImages?: string[];
    durationMinutes?: string | number;
    recommendedDays?: string | number;
    indications?: Array<string | ITreatmentIndication>;
    benefits?: Array<string | ITreatmentBenefit>;
    contraindications?: string[];
    procedureSteps?: ITreatmentProcedureStep[];
    preparation?: string[];
    aftercare?: string[];
    safety?: string[];
    expectations?: string[];
    inclusions?: string[];
    faqs?: Array<{
        q?: string;
        a?: string;
        question?: string;
        answer?: string;
    }>;
    doctorIds?: mongoose.Types.ObjectId[];
    assignedBranchIds?: mongoose.Types.ObjectId[];
    isFeatured: boolean;
    status: 'draft' | 'published' | 'archived';
    isDeleted: boolean;
    seo?: {
        metaTitle?: string;
        metaDescription?: string;
        metaKeywords?: string;
        ogImage?: string;
        canonicalUrl?: string;
    };
    createdBy?: mongoose.Types.ObjectId;
    updatedBy?: mongoose.Types.ObjectId;
}
declare const _default: mongoose.Model<any, {}, {}, {}, any, any>;
export default _default;
