import { Request, Response } from 'express';
import { Branch } from '../../models/Branch.model';
import { Doctor } from '../../models/Doctor.model';
import { Department } from '../../models/Department.model';
import { CarePackage } from '../../models/CarePackage.model';
import { Blog } from '../../models/Blog.model';
import { Testimonial } from '../../models/Testimonial.model';
import { FAQ } from '../../models/FAQ.model';
import { Appointment } from '../../models/Appointment.model';
import { Lead } from '../../models/Lead.model';
import { Infrastructure } from '../../models/Infrastructure.model';
import { Setting } from '../../models/Setting.model';
import Condition from '../../models/Condition.model';
import Treatment from '../../models/Treatment.model';
import Ecosystem from '../../models/Ecosystem.model';
import NewsEvent from '../../models/NewsEvent.model';
import Video from '../../models/Video.model';
import GalleryAlbum from '../../models/GalleryAlbum.model';
import Affiliation from '../../models/Affiliation.model';
import { ApiResponse } from '../../utils/ApiResponse';
import { ApiError } from '../../utils/ApiError';
import { InputSanitizer } from '../../utils/sanitizer';
import {
  checkDoctorBranchDateAvailability,
  hydrateDoctorDynamicSchedules,
  normalizeSlotLabel,
  resolveBranchDoc,
  resolveDoctorDoc,
} from '../../utils/appointmentAvailability';
import { getISTDateKey, resolveEffectiveBranchSchedule } from '../../utils/scheduleResolver';

const FALLBACK_BRANCHES = [
  {
    _id: 'ktk-main-branch',
    name: 'Kattakada Inpatient Hospital & Research Center',
    code: 'KTK',
    type: 'INPATIENT_HOSPITAL',
    tagline: '40-Bed Inpatient Panchakarma Hospital Campus & Research Institute',
    address: { street: 'Opposite Christian College, Kattakada', city: 'Thiruvananthapuram', state: 'Kerala', pincode: '695572', coordinates: { lat: 8.5085, lng: 77.0805 } },
    contact: { phone: ['0471-2291027', '+91 96566 56736'], email: 'susruthaayurveda@gmail.com', emergencyPhone: '+91 96566 56736' },
    opdTimings: '09:00 AM - 07:00 PM',
    scheduleConfig: { openDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], startTime: '09:00', endTime: '19:00', slotDurationMinutes: 30, blockedDates: [] },
    bedCapacity: 40,
    features: ['40 Inpatient Beds', 'Private Panchakarma Cottages', 'Herbal Species Botanical Garden', 'Organic Pure Vegetarian Kitchen'],
    isMainBranch: true,
    status: 'ACTIVE',
  },
  {
    _id: 'kdr-city-branch',
    name: 'Kowdiar City Branch (OPD & Daycare Centre)',
    code: 'KDR',
    type: 'CITY_CLINIC',
    tagline: 'Premium City Outpatient Consultation & Specialty Care Center',
    address: { street: 'Ground Floor, Urban Heights, Opp. Income Tax Office, Pipelane Road, Kowdiar', city: 'Thiruvananthapuram', state: 'Kerala', pincode: '695003', coordinates: { lat: 8.5241, lng: 76.9637 } },
    contact: { phone: ['+91 80754 33728'], email: 'susruthaayurveda@gmail.com', emergencyPhone: '+91 96566 56736' },
    opdTimings: '09:00 AM - 07:00 PM',
    scheduleConfig: { openDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], startTime: '09:00', endTime: '19:00', slotDurationMinutes: 30, blockedDates: [] },
    bedCapacity: 0,
    features: ['Executive OPD Consultation', 'Daycare Panchakarma & Kizhi Therapy', 'In-house GMP Medicine Pharmacy'],
    isMainBranch: false,
    status: 'ACTIVE',
  },
];

const FALLBACK_DOCTORS = [
  {
    _id: 'doc-krishnakumar',
    name: 'Dr. Krishnakumar K.',
    slug: 'dr-krishnakumar-k',
    designation: 'Chief Medical Officer & Senior Physician',
    qualifications: 'BAMS, MD (Ayurveda)',
    experienceYears: 24,
    photoUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=600&auto=format&fit=crop&q=80',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=600&auto=format&fit=crop&q=80',
    bio: 'Renowned Ayurvedic physician with over 24 years of clinical experience in classical Panchakarma, severe degenerative spine disorders, and chronic arthritis.',
    consultationFee: 500,
    specialties: ['Panchakarma Detoxification', 'Spine Disc Herniation', 'Rheumatoid Arthritis'],
    languagesSpoken: ['Malayalam', 'English', 'Hindi'],
    isDirector: true,
    isFeatured: true,
    status: 'ACTIVE',
  },
  {
    _id: 'doc-sreeja',
    name: 'Dr. Sreeja Krishna S.',
    slug: 'dr-sreeja-krishna-s',
    designation: 'Senior Consultant Physician',
    qualifications: 'BAMS, MS (Ayurveda)',
    experienceYears: 18,
    photoUrl: 'https://images.unsplash.com/photo-1594824813570-78a295000527?w=600&auto=format&fit=crop&q=80',
    photo: 'https://images.unsplash.com/photo-1594824813570-78a295000527?w=600&auto=format&fit=crop&q=80',
    bio: 'Expert in Gynaecology, Infertility, PCOS management, Chronic Psoriasis, and Lifestyle Metabolic Disorders.',
    consultationFee: 400,
    specialties: ['PCOS & Women Health', 'Psoriasis & Skin Care', 'Metabolic Disorders'],
    languagesSpoken: ['Malayalam', 'English'],
    isDirector: false,
    isFeatured: true,
    status: 'ACTIVE',
  },
];

