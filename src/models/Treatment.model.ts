import mongoose, { Schema, Document } from 'mongoose';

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
  category: string; // e.g. Panchakarma, Kizhi, Dhara, Vasthi, Wellness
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
  faqs?: Array<{ q?: string; a?: string; question?: string; answer?: string }>;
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

const TreatmentSchema = new Schema<ITreatment>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    category: { type: String, default: '', trim: true },
    malayalam: { type: String, default: '' },
    badge: { type: String, default: 'Specialized Therapy' },
    iconType: { type: String, default: 'lotus' },
    shortDescription: { type: String, required: true },
    fullDescription: { type: String, required: true },
    coverImage: { type: String, default: '' },
    galleryImages: [{ type: String }],
    durationMinutes: { type: Schema.Types.Mixed, default: '' },
    recommendedDays: { type: Schema.Types.Mixed, default: '' },
    indications: { type: Schema.Types.Mixed, default: [] },
    benefits: { type: Schema.Types.Mixed, default: [] },
    contraindications: [{ type: String }],
    procedureSteps: { type: Schema.Types.Mixed, default: [] },
    preparation: [{ type: String }],
    aftercare: [{ type: String }],
    safety: [{ type: String }],
    expectations: [{ type: String }],
    inclusions: [{ type: String }],
    faqs: { type: Schema.Types.Mixed, default: [] },
    doctorIds: [{ type: Schema.Types.ObjectId, ref: 'Doctor' }],
    assignedBranchIds: [{ type: Schema.Types.ObjectId, ref: 'Branch' }],
    isFeatured: { type: Boolean, default: false },
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'published' },
    isDeleted: { type: Boolean, default: false },
    seo: {
      metaTitle: { type: String, default: '' },
      metaDescription: { type: String, default: '' },
      metaKeywords: { type: String, default: '' },
      ogImage: { type: String, default: '' },
      canonicalUrl: { type: String, default: '' },
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.models.Treatment || mongoose.model<ITreatment>('Treatment', TreatmentSchema);

