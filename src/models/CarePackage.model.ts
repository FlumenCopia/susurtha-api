import { Schema, model, Document } from 'mongoose';

export interface ICarePackageDurationOption {
  days: number;
  price?: number;
  label?: string;
}

export interface ICarePackageScheduleItem {
  time?: string;
  activity: string;
}

export interface ICarePackage extends Document {
  title: string;
  slug: string;
  subtitle?: string;
  durationDays: number;
  durationOptions?: ICarePackageDurationOption[];
  assignedBranchIds: Schema.Types.ObjectId[];
  overview: string;
  icon?: string;
  meta?: string;
  badge?: string;
  highlights?: string[];
  inclusions: string[];
  exclusions: string[];
  targetAilments: string[];
  dailySchedule?: ICarePackageScheduleItem[];
  accommodationTypes?: string[];
  image?: string;
  galleryImages?: string[];
  price?: number;
  isFeatured: boolean;
  sortOrder: number;
  status: 'ACTIVE' | 'INACTIVE';
  isDeleted: boolean;
}

const CarePackageSchema = new Schema<ICarePackage>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    subtitle: { type: String },
    durationDays: { type: Number, required: true, default: 7 },
    durationOptions: [
      {
        days: { type: Number, required: true },
        price: { type: Number },
        label: { type: String },
      },
    ],
    assignedBranchIds: [{ type: Schema.Types.ObjectId, ref: 'Branch' }],
    overview: { type: String, default: '' },
    icon: { type: String, default: 'lotus' },
    meta: { type: String, default: '' },
    badge: { type: String, default: 'Care Package' },
    highlights: [{ type: String }],
    inclusions: [{ type: String }],
    exclusions: [{ type: String }],
    targetAilments: [{ type: String }],
    dailySchedule: [
      {
        time: { type: String },
        activity: { type: String, required: true },
      },
    ],
    accommodationTypes: [{ type: String }],
    image: { type: String },
    galleryImages: [{ type: String }],
    price: { type: Number },
    isFeatured: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
    status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const CarePackage = model<ICarePackage>('CarePackage', CarePackageSchema);