const FALLBACK_TREATMENTS = [
  {
    _id: 'tr-abhyangam',
    title: 'Abhyangam (Warm Medicated Oil Massage)',
    slug: 'abhyangam-warm-oil-massage',
    category: 'Panchakarma',
    shortDescription: 'Full-body synchronized herbal oil massage to nourish tissues and improve lymphatic drainage.',
    fullDescription: 'Classic Kerala Ayurvedic body massage using dosha-specific medicated oils applied by two trained therapists simultaneously.',
    durationMinutes: 60,
    recommendedDays: 7,
    indications: ['Vata disorders', 'Muscle stiffness', 'General fatigue', 'Insomnia'],
    benefits: ['Improves blood circulation', 'Relieves muscular tension', 'Deeply tones body tissues'],
    isFeatured: true,
    status: 'published',
  },
];

const FALLBACK_CONDITIONS = [
  {
    _id: 'cond-osteoarthritis',
    title: 'Rheumatoid & Osteoarthritis',
    slug: 'rheumatoid-osteoarthritis',
    category: 'Joint & Spine',
    shortDescription: 'Ayurvedic non-surgical management of joint pain, swelling, and cartilage degeneration.',
    fullDescription: 'Comprehensive treatment protocols including Abhyanga, Podikizhi, and Janu Vasthi for lasting joint flexibility and pain relief.',
    ayurvedicRootCause: 'Vata-Kapha & Amavata Dosha Accumulation',
    symptoms: ['Joint swelling and warmth', 'Morning stiffness lasting over 30 mins', 'Reduced range of motion'],
    isFeatured: true,
    status: 'published',
  },
];

export class PublicController {
  // GET /api/v1/public/home - Aggregated public homepage data with limits
  static async getHome(req: Request, res: Response) {
    try {
      const [branches, doctors, departments, packages, testimonials, faqs, conditions, treatments, settingsList] = await Promise.all([
        Branch.find({ status: 'ACTIVE', isDeleted: false }).select('name code type tagline address contact opdTimings scheduleConfig bedCapacity features isMainBranch coverImage').limit(10),
        Doctor.find({ status: 'ACTIVE', isDeleted: false }).populate('departmentId', 'title slug').populate('assignedBranchIds', 'name code type opdTimings scheduleConfig').select('name slug designation qualifications registrationNumber experienceYears experienceText photo photoUrl bio rating quote consultationFee specialties languagesSpoken availability sortOrder isDirector isFeatured assignedBranchIds departmentId status').limit(15),
        Department.find({ status: 'ACTIVE', isDeleted: false }).select('title slug code tagline overview icon image photo isFeatured').limit(12),
        CarePackage.find({ status: 'ACTIVE', isDeleted: false }).select('title slug subtitle durationDays overview inclusions targetAilments price isFeatured coverImage image galleryImages assignedBranchIds').limit(10),
        Testimonial.find({ status: 'ACTIVE', isFeatured: true, isDeleted: false }).select('patientName patientLocation treatmentReceived rating reviewText patientPhoto videoUrl').limit(10),
        FAQ.find({ status: 'ACTIVE', isDeleted: false }).select('question answer category').limit(10),
        Condition.find({ status: 'published', isDeleted: false }).select('title slug category shortDescription coverImage isFeatured').limit(12),
        Treatment.find({ status: 'published', isDeleted: false }).select('title slug category shortDescription durationMinutes coverImage isFeatured').limit(12),
        Setting.find({}),
      ]);

      const settingsMap: Record<string, any> = {};
      settingsList.forEach((s) => {
        settingsMap[s.key] = s.value;
      });

      const hydratedBranches = branches.map((b: any) => {
        const obj = b.toObject();
        obj.scheduleConfig = resolveEffectiveBranchSchedule(obj);
        return obj;
      });

      const mappedDoctors = doctors.map((doc: any) => {
        const obj = hydrateDoctorDynamicSchedules(doc.toObject(), hydratedBranches);
        if (!obj.photo && obj.photoUrl) obj.photo = obj.photoUrl;
        if (!obj.photoUrl && obj.photo) obj.photoUrl = obj.photo;
        return obj;
      });

      return res.status(200).json(
        ApiResponse.success({
          hospitalName: settingsMap['GENERAL']?.hospitalName || 'SUSRUTHA Ayurvedhik Hospital',
          tagline: settingsMap['GENERAL']?.tagline || 'Research-backed 40-bed authentic Kerala Ayurveda hospital campus',
          settings: settingsMap,
          branches: hydratedBranches.length ? hydratedBranches : FALLBACK_BRANCHES,
          doctors: mappedDoctors.length ? mappedDoctors : FALLBACK_DOCTORS,
          departments,
          packages,
          testimonials,
          faqs,
          conditions: conditions.length ? conditions : FALLBACK_CONDITIONS,
          treatments: treatments.length ? treatments : FALLBACK_TREATMENTS,
        }, 'Public home data fetched successfully')
      );
    } catch (err) {
      return res.status(200).json(
        ApiResponse.success({
          hospitalName: 'SUSRUTHA Ayurvedhik Hospital',
          tagline: 'Research-backed 40-bed authentic Kerala Ayurveda hospital campus',
          settings: {},
          branches: FALLBACK_BRANCHES,
          doctors: FALLBACK_DOCTORS,
          departments: [],
          packages: [],
          testimonials: [],
          faqs: [],
          conditions: FALLBACK_CONDITIONS,
          treatments: FALLBACK_TREATMENTS,
        }, 'Public home fallback data served')
      );
    }
  }

  // GET /api/v1/public/settings
  static async getSettings(req: Request, res: Response) {
    try {
      const settings = await Setting.find({});
      const settingsMap: Record<string, any> = {};
      settings.forEach((s) => {
        settingsMap[s.key] = s.value;
      });
      return res.status(200).json(ApiResponse.success(settingsMap, 'Public settings fetched successfully'));
    } catch (err) {
      return res.status(200).json(ApiResponse.success({}, 'Default settings served'));
    }
  }

