"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const public_controller_1 = require("../../controllers/public/public.controller");
const condition_controller_1 = require("../../controllers/condition.controller");
const treatment_controller_1 = require("../../controllers/treatment.controller");
const newsEvent_controller_1 = require("../../controllers/newsEvent.controller");
const video_controller_1 = require("../../controllers/video.controller");
const gallery_controller_1 = require("../../controllers/gallery.controller");
const affiliation_controller_1 = require("../../controllers/affiliation.controller");
const asyncHandler_1 = require("../../utils/asyncHandler");
const validate_middleware_1 = require("../../middlewares/validate.middleware");
const schemas_1 = require("../../validators/schemas");
const router = (0, express_1.Router)();
const publicWriteLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many submissions from this IP. Please try again shortly.' },
});
const publicSearchLimiter = (0, express_rate_limit_1.default)({
    windowMs: 60 * 1000,
    max: 90,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many search requests. Please wait a moment.' },
});
// Base Route: /api/v1/public
router.get('/search', publicSearchLimiter, (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.search));
router.get('/home', (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.getHome));
router.get('/settings', (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.getSettings));
router.get('/branches', (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.getBranches));
router.get('/doctors', (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.getDoctors));
router.get('/doctors/:slug', (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.getDoctorBySlug));
router.get('/departments', (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.getDepartments));
router.get('/packages', (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.getPackages));
router.get('/packages/:slug', (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.getPackageBySlug));
router.get('/care-packages', (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.getPackages));
router.get('/care-packages/:slug', (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.getPackageBySlug));
router.get('/blogs', (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.getBlogs));
router.get('/blogs/:slug', (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.getBlogBySlug));
router.get('/facilities', (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.getFacilities));
router.get('/testimonials', (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.getTestimonials));
router.get('/faqs', (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.getFaqs));
router.get('/appointments/availability', publicSearchLimiter, (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.getAppointmentAvailability));
// Public Website Parity Endpoints
router.get('/conditions', (0, asyncHandler_1.asyncHandler)(condition_controller_1.getConditions));
router.get('/conditions/:slug', (0, asyncHandler_1.asyncHandler)(condition_controller_1.getConditionBySlug));
router.get('/treatments', (0, asyncHandler_1.asyncHandler)(treatment_controller_1.getTreatments));
router.get('/treatment-categories', (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.getTreatmentCategories));
router.get('/treatments/:slug', (0, asyncHandler_1.asyncHandler)(treatment_controller_1.getTreatmentBySlug));
router.get('/ecosystem', (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.getEcosystemPillars));
router.get('/ecosystem/:slug', (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.getEcosystemPillarBySlug));
router.get('/media', (0, asyncHandler_1.asyncHandler)(newsEvent_controller_1.getNewsEvents));
router.get('/videos', (0, asyncHandler_1.asyncHandler)(video_controller_1.getVideos));
router.get('/gallery', (0, asyncHandler_1.asyncHandler)(gallery_controller_1.getGalleryAlbums));
router.get('/affiliations', (0, asyncHandler_1.asyncHandler)(affiliation_controller_1.getAffiliations));
// Form Post Endpoints with Zod Middleware & Rate Limiting
router.post('/appointment', publicWriteLimiter, (0, validate_middleware_1.validateBody)(schemas_1.bookingSchema), (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.bookAppointment));
router.post('/contact', publicWriteLimiter, (0, validate_middleware_1.validateBody)(schemas_1.leadSchema), (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.submitLead));
router.post('/feedback', publicWriteLimiter, (0, validate_middleware_1.validateBody)(schemas_1.feedbackSchema), (0, asyncHandler_1.asyncHandler)(public_controller_1.PublicController.submitFeedback));
exports.default = router;
