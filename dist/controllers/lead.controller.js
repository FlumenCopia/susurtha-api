"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeadController = void 0;
const Lead_model_1 = require("../models/Lead.model");
const ApiResponse_1 = require("../utils/ApiResponse");
class LeadController {
    static async getAllLeads(req, res) {
        const { branchId, status, leadType, q, page: reqPage, limit: reqLimit } = req.query;
        const query = { isDeleted: false };
        if (branchId && branchId !== 'ALL')
            query.branchId = branchId;
        if (status && status !== 'ALL')
            query.status = status;
        if (leadType && leadType !== 'ALL') {
            if (leadType === 'PACKAGE_BOOKING') {
                query.$or = [
                    { leadType: 'PACKAGE_BOOKING' },
                    { packageId: { $ne: null } },
                    { subject: { $regex: 'package', $options: 'i' } },
                    { message: { $regex: 'package', $options: 'i' } },
                ];
            }
            else if (leadType === 'SINGLE_TREATMENT') {
                query.$or = [
                    { leadType: 'SINGLE_TREATMENT' },
                    { treatmentId: { $ne: null } },
                    { subject: { $regex: 'treatment|therapy', $options: 'i' } },
                    { message: { $regex: 'treatment|therapy', $options: 'i' } },
                ];
            }
            else if (leadType === 'FEEDBACK_RATING') {
                query.$or = [
                    { leadType: 'FEEDBACK_RATING' },
                    { rating: { $ne: null } },
                    { subject: { $regex: 'rating|feedback', $options: 'i' } },
                ];
            }
            else if (leadType === 'INTERNATIONAL_PATIENT') {
                query.$or = [
                    { leadType: 'INTERNATIONAL_PATIENT' },
                    { subject: { $regex: 'international', $options: 'i' } },
                    { message: { $regex: 'international patient|country of residence|\\[form: international', $options: 'i' } },
                ];
            }
            else if (leadType === 'GENERAL_INQUIRY') {
                query.packageId = null;
                query.treatmentId = null;
                query.subject = { $not: { $regex: 'package|treatment|therapy|international', $options: 'i' } };
                query.message = { $not: { $regex: 'international patient|country of residence|\\[form: international', $options: 'i' } };
            }
        }
        if (q) {
            const searchRegex = { $regex: q, $options: 'i' };
            query.$and = [
                {
                    $or: [
                        { name: searchRegex },
                        { phone: searchRegex },
                        { email: searchRegex },
                        { subject: searchRegex },
                        { message: searchRegex },
                    ],
                },
            ];
        }
        const limit = reqLimit ? parseInt(reqLimit, 10) : 50;
        const page = reqPage ? parseInt(reqPage, 10) : 1;
        const skip = (page - 1) * limit;
        const [leads, total] = await Promise.all([
            Lead_model_1.Lead.find(query)
                .populate('branchId', 'name code')
                .populate('packageId', 'title durationDays price coverImage')
                .populate('treatmentId', 'title name price duration')
                .populate('doctorId', 'name designation specialization photo')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Lead_model_1.Lead.countDocuments(query),
        ]);
        return res.status(200).json({
            statusCode: 200,
            success: true,
            message: 'Patient leads fetched successfully',
            data: leads,
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
        });
    }
    static async createLead(req, res) {
        const lead = await Lead_model_1.Lead.create(req.body);
        return res.status(201).json(ApiResponse_1.ApiResponse.success(lead, 'Lead created successfully'));
    }
    static async updateLead(req, res) {
        const updated = await Lead_model_1.Lead.findOneAndUpdate({ _id: req.params.id, isDeleted: false }, req.body, { new: true, runValidators: true });
        return res.status(200).json(ApiResponse_1.ApiResponse.success(updated, 'Lead updated successfully'));
    }
    static async deleteLead(req, res) {
        const deleted = await Lead_model_1.Lead.findOneAndUpdate({ _id: req.params.id }, { isDeleted: true }, { new: true });
        return res.status(200).json(ApiResponse_1.ApiResponse.success(null, 'Lead deleted successfully'));
    }
}
exports.LeadController = LeadController;
