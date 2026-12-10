"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Doctor = void 0;
const mongoose_1 = require("mongoose");
const DoctorSchema = new mongoose_1.Schema({
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    designation: { type: String, required: true },
    qualifications: { type: String, required: true },
    registrationNumber: { type: String },
    experienceYears: { type: Number, default: 0 },
    experienceText: { type: String },
    departmentId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Department', required: true },
    assignedBranchIds: [{ type: mongoose_1.Schema.Types.ObjectId, ref: 'Branch', required: true }],
    branchNames: [{ type: String }],
    consultationType: { type: String, default: 'In-Person & Teleconsultation' },
    consultationModes: [{ type: String, default: 'in-person' }],
    patientsCount: { type: String, default: '10,000+' },
    credentials: [{ type: String }],
    bio: { type: String, required: true },
    photo: { type: String },
    photoUrl: { type: String },
    rating: { type: Number, default: 4.9 },
    reviewCount: { type: Number, default: 124 },
    quote: { type: String },
    consultationFee: { type: Number, default: 0 },
    availability: [
        {
            branchId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Branch' },
            branchCode: { type: String, uppercase: true, trim: true },
            branchName: { type: String, trim: true },
            days: [{ type: String }],
            monthlyRules: [
                {
                    _id: false,
                    nth: { type: Number },
                    day: { type: String },
                },
            ],
            useBranchTimings: { type: Boolean, default: true },
            startTime: { type: String },
            endTime: { type: String },
            breakStart: { type: String },
            breakEnd: { type: String },
            slotDurationMinutes: { type: Number, default: 30 },
            timings: { type: String },
            scheduleSummary: { type: String },
            timeSlots: [{ type: String }],
            blockedDates: [{ type: String }],
            maxPatientsPerSlot: { type: Number, default: 1 },
        },
    ],
    specialties: [{ type: String }],
    languagesSpoken: [{ type: String }],
    sortOrder: { type: Number, default: 0 },
    isDirector: { type: Boolean, default: false },
    isFounder: { type: Boolean, default: false },
    isPopular: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    status: { type: String, enum: ['ACTIVE', 'ON_LEAVE', 'INACTIVE'], default: 'ACTIVE' },
    isDeleted: { type: Boolean, default: false },
}, { timestamps: true });
DoctorSchema.index({ assignedBranchIds: 1 });
DoctorSchema.index({ departmentId: 1 });
exports.Doctor = (0, mongoose_1.model)('Doctor', DoctorSchema);