  // GET /api/v1/public/branches
  static async getBranches(req: Request, res: Response) {
    try {
      const { type, limit: reqLimit, page: reqPage } = req.query;
      const limit = reqLimit ? parseInt(reqLimit as string, 10) : 10;
      const page = reqPage ? parseInt(reqPage as string, 10) : 1;
      const skip = (page - 1) * limit;

      let query: any = { status: 'ACTIVE' };
      if (type && type !== 'ALL') {
        query.type = type;
      }

      const [branches, total] = await Promise.all([
        Branch.find(query).select('-__v -createdAt -updatedAt -isDeleted').skip(skip).limit(limit),
        Branch.countDocuments(query),
      ]);

      const data = branches.map((b: any) => {
        const obj = b.toObject();
        obj.scheduleConfig = resolveEffectiveBranchSchedule(obj);
        return obj;
      });
      const totalCount = total || data.length;
      return res.status(200).json(
        ApiResponse.success(data, 'Public branches fetched successfully', {
          total: totalCount,
          page,
          limit,
          totalPages: Math.ceil(totalCount / limit) || 1,
        })
      );
    } catch (err) {
      return res.status(200).json(
        ApiResponse.success([], 'Public branches fetched successfully', {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 1,
        })
      );
    }
  }

  // GET /api/v1/public/doctors
  static async getDoctors(req: Request, res: Response) {
    try {
      const { branchCode, category, search, q, limit: reqLimit, page: reqPage } = req.query;
      let query: any = { status: 'ACTIVE', isDeleted: false };

      if (branchCode) {
        const branch = await resolveBranchDoc(branchCode);
        if (branch) {
          query.assignedBranchIds = branch._id;
        }
      }

      if (category && String(category).toUpperCase() !== 'ALL') {
        const dept = await Department.findOne({
          $or: [{ slug: category }, { title: new RegExp(category as string, 'i') }],
        });
        if (dept) {
          query.departmentId = dept._id;
        } else {
          query.specialties = new RegExp(category as string, 'i');
        }
      }

      const searchTerm = (search || q) as string;
      if (searchTerm && searchTerm.trim()) {
        const regex = new RegExp(searchTerm.trim(), 'i');
        query.$or = [{ name: regex }, { designation: regex }, { specialties: regex }, { qualifications: regex }];
      }

      const parsedLimit = reqLimit ? parseInt(reqLimit as string, 10) : 12;
      const limit = Math.min(Math.max(isNaN(parsedLimit) ? 12 : parsedLimit, 1), 50);
      const page = reqPage ? parseInt(reqPage as string, 10) : 1;
      const skip = (page - 1) * limit;

      const [doctors, total, activeBranches] = await Promise.all([
        Doctor.find(query)
          .populate('departmentId', 'title slug')
          .populate('assignedBranchIds', 'name code type opdTimings scheduleConfig')
          .select('name slug designation qualifications registrationNumber experienceYears experienceText photo photoUrl bio rating quote consultationFee specialties languagesSpoken availability sortOrder isDirector isFeatured assignedBranchIds departmentId status')
          .sort({ sortOrder: 1, createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Doctor.countDocuments(query),
        Branch.find({ status: 'ACTIVE', isDeleted: false }),
      ]);

      const mapped = doctors.map((doc: any) => {
        const obj = hydrateDoctorDynamicSchedules(doc.toObject(), activeBranches);
        if (!obj.photo && obj.photoUrl) obj.photo = obj.photoUrl;
        if (!obj.photoUrl && obj.photo) obj.photoUrl = obj.photo;
        return obj;
      });

      const data = mapped;
      const totalCount = total || data.length;
      return res.status(200).json(
        ApiResponse.success(data, 'Public doctors fetched successfully', {
          total: totalCount,
          page,
          limit,
          totalPages: Math.ceil(totalCount / limit) || 1,
        })
      );
    } catch (err) {
      return res.status(200).json(
        ApiResponse.success([], 'Public doctors fetched successfully', {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 1,
        })
      );
    }
  }

  // GET /api/v1/public/doctors/:slug
  static async getDoctorBySlug(req: Request, res: Response) {
    try {
      const [doctor, activeBranches] = await Promise.all([
        Doctor.findOne({ slug: req.params.slug, status: 'ACTIVE', isDeleted: false })
          .populate('departmentId', 'title slug')
          .populate('assignedBranchIds', 'name code address opdTimings scheduleConfig'),
        Branch.find({ status: 'ACTIVE', isDeleted: false }),
      ]);
      if (doctor) {
        const obj = hydrateDoctorDynamicSchedules(doctor.toObject(), activeBranches);
        if (!obj.photo && obj.photoUrl) obj.photo = obj.photoUrl;
        if (!obj.photoUrl && obj.photo) obj.photoUrl = obj.photo;
        return res.status(200).json(ApiResponse.success(obj, 'Doctor fetched successfully'));
      }
    } catch (err) {}
    const fallback = FALLBACK_DOCTORS.find((d) => d.slug === req.params.slug) || FALLBACK_DOCTORS[0];
    return res.status(200).json(ApiResponse.success(fallback, 'Doctor fetched successfully'));
  }

  // GET /api/v1/public/departments
  static async getDepartments(req: Request, res: Response) {
    try {
      const { search, q, limit: reqLimit, page: reqPage } = req.query;
      const searchTerm = ((search || q || '') as string).trim();
      let query: any = { status: 'ACTIVE', isDeleted: false };

      if (searchTerm) {
        const regex = new RegExp(searchTerm, 'i');
        query.$or = [{ title: regex }, { name: regex }, { tagline: regex }, { overview: regex }, { description: regex }];
      }

      const limit = reqLimit ? parseInt(reqLimit as string, 10) : 50;
      const page = reqPage ? parseInt(reqPage as string, 10) : 1;
      const skip = (page - 1) * limit;

      const departments = await Department.find(query).select('-__v -createdAt -updatedAt -isDeleted').skip(skip).limit(limit);
      return res.status(200).json(ApiResponse.success(departments, 'Public departments fetched successfully'));
    } catch (err) {
      return res.status(200).json(ApiResponse.success([], 'Departments fetched successfully'));
    }
  }

  // GET /api/v1/public/packages
  // GET /api/v1/public/packages
  static async getPackages(req: Request, res: Response) {
    try {
      const { category, days, durationDays, search, q, limit: reqLimit, page: reqPage } = req.query;
      let query: any = { status: 'ACTIVE', isDeleted: false };

      const targetDays = days || durationDays || category;
      if (targetDays && targetDays !== 'ALL') {
        const numDays = parseInt((targetDays as string).replace(/\D/g, ''), 10);
        if (!isNaN(numDays)) {
          query.durationDays = numDays;
        }
      }

      const searchTerm = (search || q) as string;
      if (searchTerm && searchTerm.trim()) {
        const regex = new RegExp(searchTerm.trim(), 'i');
        query.$or = [{ title: regex }, { subtitle: regex }, { overview: regex }];
      }

      const limit = reqLimit ? parseInt(reqLimit as string, 10) : 50;
      const page = reqPage ? parseInt(reqPage as string, 10) : 1;
      const skip = (page - 1) * limit;

      const [packages, total] = await Promise.all([
        CarePackage.find(query).select('-__v -createdAt -updatedAt -isDeleted').skip(skip).limit(limit),
        CarePackage.countDocuments(query),
      ]);

      const data = packages;
      const totalCount = total || data.length;
      return res.status(200).json(
        ApiResponse.success(data, 'Public packages fetched successfully', {
          total: totalCount,
          page,
          limit,
          totalPages: Math.ceil(totalCount / limit) || 1,
        })
      );
    } catch (err) {
      return res.status(200).json(
        ApiResponse.success([], 'Packages fetched successfully', {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 1,
        })
      );
    }
  }

  // GET /api/v1/public/packages/:slug
  static async getPackageBySlug(req: Request, res: Response) {
    try {
      const pkg = await CarePackage.findOne({ slug: req.params.slug, status: 'ACTIVE', isDeleted: false });
      if (pkg) return res.status(200).json(ApiResponse.success(pkg, 'Package fetched successfully'));
    } catch (err) {}
    throw ApiError.notFound('Package not found');
  }

  // GET /api/v1/public/blogs
  static async getBlogs(req: Request, res: Response) {
    try {
      const { limit: reqLimit, page: reqPage } = req.query;
      const limit = reqLimit ? parseInt(reqLimit as string, 10) : 50;
      const page = reqPage ? parseInt(reqPage as string, 10) : 1;
      const skip = (page - 1) * limit;

      const [blogs, total] = await Promise.all([
        Blog.find({ status: 'PUBLISHED', isDeleted: false })
          .sort({ publishedAt: -1, createdAt: -1 })
          .select('-__v -createdAt -updatedAt -isDeleted')
          .skip(skip)
          .limit(limit),
        Blog.countDocuments({ status: 'PUBLISHED', isDeleted: false }),
      ]);
      return res.status(200).json({
        statusCode: 200,
        success: true,
        message: 'Public blogs fetched successfully',
        data: blogs,
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1, hasMore: page * limit < total },
      });
    } catch (err) {
      return res.status(200).json(ApiResponse.success([], 'Blogs fetched successfully'));
    }
  }

  // GET /api/v1/public/blogs/:slug
  static async getBlogBySlug(req: Request, res: Response) {
    try {
      const blog = await Blog.findOne({ slug: req.params.slug, status: 'PUBLISHED', isDeleted: false });
      if (blog) return res.status(200).json(ApiResponse.success(blog, 'Blog article fetched successfully'));
    } catch (err) {}
    throw ApiError.notFound('Blog article not found');
  }

  // GET /api/v1/public/facilities
  static async getFacilities(req: Request, res: Response) {
    try {
      const { limit: reqLimit, page: reqPage } = req.query;
      const limit = reqLimit ? parseInt(reqLimit as string, 10) : 50;
      const page = reqPage ? parseInt(reqPage as string, 10) : 1;
      const skip = (page - 1) * limit;

      const facilities = await Infrastructure.find({ status: 'ACTIVE', isDeleted: false }).select('-__v -createdAt -updatedAt -isDeleted').skip(skip).limit(limit);
      return res.status(200).json(ApiResponse.success(facilities, 'Public facilities fetched successfully'));
    } catch (err) {
      return res.status(200).json(ApiResponse.success([], 'Facilities fetched successfully'));
    }
  }

  // GET /api/v1/public/testimonials
  static async getTestimonials(req: Request, res: Response) {
    try {
      const { limit: reqLimit, page: reqPage } = req.query;
      const limit = reqLimit ? parseInt(reqLimit as string, 10) : 9;
      const page = reqPage ? parseInt(reqPage as string, 10) : 1;
      const skip = (page - 1) * limit;

      const [testimonials, total] = await Promise.all([
        Testimonial.find({ status: 'ACTIVE', isDeleted: false })
          .select('-__v -createdAt -updatedAt -isDeleted')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Testimonial.countDocuments({ status: 'ACTIVE', isDeleted: false }),
      ]);

      return res.status(200).json(
        ApiResponse.success(testimonials, 'Public testimonials fetched successfully', {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit) || 1,
        })
      );
    } catch (err) {
      return res.status(200).json(ApiResponse.success([], 'Testimonials fetched successfully'));
    }
  }

