"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Lead = void 0;
const mongoose_1 = require("mongoose");
const LeadSchema = new mongoose_1.Schema({
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true },
    subject: { type: String },
    message: { type: String },
    leadType: {
        type: String,
        enum: ['PACKAGE_BOOKING', 'SINGLE_TREATMENT', 'GENERAL_INQUIRY', 'FEEDBACK_RATING', 'INTERNATIONAL_PATIENT'],
        default: 'GENERAL_INQUIRY',
    },
    packageId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'CarePackage' },
    treatmentId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Treatment' },
    doctorId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Doctor' },
    branchId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Branch' },
    rating: { type: Number, min: 1, max: 5 },
    preferredDate: { type: Date },
    preferredTimeSlot: { type: String },
    symptomsNote: { type: String },
    source: {
        type: String,
        enum: ['WEBSITE_CONTACT', 'HERO_CALLBACK', 'FOOTER_NEWSLETTER', 'WHATSAPP', 'BOOKING_WIZARD', 'FEEDBACK_FORM'],
        default: 'WEBSITE_CONTACT',
    },
    status: {
        type: String,
        enum: ['NEW', 'CONTACTED', 'SCHEDULED', 'CLOSED'],
        default: 'NEW',
    },
    notes: { type: String },
    isDeleted: { type: Boolean, default: false },
}, { timestamps: true });
LeadSchema.index({ leadType: 1, status: 1 });
LeadSchema.index({ branchId: 1 });
exports.Lead = (0, mongoose_1.model)('Lead', LeadSchema);