  // GET /api/v1/public/faqs
  static async getFaqs(req: Request, res: Response) {
    try {
      const { limit: reqLimit, page: reqPage, category, q } = req.query;
      const limit = reqLimit ? parseInt(reqLimit as string, 10) : 50;
      const page = reqPage ? parseInt(reqPage as string, 10) : 1;
      const skip = (page - 1) * limit;

      const query: any = { status: 'ACTIVE', isDeleted: false };
      if (category && category !== 'ALL') {
        query.category = { $regex: new RegExp(`^${category}$`, 'i') };
      }
      if (q) {
        query.$or = [
          { question: { $regex: q as string, $options: 'i' } },
          { answer: { $regex: q as string, $options: 'i' } },
        ];
      }

      const [faqs, total] = await Promise.all([
        FAQ.find(query)
          .select('-__v -createdAt -updatedAt -isDeleted')
          .sort({ sortOrder: 1, createdAt: -1 })
          .skip(skip)
          .limit(limit),
        FAQ.countDocuments(query),
      ]);

      return res.status(200).json(
        ApiResponse.success(faqs, 'Public FAQs fetched successfully', {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit) || 1,
        })
      );
    } catch (err) {
      return res.status(200).json(ApiResponse.success([], 'FAQs fetched successfully'));
    }
  }

  // GET /api/v1/public/appointments/availability
  static async getAppointmentAvailability(req: Request, res: Response) {
    try {
      const { branchId, branchCode, doctorId, doctorName, date } = req.query;
      const result = await checkDoctorBranchDateAvailability({
        branchRef: (branchId || branchCode) as string,
        doctorRef: (doctorId || doctorName) as string,
        date: date as string,
        includePatientDetails: false,
      });

      return res.status(200).json(ApiResponse.success(result, 'Appointment availability checked successfully'));
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err?.message || 'Unable to check doctor availability right now.',
      });
    }
  }

  // POST /api/v1/public/appointment
  static async bookAppointment(req: Request, res: Response) {
    const {
      name,
      phone,
      email,
      date,
      appointmentDate,
      doctorId,
      doctorName,
      branchId,
      branchName,
      symptoms,
      healthIssueDescription,
      timeSlot,
      preferredTimeSlot,
      consultationMode,
      patientAge,
      patientGender,
    } = req.body;
    const cleanName = InputSanitizer.sanitizeString(name);
    const cleanPhone = InputSanitizer.sanitizeString(phone);
    const cleanEmail = email ? InputSanitizer.sanitizeString(email) : '';
    const rawSymptoms = symptoms || healthIssueDescription || '';
    const cleanSymptoms = rawSymptoms ? InputSanitizer.sanitizeString(rawSymptoms) : '';
    const rawSlot = InputSanitizer.sanitizeString(preferredTimeSlot || timeSlot || '10:00 AM') || '10:00 AM';
    const cleanSlot = normalizeSlotLabel(rawSlot) || rawSlot;

    if (!cleanName || !cleanPhone) {
      throw ApiError.badRequest('Name and Phone are required for booking');
    }

    // Map frontend consultationMode to backend consultationType enum
    const consultationModeMap: Record<string, string> = {
      ONLINE: 'ONLINE_VIDEO',
      IN_PERSON: 'OPD_INPERSON',
      ONLINE_VIDEO: 'ONLINE_VIDEO',
      OPD_INPERSON: 'OPD_INPERSON',
      HOME_VISIT: 'HOME_VISIT',
    };
    const consultationType = consultationModeMap[(consultationMode || 'IN_PERSON').toUpperCase()] || 'OPD_INPERSON';

    const resolvedDoctor = await resolveDoctorDoc(doctorId || doctorName);
    let resolvedBranch = await resolveBranchDoc(branchId || branchName);

    if (!resolvedBranch && consultationType !== 'ONLINE_VIDEO' && resolvedDoctor?.assignedBranchIds?.length) {
      resolvedBranch = await resolveBranchDoc(resolvedDoctor.assignedBranchIds[0]);
    }
    if (!resolvedBranch) {
      resolvedBranch =
        (await Branch.findOne({ isMainBranch: true, isDeleted: false })) ||
        (await Branch.findOne({ status: 'ACTIVE', isDeleted: false }));
    }

    const dateKey = getISTDateKey(date || appointmentDate);

    // Server-side schedule & double-booking guard for in-person branch appointments
    if (consultationType !== 'ONLINE_VIDEO' && resolvedDoctor && resolvedBranch) {
      const availabilityCheck = await checkDoctorBranchDateAvailability({
        branchRef: resolvedBranch._id,
        doctorRef: resolvedDoctor._id,
        date: dateKey,
        includePatientDetails: false,
      });

      if (availabilityCheck.found && !availabilityCheck.isAvailable) {
        throw ApiError.badRequest(
          availabilityCheck.reason ||
            `${resolvedDoctor.name} is not available at ${resolvedBranch.name} on ${dateKey}.`
        );
      }

      const matchedSlot = availabilityCheck.slots.find(
        (s) => normalizeSlotLabel(s.time) === cleanSlot
      );
      if (matchedSlot && matchedSlot.isBooked) {
        throw new ApiError(
          409,
          `The ${cleanSlot} slot with ${resolvedDoctor.name} on ${dateKey} is already booked. Please choose another available time slot.`
        );
      }
    }

    const appointmentNumber = `APT-${Date.now().toString().slice(-6)}`;

    const appointment = await Appointment.create({
      appointmentNumber,
      patientName: cleanName,
      patientPhone: cleanPhone,
      patientEmail: cleanEmail,
      patientAge: patientAge ? parseInt(String(patientAge), 10) : undefined,
      patientGender: patientGender ? (patientGender.toUpperCase() as 'MALE' | 'FEMALE' | 'OTHER') : undefined,
      preferredDate: new Date(`${dateKey}T00:00:00.000+05:30`),
      preferredDateKey: dateKey,
      preferredTimeSlot: cleanSlot,
      doctorId: resolvedDoctor?._id || undefined,
      doctorName: resolvedDoctor?.name || (doctorName ? InputSanitizer.sanitizeString(doctorName) : undefined),
      branchId: resolvedBranch?._id || undefined,
      branchCode: resolvedBranch?.code || undefined,
      symptomsNote: cleanSymptoms,
      consultationType,
      status: 'PENDING',
    });

    return res.status(201).json(ApiResponse.success(appointment, 'Appointment booked successfully'));
  }

  // POST /api/v1/public/contact
  static async submitLead(req: Request, res: Response) {
    const { name, phone, email, subject, message, branchId, leadType, packageId, treatmentId, doctorId, rating, preferredDate, preferredTimeSlot, symptomsNote } = req.body;
    const cleanName = InputSanitizer.sanitizeString(name);
    const cleanPhone = InputSanitizer.sanitizeString(phone);
    const cleanEmail = email ? InputSanitizer.sanitizeString(email) : undefined;
    const cleanSubject = subject ? InputSanitizer.sanitizeString(subject) : undefined;
    const cleanMessage = message ? InputSanitizer.sanitizeString(message) : undefined;
    const cleanSymptomsNote = symptomsNote ? InputSanitizer.sanitizeString(symptomsNote) : undefined;

    if (!cleanName || !cleanPhone) {
      throw ApiError.badRequest('Name and Phone are required');
    }

    const computedLeadType = leadType || (packageId ? 'PACKAGE_BOOKING' : treatmentId ? 'SINGLE_TREATMENT' : rating ? 'FEEDBACK_RATING' : 'GENERAL_INQUIRY');

    const lead = await Lead.create({
      name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      subject: cleanSubject || (computedLeadType === 'PACKAGE_BOOKING' ? 'Package Booking Request' : computedLeadType === 'SINGLE_TREATMENT' ? 'Treatment Reservation Request' : 'General Inquiry'),
      message: cleanMessage || cleanSymptomsNote || '',
      leadType: computedLeadType,
      packageId: packageId || undefined,
      treatmentId: treatmentId || undefined,
      doctorId: doctorId || undefined,
      rating: rating || undefined,
      preferredDate: preferredDate || undefined,
      preferredTimeSlot: preferredTimeSlot ? InputSanitizer.sanitizeString(preferredTimeSlot) : undefined,
      symptomsNote: cleanSymptomsNote,
      branchId: branchId || undefined,
      status: 'NEW',
    });

    return res.status(201).json(ApiResponse.success({ id: lead._id, message: 'Thank you for reaching out. We will get back to you shortly.' }, 'Lead submitted successfully'));
  }

  // POST /api/v1/public/feedback
  static async submitFeedback(req: Request, res: Response) {
    const { name, phone, rating, message } = req.body;
    const cleanName = InputSanitizer.sanitizeString(name);
    const cleanPhone = phone ? InputSanitizer.sanitizeString(phone) : 'N/A';
    const cleanMessage = InputSanitizer.sanitizeString(message);
    const safeRating = Math.min(5, Math.max(1, parseInt(String(rating || 5), 10) || 5));

    if (!cleanName || !cleanMessage) {
      throw ApiError.badRequest('Name and Message are required');
    }

    // Hold public feedback in INACTIVE state until moderated by hospital admins
    const testimonial = await Testimonial.create({
      patientName: cleanName,
      patientLocation: 'Website Feedback',
      reviewText: cleanMessage,
      rating: safeRating,
      status: 'INACTIVE',
      isFeatured: false,
    });

    // Also record as a Feedback Rating Lead in admin CMS
    await Lead.create({
      name: cleanName,
      phone: cleanPhone,
      subject: `Feedback Rating (${safeRating} Stars)`,
      message: cleanMessage,
      leadType: 'FEEDBACK_RATING',
      rating: safeRating,
      source: 'FEEDBACK_FORM',
      status: 'NEW',
    });

    return res.status(201).json(ApiResponse.success(testimonial, 'Thank you for your valuable rating and feedback!'));
  }

  // GET /api/v1/public/conditions
  static async getConditions(req: Request, res: Response) {
    try {
      const { limit: reqLimit, page: reqPage } = req.query;
      const limit = reqLimit ? parseInt(reqLimit as string, 10) : 10;
      const page = reqPage ? parseInt(reqPage as string, 10) : 1;
      const skip = (page - 1) * limit;

      const [conditions, total] = await Promise.all([
        Condition.find({ isDeleted: false })
          .populate('recommendedTreatmentIds', 'title slug category shortDescription durationMinutes coverImage')
          .populate('specialistDoctorIds', 'name slug designation qualifications photo photoUrl')
          .select('-__v -createdAt -updatedAt -isDeleted')
          .skip(skip)
          .limit(limit),
        Condition.countDocuments({ isDeleted: false }),
      ]);

      const data = conditions;
      const totalCount = total || data.length;
      return res.status(200).json(
        ApiResponse.success(data, 'Public conditions fetched successfully', {
          total: totalCount,
          page,
          limit,
          totalPages: Math.ceil(totalCount / limit) || 1,
        })
      );
    } catch (err) {
      return res.status(200).json(
        ApiResponse.success([], 'Public conditions fetched successfully', {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 1,
        })
      );
    }
  }

  // GET /api/v1/public/conditions/:slug
  static async getConditionBySlug(req: Request, res: Response) {
    try {
      const targetSlug = req.params.slug;
      const isObjectId = /^[0-9a-fA-F]{24}$/.test(targetSlug);
      const query: any = {
        isDeleted: false,
        $or: isObjectId ? [{ slug: targetSlug }, { _id: targetSlug }] : [{ slug: targetSlug }],
      };

      const condition = await Condition.findOne(query)
        .populate('assignedBranchIds', 'name code address')
        .populate('recommendedTreatmentIds', 'title slug category shortDescription durationMinutes coverImage')
        .populate('recommendedPackageIds', 'title slug subtitle durationDays overview inclusions price coverImage image')
        .populate('specialistDoctorIds', 'name slug designation qualifications photo photoUrl')
        .select('-__v -createdAt -updatedAt -isDeleted');

      if (condition) return res.status(200).json(ApiResponse.success(condition, 'Condition fetched successfully'));
    } catch (err) {}
    const fallback = FALLBACK_CONDITIONS.find((c) => c.slug === req.params.slug) || FALLBACK_CONDITIONS[0];
    return res.status(200).json(ApiResponse.success(fallback, 'Condition fetched successfully'));
  }

  // GET /api/v1/public/treatments
  static async getTreatments(req: Request, res: Response) {
    try {
      const { category, sort, search, q, limit: reqLimit, page: reqPage } = req.query;
      let query: any = { isDeleted: false };

      if (category && String(category).toUpperCase() !== 'ALL' && String(category).toUpperCase() !== 'ALL TREATMENTS') {
        const catStr = String(category).trim();
        if (/pain/i.test(catStr)) {
          query.$or = [
            { category: /pain|spine|joint|kizhi|ortho/i },
            { title: /pain|spine|joint|kati|pizhichil|basti/i },
            { shortDescription: /pain|stiffness|joint/i },
            { indications: /pain|stiffness|arthritis/i },
          ];
        } else if (/women/i.test(catStr)) {
          query.$or = [
            { category: /women|gynaec|infertility/i },
            { title: /women|pcos|maternity|postnatal/i },
            { indications: /women|menstrual|pcos/i },
          ];
        } else if (/detox|cleansing/i.test(catStr)) {
          query.$or = [
            { category: /detox|panchakarma|cleansing/i },
            { title: /detox|panchakarma|nasya|basti|swedana/i },
          ];
        } else if (/wellness/i.test(catStr)) {
          query.$or = [
            { category: /wellness|rejuvenation/i },
            { title: /abhyangam|shirodhara|rejuvenation/i },
          ];
        } else {
          query.category = new RegExp(catStr, 'i');
        }
      }

      const searchTerm = (search || q) as string;
      if (searchTerm && searchTerm.trim()) {
        const regex = new RegExp(searchTerm.trim(), 'i');
        const searchCond = [{ title: regex }, { name: regex }, { category: regex }, { shortDescription: regex }, { fullDescription: regex }];
        if (query.$or) {
          query = { $and: [{ $or: query.$or }, { $or: searchCond }] };
        } else {
          query.$or = searchCond;
        }
      }

      const limit = reqLimit ? Math.min(Math.max(parseInt(reqLimit as string, 10) || 8, 1), 50) : 8;
      const page = reqPage ? Math.max(parseInt(reqPage as string, 10) || 1, 1) : 1;
      const skip = (page - 1) * limit;

      let sortOptions: any = { isFeatured: -1, createdAt: -1 };
      if (sort === 'name') {
        sortOptions = { title: 1 };
      } else if (sort === 'duration') {
        sortOptions = { durationMinutes: 1 };
      } else if (sort === 'popular') {
        sortOptions = { isFeatured: -1, createdAt: -1 };
      }

      const [treatments, total] = await Promise.all([
        Treatment.find(query).select('-__v -createdAt -updatedAt -isDeleted').sort(sortOptions).skip(skip).limit(limit),
        Treatment.countDocuments(query),
      ]);

      const data = treatments;
      const totalCount = total || data.length;
      return res.status(200).json(
        ApiResponse.success(data, 'Public treatments fetched successfully', {
          total: totalCount,
          page,
          limit,
          totalPages: Math.ceil(totalCount / limit) || 1,
          hasMore: page * limit < totalCount,
        })
      );
    } catch (err) {
      return res.status(200).json(
        ApiResponse.success([], 'Public treatments fetched successfully', {
          total: 0,
          page: 1,
          limit: 8,
          totalPages: 1,
          hasMore: false,
        })
      );
    }
  }

  // GET /api/v1/public/treatment-categories
  static async getTreatmentCategories(req: Request, res: Response) {
    try {
      const categories = await Treatment.distinct('category', { isDeleted: false });
      const filtered = categories.filter((c: any) => typeof c === 'string' && c.trim() !== '');
      return res.status(200).json(ApiResponse.success(filtered, 'Treatment categories fetched successfully'));
    } catch (err) {
      return res.status(200).json(
        ApiResponse.success(
          ['Panchakarma & Detox', 'Pain Management', 'Women\'s Health', 'Nerve & Stress Relief', 'Specialized Care'],
          'Treatment categories fetched successfully'
        )
      );
    }
  }

  // GET /api/v1/public/treatments/:slug
  static async getTreatmentBySlug(req: Request, res: Response) {
    try {
      const targetSlug = req.params.slug;
      const isObjectId = /^[0-9a-fA-F]{24}$/.test(targetSlug);
      const query: any = {
        isDeleted: false,
        $or: isObjectId ? [{ slug: targetSlug }, { _id: targetSlug }] : [{ slug: targetSlug }],
      };

      const treatment = await Treatment.findOne(query)
        .populate('doctorIds', 'name slug designation qualifications photo photoUrl')
        .populate('assignedBranchIds', 'name code address features contact')
        .select('-__v -createdAt -updatedAt -isDeleted');

      if (treatment) return res.status(200).json(ApiResponse.success(treatment, 'Treatment fetched successfully'));
    } catch (err) {}
    const fallback = FALLBACK_TREATMENTS.find((t) => t.slug === req.params.slug) || FALLBACK_TREATMENTS[0];
    return res.status(200).json(ApiResponse.success(fallback, 'Treatment fetched successfully'));
  }

  // GET /api/v1/public/ecosystem
  static async getEcosystemPillars(req: Request, res: Response) {
    try {
      const { limit: reqLimit, page: reqPage } = req.query;
      const limit = reqLimit ? parseInt(reqLimit as string, 10) : 50;
      const page = reqPage ? parseInt(reqPage as string, 10) : 1;
      const skip = (page - 1) * limit;

      const pillars = await Ecosystem.find({ status: 'published', isDeleted: false }).select('-__v -createdAt -updatedAt -isDeleted').skip(skip).limit(limit);
      return res.status(200).json(ApiResponse.success(pillars, 'Public ecosystem pillars fetched successfully'));
    } catch (err) {
      return res.status(200).json(ApiResponse.success([], 'Ecosystem pillars fetched successfully'));
    }
  }

  // GET /api/v1/public/ecosystem/:slug
  static async getEcosystemPillarBySlug(req: Request, res: Response) {
    try {
      const pillar = await Ecosystem.findOne({ slug: req.params.slug, status: 'published', isDeleted: false }).select('-__v -createdAt -updatedAt -isDeleted');
      if (pillar) return res.status(200).json(ApiResponse.success(pillar, 'Ecosystem pillar fetched successfully'));
    } catch (err) {}
    throw ApiError.notFound('Ecosystem pillar not found');
  }

  // GET /api/v1/public/videos
  static async getVideos(req: Request, res: Response) {
    try {
      const { limit: reqLimit, page: reqPage } = req.query;
      const limit = reqLimit ? parseInt(reqLimit as string, 10) : 50;
      const page = reqPage ? parseInt(reqPage as string, 10) : 1;
      const skip = (page - 1) * limit;

      const videos = await Video.find({ status: 'published', isDeleted: false }).sort({ sortOrder: 1 }).select('-__v -createdAt -updatedAt -isDeleted').skip(skip).limit(limit);
      return res.status(200).json(ApiResponse.success(videos, 'Public videos fetched successfully'));
    } catch (err) {
      return res.status(200).json(ApiResponse.success([], 'Videos fetched successfully'));
    }
  }

  // GET /api/v1/public/affiliations
  static async getAffiliations(req: Request, res: Response) {
    try {
      const { limit: reqLimit, page: reqPage } = req.query;
      const limit = reqLimit ? parseInt(reqLimit as string, 10) : 50;
      const page = reqPage ? parseInt(reqPage as string, 10) : 1;
      const skip = (page - 1) * limit;

      const affiliations = await Affiliation.find({ status: 'published', isDeleted: false }).sort({ sortOrder: 1 }).select('-__v -createdAt -updatedAt -isDeleted').skip(skip).limit(limit);
      return res.status(200).json(ApiResponse.success(affiliations, 'Public affiliations fetched successfully'));
    } catch (err) {
      return res.status(200).json(ApiResponse.success([], 'Affiliations fetched successfully'));
    }
  }

  // GET /api/v1/public/search?q=search_term
  static async search(req: Request, res: Response) {
    try {
      const q = ((req.query.q || req.query.search || '') as string).trim();
      if (!q) {
        return res.status(200).json(ApiResponse.success([], 'No search term provided'));
      }

      const regex = new RegExp(q, 'i');
      const limit = 5;

      const [treatments, doctors, packages, conditions, departments] = await Promise.all([
        Treatment.find({ isDeleted: false, $or: [{ name: regex }, { title: regex }, { category: regex }, { shortDescription: regex }] })
          .select('name title slug category shortDescription coverImage image')
          .limit(limit),
        Doctor.find({ status: 'ACTIVE', isDeleted: false, $or: [{ name: regex }, { designation: regex }, { specialties: regex }] })
          .select('name slug designation specialties photo photoUrl')
          .limit(limit),
        CarePackage.find({ status: 'ACTIVE', isDeleted: false, $or: [{ title: regex }, { subtitle: regex }, { overview: regex }] })
          .select('title slug subtitle bannerImage price durationDays')
          .limit(limit),
        Condition.find({ isDeleted: false, $or: [{ title: regex }, { category: regex }, { shortDescription: regex }] })
          .select('title slug category shortDescription coverImage')
          .limit(limit),
        Department.find({ status: 'ACTIVE', isDeleted: false, $or: [{ title: regex }, { name: regex }, { tagline: regex }, { overview: regex }] })
          .select('title name slug tagline icon coverImage image')
          .limit(limit),
      ]);

      const results: any[] = [];

      treatments.forEach((item: any) => {
        results.push({
          id: item._id,
          title: item.title || item.name,
          type: 'TREATMENT',
          subtitle: item.shortDescription || item.category,
          url: `/treatments/${item.slug || item._id}`,
          image: item.image || item.coverImage,
        });
      });

      doctors.forEach((item: any) => {
        results.push({
          id: item._id,
          title: item.name,
          type: 'DOCTOR',
          subtitle: item.designation || (Array.isArray(item.specialties) ? item.specialties.join(', ') : item.specialties),
          url: `/doctors/${item.slug || item._id}`,
          image: item.photoUrl || item.photo,
        });
      });

      packages.forEach((item: any) => {
        results.push({
          id: item._id,
          title: item.title,
          type: 'RETREAT',
          subtitle: item.subtitle || (item.durationDays ? `${item.durationDays} Days Package` : ''),
          url: `/packages/${item.slug || item._id}`,
          image: item.bannerImage,
        });
      });

      conditions.forEach((item: any) => {
        results.push({
          id: item._id,
          title: item.title,
          type: 'CONDITION',
          subtitle: item.shortDescription || item.category,
          url: `/conditions/${item.slug || item._id}`,
          image: item.coverImage,
        });
      });

      departments.forEach((item: any) => {
        results.push({
          id: item._id,
          title: item.title || item.name,
          type: 'DEPARTMENT',
          subtitle: item.tagline || item.overview,
          url: `/departments/${item.slug || item._id}`,
          image: item.icon || item.coverImage || item.image,
        });
      });

      return res.status(200).json(ApiResponse.success(results, 'Global search completed'));
    } catch (err: any) {
      return res.status(200).json(ApiResponse.success([], 'Search failed'));
    }
  }
}
