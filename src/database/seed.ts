import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { User } from '../models/User.model';
import { Role } from '../models/Role.model';
import { Branch } from '../models/Branch.model';
import { Doctor } from '../models/Doctor.model';
import { Department } from '../models/Department.model';
import { Appointment } from '../models/Appointment.model';
import { CarePackage } from '../models/CarePackage.model';
import { Infrastructure } from '../models/Infrastructure.model';
import { Blog } from '../models/Blog.model';
import { Lead } from '../models/Lead.model';
import { Setting } from '../models/Setting.model';
import Condition from '../models/Condition.model';
import Treatment from '../models/Treatment.model';
import Ecosystem from '../models/Ecosystem.model';
import NewsEvent from '../models/NewsEvent.model';
import Video from '../models/Video.model';
import GalleryAlbum from '../models/GalleryAlbum.model';
import Affiliation from '../models/Affiliation.model';
import MediaFile from '../models/MediaFile.model';
import AuditLog from '../models/AuditLog.model';
import { FAQ } from '../models/FAQ.model';
import { Testimonial } from '../models/Testimonial.model';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/susrutha_db';

async function seedProductionDatabase() {
  try {
    try {
      await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 2000 });
      console.log('Connected to MongoDB successfully.');
    } catch (err: any) {
      console.warn(`Direct MongoDB Connection Failed (${err.message}). Starting In-Memory Mongo Server for Seeding...`);
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
      console.log('Connected to In-Memory MongoDB successfully.');
    }

    console.log('Purging all existing database collections...');
    await Promise.all([
      User.deleteMany({}),
      Role.deleteMany({}),
      Branch.deleteMany({}),
      Doctor.deleteMany({}),
      Department.deleteMany({}),
      Appointment.deleteMany({}),
      CarePackage.deleteMany({}),
      Infrastructure.deleteMany({}),
      Blog.deleteMany({}),
      Lead.deleteMany({}),
      Setting.deleteMany({}),
      Condition.deleteMany({}),
      Treatment.deleteMany({}),
      Ecosystem.deleteMany({}),
      NewsEvent.deleteMany({}),
      Video.deleteMany({}),
      GalleryAlbum.deleteMany({}),
      Affiliation.deleteMany({}),
      MediaFile.deleteMany({}),
      AuditLog.deleteMany({}),
      FAQ.deleteMany({}),
      Testimonial.deleteMany({}),
    ]);

    // ==========================================
    // 1. ROLES & SYSTEM USERS
    // ==========================================
    console.log('1. Seeding System Roles & Users...');
    const superAdminRole = await Role.create({
      name: 'SUPER_ADMIN',
      displayName: 'Super Administrator',
      description: 'Unrestricted full access across hospital branches, CMS, and system configuration.',
      permissions: ['*'],
      isSystem: true,
      status: 'ACTIVE',
    });

    const branchAdminRole = await Role.create({
      name: 'BRANCH_ADMIN',
      displayName: 'Branch Manager',
      description: 'Administrative access restricted to assigned hospital branches.',
      permissions: ['branch:read', 'branch:write', 'doctor:read', 'appointment:manage'],
      isSystem: true,
      status: 'ACTIVE',
    });

    const doctorRole = await Role.create({
      name: 'DOCTOR',
      displayName: 'Consultant Physician',
      description: 'Access to OPD schedules, patient appointments, and medical notes.',
      permissions: ['appointment:read', 'appointment:update', 'blog:create'],
      isSystem: true,
      status: 'ACTIVE',
    });

    const contentManagerRole = await Role.create({
      name: 'CONTENT_MANAGER',
      displayName: 'CMS Content Editor',
      description: 'Manage website content, press releases, gallery, and care packages.',
      permissions: ['blog:manage', 'media:manage', 'gallery:manage'],
      isSystem: true,
      status: 'ACTIVE',
    });

    const passwordHash = await bcrypt.hash('SusruthaAdmin2026!', 10);
    const adminUser = await User.create({
      name: 'Susrutha Super Admin',
      email: 'admin@susruthaayurveda.com',
      phone: '+91 9656656736',
      passwordHash,
      roleId: superAdminRole._id,
      assignedBranchIds: [],
      status: 'ACTIVE',
    });

    const managerUserKtk = await User.create({
      name: 'Kattakada Campus Manager',
      email: 'manager.ktk@susruthaayurveda.com',
      phone: '+91 9446583803',
      passwordHash,
      roleId: branchAdminRole._id,
      assignedBranchIds: [],
      status: 'ACTIVE',
    });

    const editorUser = await User.create({
      name: 'CMS Lead Editor',
      email: 'editor@susruthaayurveda.com',
      phone: '+91 9447892399',
      passwordHash,
      roleId: contentManagerRole._id,
      assignedBranchIds: [],
      status: 'ACTIVE',
    });

    // ==========================================
    // 2. AUTHENTIC BRANCHES (5 BRANCHES)
    // ==========================================
    console.log('2. Seeding Authentic Susrutha Hospital Branches (5 Locations)...');
    const kattakadaBranch = await Branch.create({
      name: 'Susrutha Institute of Ayurvedic Sciences (Research) & Panchakarma Hospital Campus',
      code: 'KTK',
      type: 'INPATIENT_HOSPITAL',
      tagline: '30-Bed Inpatient Panchakarma Hospital Campus & Clinical Research Institute',
      address: {
        street: 'Opposite Christian College, Kattakada',
        city: 'Kattakada, Thiruvananthapuram',
        state: 'Kerala',
        pincode: '695572',
        coordinates: { lat: 8.50749, lng: 77.08346 },
      },
      contact: {
        phone: ['0471-2291027', '+91 9656656736', '+91 9446583803', '+91 9447892399'],
        email: 'kattakada@susruthaayurveda.com',
        emergencyPhone: '+91 9656656736',
      },
      opdTimings: '09:00 AM - 07:00 PM (OPD) | 24x7 Inpatient & Emergency Service',
      bedCapacity: 30,
      features: [
        '24x7 Inpatient Hospital Care & Resident Doctor Monitoring',
        'Traditional Teakwood Droni Panchakarma Therapy Suites',
        'Susrutha Diagnostic Lab & Home Specimen Collection',
        'Kshara Sutra & Specialized Ano-Rectal Surgery Wing',
        'In-House GMP Certified Herbal Pharmacy',
        'Organic Pathya Ayurvedic Diet Catering',
        'Physiotherapy Unit & Natural Yoga Pavilion'
      ],
      coverImage: '/uploads/slider_1.webp',
      galleryImages: ['/uploads/slider_1.webp', '/uploads/facility_room2.webp', '/uploads/resort_villa1.webp', '/uploads/facility_fac.webp', '/uploads/about_hospital.webp'],
      isMainBranch: true,
      status: 'ACTIVE',
    });

    const kowdiarBranch = await Branch.create({
      name: 'Susrutha Ayurvedic Speciality OPD & Panchakarma Centre - Kowdiar',
      code: 'KWD',
      type: 'CITY_CLINIC',
      tagline: 'Premier Outpatient Consultation & Specialty Day-Care Panchakarma Clinic',
      address: {
        street: 'Near Tennis Club, Kowdiar',
        city: 'Thiruvananthapuram',
        state: 'Kerala',
        pincode: '695003',
        coordinates: { lat: 8.52629, lng: 76.95845 },
      },
      contact: {
        phone: ['0471-2315600', '+91 9656656736', '+91 9446583803', '+91 9447892399'],
        email: 'kowdiar@susruthaayurveda.com',
        emergencyPhone: '+91 9656656736',
      },
      opdTimings: '09:00 AM - 07:00 PM (Monday through Sunday)',
      bedCapacity: 0,
      features: [
        'Senior Consultant Physician OPD Consultations',
        'Day-Care Panchakarma & Abhyanga Therapies',
        'Ano-Rectal & Kshara Sutra Consultation',
        'Fully Stocked Authentic Herbal Pharmacy',
        'Convenient City Centre Location with Parking'
      ],
      coverImage: '/uploads/kowdiar_gallery_06.webp',
      galleryImages: ['/uploads/kowdiar_gallery_06.webp', '/uploads/kowdiar_gallery_01.webp', '/uploads/kowdiar_gallery_02.webp', '/uploads/kowdiar_gallery_03.webp', '/uploads/kowdiar_gallery_04.webp'],
      isMainBranch: false,
      status: 'ACTIVE',
    });

    const technoparkBranch = await Branch.create({
      name: 'Susrutha Corporate Spine & Stress Care Clinic - Kazhakkoottam',
      code: 'KZK',
      type: 'CITY_CLINIC',
      tagline: 'Specialized Ergonomic Spine Care & Digital Detox Wellness Clinic',
      address: {
        street: 'Near Technopark Main Gate, Kazhakkoottam',
        city: 'Thiruvananthapuram',
        state: 'Kerala',
        pincode: '695581',
        coordinates: { lat: 8.55812, lng: 76.88124 },
      },
      contact: {
        phone: ['0471-2700120', '+91 9656656736', '+91 9447892399', '+91 9446583803'],
        email: 'technopark@susruthaayurveda.com',
        emergencyPhone: '+91 9656656736',
      },
      opdTimings: '08:00 AM - 08:00 PM (Monday through Saturday)',
      bedCapacity: 0,
      features: [
        'Tech-Professional Neck & Lumbar Spine Care',
        'Express Shirodhara & Stress Release Therapies',
        'Postural Physiotherapy & Ergonomic Guidance',
        'Corporate Wellness & Eye Care Consultations'
      ],
      coverImage: '/uploads/facility_yoga.webp',
      galleryImages: ['/uploads/facility_yoga.webp', '/uploads/home_yoga.webp', '/uploads/treatment-sirodhara.webp', '/uploads/dept_joint.webp'],
      isMainBranch: false,
      status: 'ACTIVE',
    });

    const ernakulamBranch = await Branch.create({
      name: 'Susrutha Panchakarma & Specialty Research Centre - Ernakulam',
      code: 'EKM',
      type: 'INPATIENT_HOSPITAL',
      tagline: '15-Bed Boutique Panchakarma Centre & Specialty Clinic',
      address: {
        street: 'Panampilly Nagar',
        city: 'Kochi, Ernakulam',
        state: 'Kerala',
        pincode: '682036',
        coordinates: { lat: 9.96321, lng: 76.29412 },
      },
      contact: {
        phone: ['0484-2318900', '+91 9656656736', '+91 9446583803', '+91 9447892399'],
        email: 'kochi@susruthaayurveda.com',
        emergencyPhone: '+91 9656656736',
      },
      opdTimings: '09:00 AM - 06:30 PM (Daily)',
      bedCapacity: 15,
      features: [
        '15 Inpatient Rooms for Intensive Panchakarma',
        'Specialty Spine & Joint Care OPD',
        'International Patient Concierge Desk',
        'Traditional Herbal Oil Preparation Unit'
      ],
      coverImage: '/uploads/resort_villa1.webp',
      galleryImages: ['/uploads/resort_villa1.webp', '/uploads/resort_room1.webp', '/uploads/resort_room2.webp', '/uploads/resort_room3.webp'],
      isMainBranch: false,
      status: 'ACTIVE',
    });

    const virtualBranch = await Branch.create({
      name: 'Susrutha Global Teleconsultation & Virtual Care Wing',
      code: 'GBL',
      type: 'CITY_CLINIC',
      tagline: 'Worldwide Online Ayurvedic Consultations & International Medicine Shipping',
      address: {
        street: 'Susrutha Digital Healthcare Centre, Kowdiar',
        city: 'Thiruvananthapuram',
        state: 'Kerala',
        pincode: '695003',
        coordinates: { lat: 8.52629, lng: 76.95845 },
      },
      contact: {
        phone: ['+91 9656656736', '+91 9446583803', '+91 9447892399', '0471-2291027'],
        email: 'global@susruthaayurveda.com',
        emergencyPhone: '+91 9656656736',
      },
      opdTimings: '24x7 Appointment Slots for Global Timezones',
      bedCapacity: 0,
      features: [
        'High-Definition Video Consultations with Senior Vaidyas',
        'International Doorstep Medicine Delivery (DHL/FedEx)',
        'Customized Home Diet & Routine Chart Guidelines',
        'Multilingual Doctors (English, Malayalam, Hindi, Tamil)'
      ],
      coverImage: '/uploads/banner_welcome.webp',
      galleryImages: ['/uploads/banner_welcome.webp', '/uploads/pub_asotra.webp', '/uploads/dr_krishnakumar.webp', '/uploads/pharma_logo.webp'],
      isMainBranch: false,
      status: 'ACTIVE',
    });

    // Link branch IDs to Managers
    managerUserKtk.assignedBranchIds = [kattakadaBranch._id as any];
    await managerUserKtk.save();

    const allBranchIds = [kattakadaBranch._id, kowdiarBranch._id, technoparkBranch._id, ernakulamBranch._id, virtualBranch._id];

    // Declare Care Package variables for outer scope
    let pkgLowBack: any;
    let pkgPanchakarma: any;
    let pkgAnoRectal: any;
    let pkgPostNatal: any;
    let pkgSlimming: any;
    let pkgRheuma: any;
    let pkgTechStress: any;
    let pkgStrokeRehab: any;
    let pkgSkinPsoriasis: any;
    let pkgExecutiveStress: any;

    // ==========================================
    // 3. DEPARTMENTS & SPECIALITIES (6 DEPARTMENTS)
    // ==========================================
    console.log('3. Seeding Authentic Speciality Departments...');
    const deptSpine = await Department.create({
      title: 'Spine & Joint Care',
      slug: 'spine-joint-care',
      code: 'SJC',
      overview: 'Comprehensive non-surgical Ayurvedic management for Cervical & Lumbar Spondylosis, Sciatica, Disc Prolapse, Osteoarthritis, and Chronic Back & Neck Pain.',
      assignedBranchIds: allBranchIds,
      icon: 'activity',
      image: '/uploads/dept_joint.webp',
      coverImage: '/uploads/dept_joint.webp',
      isFeatured: true,
      sortOrder: 1,
      status: 'ACTIVE',
    });

    const deptRheuma = await Department.create({
      title: 'Rheumatology & Autoimmune Care',
      slug: 'rheumatology-autoimmune-care',
      code: 'RAC',
      overview: 'Ayurvedic Ama-pachana and Shodhana treatments for Rheumatoid Arthritis, Ankylosing Spondylitis, Gout, and Autoimmune joint disorders.',
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, ernakulamBranch._id],
      icon: 'heart',
      image: '/uploads/dept_rheumatology.webp',
      coverImage: '/uploads/dept_rheumatology.webp',
      isFeatured: true,
      sortOrder: 2,
      status: 'ACTIVE',
    });

    const deptNeuro = await Department.create({
      title: 'Neurological Rehabilitation',
      slug: 'neurological-rehabilitation',
      code: 'NRH',
      overview: 'Specialized inpatient rehab for Post-Stroke Hemiplegia, Facial Palsy, Parkinsonism, Neuropathy, and Motor Neuron disorders.',
      assignedBranchIds: [kattakadaBranch._id, ernakulamBranch._id],
      icon: 'shield',
      image: '/uploads/dept_stroke.webp',
      coverImage: '/uploads/dept_stroke.webp',
      isFeatured: true,
      sortOrder: 3,
      status: 'ACTIVE',
    });

    const deptWomen = await Department.create({
      title: "Women's Health & Fertility (Prasoothi & Sthree Roga)",
      slug: 'womens-health-fertility',
      code: 'WHF',
      overview: 'Holistic care for PCOS/PCOD, Female Infertility, Fibroids, Endometriosis, Ante-Natal Care, and Post-Natal Prasava Raksha.',
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, virtualBranch._id],
      icon: 'feather',
      image: '/uploads/dept_fertilization.webp',
      coverImage: '/uploads/dept_fertilization.webp',
      isFeatured: true,
      sortOrder: 4,
      status: 'ACTIVE',
    });

    const deptPanchakarma = await Department.create({
      title: 'Preventive Medicine & Body Detox (Panchakarma)',
      slug: 'preventive-medicine-panchakarma',
      code: 'PMP',
      overview: 'Authentic 5-fold detoxification (Vamana, Virechana, Basti, Nasya, Raktamokshana) and custom Rasayana rejuvenation packages.',
      assignedBranchIds: allBranchIds,
      icon: 'sparkles',
      image: '/uploads/dept_panchakarma.webp',
      coverImage: '/uploads/dept_panchakarma.webp',
      isFeatured: true,
      sortOrder: 5,
      status: 'ACTIVE',
    });

    const deptGenMed = await Department.create({
      title: 'General Medicine (Kayachikitsa) & Skin Care',
      slug: 'general-medicine-kayachikitsa',
      code: 'GMK',
      overview: 'Holistic treatment for metabolic disorders, digestive health, respiratory conditions, Psoriasis, Eczema, and lifestyle diseases.',
      assignedBranchIds: allBranchIds,
      icon: 'stethoscope',
      image: '/uploads/dept_general.webp',
      coverImage: '/uploads/dept_general.webp',
      isFeatured: true,
      sortOrder: 6,
      status: 'ACTIVE',
    });

    // ==========================================
    // 4. DOCTORS (12 PHYSICIANS)
    // ==========================================
    console.log('4. Seeding All 12 Susrutha Medical Team Doctors...');
    const doctorKrishnakumar = await Doctor.create({
      name: 'Dr. Krishnakumar K.',
      slug: 'dr-krishnakumar-k',
      designation: 'Chief Physician & Managing Director',
      qualifications: 'BAMS, MD (Ayurveda)',
      experienceYears: 28,
      experienceText: '28+ Years of Medical Excellence',
      departmentId: deptSpine._id,
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, technoparkBranch._id, ernakulamBranch._id, virtualBranch._id],
      branchNames: ['Kattakada Main Hospital', 'Kowdiar Centre', 'Technopark Clinic', 'Ernakulam Centre', 'Global Teleconsultation'],
      consultationType: 'In-Person & International Online Consultation',
      consultationModes: ['In-Person OPD Consultation', 'Video Teleconsultation', 'Home Visit Assessment', 'Post-Procedure Care Teleconsult'],
      patientsCount: '25,000+',
      credentials: ['MD in Panchakarma (Govt. Ayurveda College)', 'Grandson of Legendary Founder Sri. P. Krishna Pillai', 'Executive Director of Susrutha Institute', 'Senior Member of Kerala Ayurveda Medical Association'],
      bio: 'Dr. Krishnakumar K. is a renowned Ayurvedic Physician carrying forward 36+ years of clinical tradition. Son of Prof. Dr. Krishnankutty Nair (Late, Former HOD of Govt. Ayurveda College Panchakarma Hospital), Dr. Krishnakumar specializes in complex spinal disorders, Panchakarma detoxification, and chronic neurological conditions.',
      photo: '/uploads/dr_krishnakumar.webp',
      photoUrl: '/uploads/dr_krishnakumar.webp',
      rating: 4.95,
      reviewCount: 310,
      quote: 'Ayurveda is not merely medicine; it is the science of restoring harmony between the individual and nature.',
      consultationFee: 500,
      availability: [
        { branchId: kattakadaBranch._id, days: ['Mon', 'Wed', 'Fri'], timeSlots: ['09:00 AM - 01:00 PM', '04:00 PM - 06:30 PM'] },
        { branchId: kowdiarBranch._id, days: ['Tue', 'Thu'], timeSlots: ['09:30 AM - 01:30 PM'] },
        { branchId: technoparkBranch._id, days: ['Sat'], timeSlots: ['10:00 AM - 02:00 PM'] },
        { branchId: virtualBranch._id, days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], timeSlots: ['07:00 PM - 09:00 PM'] }
      ],
      specialties: ['Spine & Joint Care', 'Panchakarma Detoxification', 'Neuro Rehabilitation', 'Kshara Sutra Therapy'],
      languagesSpoken: ['Malayalam', 'English', 'Hindi', 'Tamil'],
      sortOrder: 1,
      isDirector: true,
      isFounder: true,
      isPopular: true,
      isFeatured: true,
      status: 'ACTIVE',
    });

    const doctorSreeja = await Doctor.create({
      name: 'Dr. Sreeja Krishna S.',
      slug: 'dr-sreeja-krishna-s',
      designation: 'Senior Consultant Physician & Director',
      qualifications: 'BAMS, MS (Ayurveda)',
      experienceYears: 24,
      experienceText: '24+ Years of Clinical Expertise',
      departmentId: deptWomen._id,
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, ernakulamBranch._id, virtualBranch._id],
      branchNames: ['Kattakada Main Hospital', 'Kowdiar Centre', 'Ernakulam Centre', 'Global Teleconsultation'],
      consultationType: 'In-Person & Teleconsultation',
      consultationModes: ['In-Person OPD Consultation', 'Video Teleconsultation', 'Post-Natal Home Visit', 'Virtual Fertility Guidance'],
      patientsCount: '18,000+',
      credentials: ['MS in Prasoothi & Sthree Roga', 'Senior Director of Susrutha Research Institute', 'Member of Federation of Obstetric & Gynaecological Societies', 'Expert Panelist in Classical Prasava Raksha'],
      bio: 'Dr. Sreeja Krishna S. is an esteemed specialist in Ayurvedic Gynecology and Infertility treatment. Daughter of Prof. Dr. Krishnankutty Nair, she has guided thousands of couples through holistic fertility care, PCOD management, and prenatal/postnatal Rasayana therapies.',
      photo: '/uploads/dr_sreeja_krishna.webp',
      photoUrl: '/uploads/dr_sreeja_krishna.webp',
      rating: 4.92,
      reviewCount: 245,
      quote: "Nurturing women's health with authentic Ayurvedic wisdom ensures healthy generations to come.",
      consultationFee: 400,
      availability: [
        { branchId: kattakadaBranch._id, days: ['Tue', 'Thu', 'Sat'], timeSlots: ['09:00 AM - 04:00 PM'] },
        { branchId: kowdiarBranch._id, days: ['Mon', 'Wed'], timeSlots: ['10:00 AM - 02:00 PM'] },
        { branchId: ernakulamBranch._id, days: ['Fri'], timeSlots: ['11:00 AM - 03:00 PM'] },
        { branchId: virtualBranch._id, days: ['Mon', 'Thu'], timeSlots: ['06:00 PM - 08:00 PM'] }
      ],
      specialties: ["Women's Health & Fertility", 'PCOD/PCOS Management', 'Uttara Basti Therapy', 'Post Natal Care'],
      languagesSpoken: ['Malayalam', 'English', 'Hindi', 'Tamil'],
      sortOrder: 2,
      isDirector: true,
      isFounder: false,
      isPopular: true,
      isFeatured: true,
      status: 'ACTIVE',
    });

    const doctorSasidharan = await Doctor.create({
      name: 'Dr. P. Sasidharan',
      slug: 'dr-p-sasidharan',
      designation: 'Senior Consultant & Proctology Specialist',
      qualifications: 'BAMS, Shalya Tantra Specialist',
      experienceYears: 30,
      experienceText: '30+ Years Experience in Shalya Tantra',
      departmentId: deptSpine._id,
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, ernakulamBranch._id, virtualBranch._id],
      branchNames: ['Kattakada Main Hospital', 'Kowdiar Centre', 'Ernakulam Centre', 'Global Teleconsultation'],
      consultationType: 'In-Person & Surgical OP',
      consultationModes: ['In-Person OPD Consultation', 'Parasurgical Day-Care OP', 'Post-Op Wound Review', 'Video Teleconsultation'],
      patientsCount: '15,000+',
      credentials: ['Shalya Tantra Specialist (BAMS)', 'Pioneer in Kshara Sutra Treatment for Piles & Fistula', 'Master Practitioner in Parasurgical Wound Care', 'Senior Clinical Mentor in Susrutha Shalya Unit'],
      bio: 'Dr. P. Sasidharan is a legendary Shalya Tantra practitioner with over three decades of clinical mastery in non-surgical and minimally invasive Kshara Sutra management of Ano-Rectal disorders including Piles, Fistula, and Fissures.',
      photo: '/uploads/dr_sasidharan.webp',
      photoUrl: '/uploads/dr_sasidharan.webp',
      rating: 4.96,
      reviewCount: 280,
      quote: 'Precision Kshara Sutra therapy provides complete cure without recurrence.',
      consultationFee: 500,
      availability: [
        { branchId: kattakadaBranch._id, days: ['Mon', 'Thu'], timeSlots: ['10:00 AM - 02:00 PM'] },
        { branchId: kowdiarBranch._id, days: ['Wed', 'Sat'], timeSlots: ['03:00 PM - 06:00 PM'] },
        { branchId: ernakulamBranch._id, days: ['Tue'], timeSlots: ['11:00 AM - 04:00 PM'] },
        { branchId: virtualBranch._id, days: ['Fri'], timeSlots: ['05:00 PM - 07:00 PM'] }
      ],
      specialties: ['Ano-Rectal Care (Piles & Fistula)', 'Kshara Sutra Therapy', 'Wound Management', 'Shalya Tantra'],
      languagesSpoken: ['Malayalam', 'English', 'Hindi', 'Tamil'],
      sortOrder: 3,
      isDirector: false,
      isFounder: false,
      isPopular: true,
      isFeatured: true,
      status: 'ACTIVE',
    });

    const doctorPriyanka = await Doctor.create({
      name: 'Dr. Priyanka R.',
      slug: 'dr-priyanka-r',
      designation: 'Consultant Ayurvedic Physician',
      qualifications: 'BAMS, MS (Ayurveda)',
      experienceYears: 12,
      experienceText: '12+ Years Experience',
      departmentId: deptGenMed._id,
      assignedBranchIds: [kattakadaBranch._id, technoparkBranch._id, kowdiarBranch._id, virtualBranch._id],
      branchNames: ['Kattakada Main Hospital', 'Technopark Clinic', 'Kowdiar Centre', 'Global Teleconsultation'],
      consultationType: 'In-Person & OP Consultation',
      consultationModes: ['In-Person OPD Consultation', 'Video Teleconsultation', 'Corporate Stress Care Session', 'Follow-up Virtual OP'],
      patientsCount: '9,500+',
      credentials: ['BAMS, MS Specialist', 'Gynaecology & Lifestyle Disease Expert', 'Certified Metabolic Health Counselor', 'Lead Resident Physician at Susrutha Hospital'],
      bio: 'Dr. Priyanka R. provides compassionate outpatient and inpatient clinical care at Susrutha Hospital Kattakada. She specializes in Kayachikitsa, metabolic health, digestive wellness, and stress management therapies.',
      photo: '/uploads/dr_priyanka.webp',
      photoUrl: '/uploads/dr_priyanka.webp',
      rating: 4.88,
      reviewCount: 160,
      quote: 'Gentle healing through personalized Panchakarma and lifestyle modification.',
      consultationFee: 300,
      availability: [
        { branchId: kattakadaBranch._id, days: ['Sun', 'Mon', 'Wed', 'Fri'], timeSlots: ['09:00 AM - 05:00 PM'] },
        { branchId: technoparkBranch._id, days: ['Tue', 'Thu'], timeSlots: ['02:00 PM - 07:00 PM'] },
        { branchId: kowdiarBranch._id, days: ['Sat'], timeSlots: ['09:00 AM - 01:00 PM'] },
        { branchId: virtualBranch._id, days: ['Sun'], timeSlots: ['05:00 PM - 07:00 PM'] }
      ],
      specialties: ['General Medicine', 'Stress Care', 'Metabolic Disorders', 'Skin Care & Psoriasis'],
      languagesSpoken: ['Malayalam', 'English', 'Tamil', 'Hindi'],
      sortOrder: 4,
      isDirector: false,
      isFounder: false,
      isPopular: true,
      isFeatured: true,
      status: 'ACTIVE',
    });

    const doctorVinaya = await Doctor.create({
      name: 'Dr. Vinaya Babu',
      slug: 'dr-vinaya-babu',
      designation: 'Consultant Ayurvedic Physician',
      qualifications: 'BAMS',
      experienceYears: 10,
      experienceText: '10+ Years Experience',
      departmentId: deptRheuma._id,
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, ernakulamBranch._id, virtualBranch._id],
      branchNames: ['Kattakada Main Hospital', 'Kowdiar Centre', 'Ernakulam Centre', 'Global Teleconsultation'],
      consultationType: 'In-Person Consultation',
      consultationModes: ['In-Person OPD Consultation', 'Video Teleconsultation', 'Rheumatic Assessment OP', 'Home Care Follow-up'],
      patientsCount: '7,000+',
      credentials: ['BAMS Practitioner', 'Rheumatology & Pain Management Specialist', 'Panchakarma Joint Rehabilitation Fellow', 'Expert in Kati & Janu Basti Protocols'],
      bio: 'Dr. Vinaya Babu focuses on rheumatic pain relief, joint degeneration therapies, and customized Panchakarma regimens for patients suffering from chronic arthritis and autoimmune conditions.',
      photo: '/uploads/dr_vinaya_babu.webp',
      photoUrl: '/uploads/dr_vinaya_babu.webp',
      rating: 4.85,
      reviewCount: 110,
      quote: 'Restoring mobility and dignity through natural Ayurvedic pain care.',
      consultationFee: 300,
      availability: [
        { branchId: kattakadaBranch._id, days: ['Mon', 'Tue', 'Wed'], timeSlots: ['09:00 AM - 01:00 PM'] },
        { branchId: kowdiarBranch._id, days: ['Thu', 'Fri'], timeSlots: ['02:00 PM - 06:00 PM'] },
        { branchId: ernakulamBranch._id, days: ['Sat'], timeSlots: ['10:00 AM - 02:00 PM'] },
        { branchId: virtualBranch._id, days: ['Wed'], timeSlots: ['06:00 PM - 08:00 PM'] }
      ],
      specialties: ['Rheumatology', 'Joint Pain Management', 'Kati Basti & Janu Basti', 'General Wellness'],
      languagesSpoken: ['Malayalam', 'English', 'Hindi', 'Tamil'],
      sortOrder: 5,
      isDirector: false,
      isFounder: false,
      isPopular: false,
      isFeatured: false,
      status: 'ACTIVE',
    });

    const doctorRoopasree = await Doctor.create({
      name: 'Dr. Roopasree',
      slug: 'dr-roopasree',
      designation: 'Consultant Physician & Resident Vaidya',
      qualifications: 'BAMS',
      experienceYears: 8,
      experienceText: '8+ Years Experience',
      departmentId: deptPanchakarma._id,
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, ernakulamBranch._id, virtualBranch._id],
      branchNames: ['Kattakada Main Hospital', 'Kowdiar Centre', 'Ernakulam Centre', 'Global Teleconsultation'],
      consultationType: 'In-Person IPD & OPD Care',
      consultationModes: ['In-Person OPD Consultation', 'Inpatient Ward Review', 'Video Teleconsultation', 'Diet & Pathya Counseling'],
      patientsCount: '5,000+',
      credentials: ['Panchakarma Resident Specialist', 'BAMS Graduate', 'Certified Pathya Dietary Counselor', 'Resident Medical Lead at Kattakada Inpatient Wing'],
      bio: 'Dr. Roopasree supervises inpatient Panchakarma procedures, Pathya diet regimens, and round-the-clock medical monitoring for IPD hospital patients at Kattakada campus.',
      photo: '/uploads/dr_roopasree.webp',
      photoUrl: '/uploads/dr_roopasree.webp',
      rating: 4.87,
      reviewCount: 95,
      quote: 'Daily Vaidya monitoring guarantees safe and optimal Panchakarma detox results.',
      consultationFee: 300,
      availability: [
        { branchId: kattakadaBranch._id, days: ['Mon', 'Tue', 'Wed', 'Thu'], timeSlots: ['08:00 AM - 04:00 PM'] },
        { branchId: kowdiarBranch._id, days: ['Fri'], timeSlots: ['09:00 AM - 01:00 PM'] },
        { branchId: ernakulamBranch._id, days: ['Sat'], timeSlots: ['10:00 AM - 02:00 PM'] },
        { branchId: virtualBranch._id, days: ['Sun'], timeSlots: ['04:00 PM - 06:00 PM'] }
      ],
      specialties: ['Panchakarma Supervised Detox', 'IPD Patient Care', 'Rejuvenation Therapies', 'Pathya Dietary Care'],
      languagesSpoken: ['Malayalam', 'English', 'Hindi', 'Tamil'],
      sortOrder: 6,
      isDirector: false,
      isFounder: false,
      isPopular: false,
      isFeatured: false,
      status: 'ACTIVE',
    });

    const doctorNithya = await Doctor.create({
      name: 'Dr. Nithya',
      slug: 'dr-nithya',
      designation: 'Consultant Ayurvedic Physician',
      qualifications: 'BAMS',
      experienceYears: 7,
      experienceText: '7+ Years Experience',
      departmentId: deptGenMed._id,
      assignedBranchIds: [kowdiarBranch._id, technoparkBranch._id, kattakadaBranch._id, virtualBranch._id],
      branchNames: ['Kowdiar Centre', 'Technopark Clinic', 'Kattakada Main Hospital', 'Global Teleconsultation'],
      consultationType: 'In-Person OPD',
      consultationModes: ['In-Person OPD Consultation', 'Video Teleconsultation', 'Corporate Ergonomic Checkup', 'Wellness Counseling'],
      patientsCount: '4,500+',
      credentials: ['BAMS Specialist', 'Certified Corporate Wellness Consultant', 'Panchakarma Stress Care Fellow', 'Ergonomic Spine Specialist'],
      bio: 'Dr. Nithya provides comprehensive outpatient consultations for occupational spine stress, digestive disorders, insomnia, and preventive wellness.',
      photo: '/uploads/dr_nithya.webp',
      photoUrl: '/uploads/dr_nithya.webp',
      rating: 4.84,
      reviewCount: 80,
      quote: 'Preventive healthcare is the true essence of Ayurveda.',
      consultationFee: 300,
      availability: [
        { branchId: kowdiarBranch._id, days: ['Mon', 'Wed'], timeSlots: ['02:00 PM - 06:00 PM'] },
        { branchId: technoparkBranch._id, days: ['Tue', 'Thu'], timeSlots: ['09:00 AM - 01:00 PM'] },
        { branchId: kattakadaBranch._id, days: ['Fri'], timeSlots: ['10:00 AM - 03:00 PM'] },
        { branchId: virtualBranch._id, days: ['Sat'], timeSlots: ['05:00 PM - 07:00 PM'] }
      ],
      specialties: ['Preventive Wellness', 'Stress & Insomnia Care', 'Tech Ergonomic Care', 'General Medicine'],
      languagesSpoken: ['Malayalam', 'English', 'Hindi', 'Tamil'],
      sortOrder: 7,
      isDirector: false,
      isFounder: false,
      isPopular: false,
      isFeatured: false,
      status: 'ACTIVE',
    });

    const doctorDipu = await Doctor.create({
      name: 'Dr. Dipu Sukumar',
      slug: 'dr-dipu-sukumar',
      designation: 'Consultant Physician & Panchakarma Research Scholar',
      qualifications: 'BAMS, MD (Panchakarma)',
      experienceYears: 15,
      experienceText: '15+ Years Research & Clinical Care',
      departmentId: deptPanchakarma._id,
      assignedBranchIds: [kattakadaBranch._id, ernakulamBranch._id, kowdiarBranch._id, virtualBranch._id],
      branchNames: ['Kattakada Main Hospital', 'Ernakulam Centre', 'Kowdiar Centre', 'Global Teleconsultation'],
      consultationType: 'In-Person & Research OP',
      consultationModes: ['In-Person OPD Consultation', 'Video Teleconsultation', 'Panchakarma Trial Evaluation', 'Clinical Protocol Counseling'],
      patientsCount: '11,000+',
      credentials: ['MD in Panchakarma', 'Published Author in Evidence-Based Ayurveda', 'Senior Researcher at Susrutha Institute', 'Member of International Society for Ayurvedic Research'],
      bio: 'Dr. Dipu Sukumar leads clinical research in Panchakarma protocols for degenerative spinal disc disorders and metabolic detoxification.',
      photo: '/uploads/dr_dipu_sukumar.webp',
      photoUrl: '/uploads/dr_dipu_sukumar.webp',
      rating: 4.91,
      reviewCount: 175,
      quote: 'Evidence-based Panchakarma bridges ancient wisdom with modern medical science.',
      consultationFee: 400,
      availability: [
        { branchId: kattakadaBranch._id, days: ['Tue', 'Thu'], timeSlots: ['10:00 AM - 03:00 PM'] },
        { branchId: ernakulamBranch._id, days: ['Mon', 'Wed'], timeSlots: ['09:00 AM - 01:00 PM'] },
        { branchId: kowdiarBranch._id, days: ['Fri'], timeSlots: ['02:00 PM - 06:00 PM'] },
        { branchId: virtualBranch._id, days: ['Sat'], timeSlots: ['06:00 PM - 08:00 PM'] }
      ],
      specialties: ['Panchakarma Research', 'Degenerative Joint Care', 'Detox Protocols', 'Spine Rehabilitation'],
      languagesSpoken: ['Malayalam', 'English', 'Hindi', 'Tamil'],
      sortOrder: 8,
      isDirector: false,
      isFounder: false,
      isPopular: true,
      isFeatured: true,
      status: 'ACTIVE',
    });

    const doctorKaveri = await Doctor.create({
      name: 'Dr. Kaveri S.',
      slug: 'dr-kaveri-s',
      designation: 'Consultant Gynaecologist & Maternal Care Specialist',
      qualifications: 'BAMS, MS (Ayurveda)',
      experienceYears: 9,
      experienceText: '9+ Years Experience',
      departmentId: deptWomen._id,
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, ernakulamBranch._id, virtualBranch._id],
      branchNames: ['Kattakada Main Hospital', 'Kowdiar Centre', 'Ernakulam Centre', 'Global Teleconsultation'],
      consultationType: 'In-Person & Prenatal Care',
      consultationModes: ['In-Person OPD Consultation', 'Video Teleconsultation', 'Post-Natal Home Care Review', 'Fertility Counseling'],
      patientsCount: '6,200+',
      credentials: ['MS in Prasoothi Tantra', 'Certified Post-Natal Care Specialist', 'Lactation & Newborn Care Consultant', 'Senior Gynaecology Associate at Susrutha'],
      bio: 'Dr. Kaveri S. specializes in Prasava Raksha (post-natal care), lactation enhancement, and female reproductive health.',
      photo: '/uploads/dr_kaveri.webp',
      photoUrl: '/uploads/dr_kaveri.webp',
      rating: 4.89,
      reviewCount: 130,
      quote: 'Caring for mothers during post-natal healing ensures lifelong vitality.',
      consultationFee: 350,
      availability: [
        { branchId: kattakadaBranch._id, days: ['Mon', 'Wed', 'Sat'], timeSlots: ['09:00 AM - 02:00 PM'] },
        { branchId: kowdiarBranch._id, days: ['Tue', 'Thu'], timeSlots: ['03:00 PM - 06:00 PM'] },
        { branchId: ernakulamBranch._id, days: ['Fri'], timeSlots: ['10:00 AM - 02:00 PM'] },
        { branchId: virtualBranch._id, days: ['Sun'], timeSlots: ['04:00 PM - 06:00 PM'] }
      ],
      specialties: ['Post Natal Prasava Raksha', 'Lactation Care', 'Female Wellness', 'Uttara Basti Care'],
      languagesSpoken: ['Malayalam', 'English', 'Tamil', 'Hindi'],
      sortOrder: 9,
      isDirector: false,
      isFounder: false,
      isPopular: false,
      isFeatured: false,
      status: 'ACTIVE',
    });

    const doctorAnoop = await Doctor.create({
      name: 'Dr. Anoop Nair',
      slug: 'dr-anoop-nair',
      designation: 'Consultant Shalakya Specialist (Eye & ENT)',
      qualifications: 'BAMS, MS (Shalakya Tantra)',
      experienceYears: 14,
      experienceText: '14+ Years in Shalakya Care',
      departmentId: deptGenMed._id,
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, technoparkBranch._id, virtualBranch._id],
      branchNames: ['Kattakada Main Hospital', 'Kowdiar Centre', 'Technopark Clinic', 'Global Teleconsultation'],
      consultationType: 'In-Person Eye & ENT OP',
      consultationModes: ['In-Person OPD Consultation', 'Video Teleconsultation', 'Screen Eye Strain Review', 'Kriya Kalpa Consultation'],
      patientsCount: '8,800+',
      credentials: ['MS Shalakya Tantra', 'Kriya Kalpa & Eye Care Expert', 'Member of All India Ayurvedic ENT Association', 'Pioneer in Nethra Tarpana Protocols'],
      bio: 'Dr. Anoop Nair is an expert in Shalakya Tantra, offering specialized Nethra Tarpana, Akshi Sekam, and ENT treatments for refractive errors, dry eyes, and sinusitis.',
      photo: '/uploads/dr_priyanka.webp',
      photoUrl: '/uploads/dr_priyanka.webp',
      rating: 4.86,
      reviewCount: 115,
      quote: 'Preserving sensory acuity through classical Shalakya Kriya Kalpa.',
      consultationFee: 350,
      availability: [
        { branchId: kowdiarBranch._id, days: ['Tue', 'Thu'], timeSlots: ['09:00 AM - 01:00 PM'] },
        { branchId: kattakadaBranch._id, days: ['Mon', 'Wed'], timeSlots: ['02:00 PM - 06:00 PM'] },
        { branchId: technoparkBranch._id, days: ['Fri'], timeSlots: ['10:00 AM - 02:00 PM'] },
        { branchId: virtualBranch._id, days: ['Sat'], timeSlots: ['05:00 PM - 07:00 PM'] }
      ],
      specialties: ['Ayurvedic Eye Care (Nethra Tarpana)', 'ENT & Sinusitis Care', 'Headache Management', 'Shalakya Kriya Kalpa'],
      languagesSpoken: ['Malayalam', 'English', 'Hindi', 'Tamil'],
      sortOrder: 10,
      isDirector: false,
      isFounder: false,
      isPopular: false,
      isFeatured: false,
      status: 'ACTIVE',
    });

    const doctorReshma = await Doctor.create({
      name: 'Dr. Reshma V.',
      slug: 'dr-reshma-v',
      designation: 'Consultant Dermatologist & Skin Specialist',
      qualifications: 'BAMS, MD (Ayurveda)',
      experienceYears: 8,
      experienceText: '8+ Years Dermatology Experience',
      departmentId: deptGenMed._id,
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, ernakulamBranch._id, virtualBranch._id],
      branchNames: ['Kattakada Main Hospital', 'Kowdiar Centre', 'Ernakulam Centre', 'Global Teleconsultation'],
      consultationType: 'In-Person & Skin OP',
      consultationModes: ['In-Person OPD Consultation', 'Video Teleconsultation', 'Takradhara Skin Evaluation', 'Blood Detox Review'],
      patientsCount: '5,800+',
      credentials: ['MD in Ayurvedic Dermatology', 'Certified Skin & Psoriasis Specialist', 'Member of Indian Ayurvedic Dermatology Society', 'Lead Practitioner in Raktamokshana Therapy'],
      bio: 'Dr. Reshma V. specializes in chronic skin ailments including Psoriasis, Eczema, Acne, and Allergic Dermatitis using Takradhara and Raktamokshana therapies.',
      photo: '/uploads/dr_nithya.webp',
      photoUrl: '/uploads/dr_nithya.webp',
      rating: 4.87,
      reviewCount: 90,
      quote: 'Skin health reflects internal blood purity and digestive strength.',
      consultationFee: 350,
      availability: [
        { branchId: kattakadaBranch._id, days: ['Wed', 'Fri'], timeSlots: ['01:00 PM - 05:00 PM'] },
        { branchId: kowdiarBranch._id, days: ['Mon', 'Thu'], timeSlots: ['09:00 AM - 01:00 PM'] },
        { branchId: ernakulamBranch._id, days: ['Sat'], timeSlots: ['11:00 AM - 03:00 PM'] },
        { branchId: virtualBranch._id, days: ['Sun'], timeSlots: ['06:00 PM - 08:00 PM'] }
      ],
      specialties: ['Psoriasis & Eczema Care', 'Raktamokshana Detox', 'Herbal Skincare', 'Takradhara Therapy'],
      languagesSpoken: ['Malayalam', 'English', 'Hindi', 'Tamil'],
      sortOrder: 11,
      isDirector: false,
      isFounder: false,
      isPopular: false,
      isFeatured: false,
      status: 'ACTIVE',
    });

    const doctorBiju = await Doctor.create({
      name: 'Dr. Biju Kumar',
      slug: 'dr-biju-kumar',
      designation: 'Senior Consultant Neuro Rehabilitation Specialist',
      qualifications: 'BAMS, MD (Kayachikitsa)',
      experienceYears: 18,
      experienceText: '18+ Years Experience',
      departmentId: deptNeuro._id,
      assignedBranchIds: [kattakadaBranch._id, ernakulamBranch._id, kowdiarBranch._id, virtualBranch._id],
      branchNames: ['Kattakada Main Hospital', 'Ernakulam Centre', 'Kowdiar Centre', 'Global Teleconsultation'],
      consultationType: 'In-Person & Inpatient Rehab',
      consultationModes: ['In-Person OPD Consultation', 'Inpatient Ward Rehab Review', 'Video Teleconsultation', 'Motor Disability Counseling'],
      patientsCount: '12,500+',
      credentials: ['MD Kayachikitsa', 'Neurological Disability Rehab Specialist', 'Senior Fellow in Stroke & Paralysis Care', 'Member of Neurological Society of Ayurveda'],
      bio: 'Dr. Biju Kumar oversees stroke recovery, paralyzed limb rehabilitation, and neuromuscular therapies at Susrutha Kattakada Inpatient Hospital.',
      photo: '/uploads/dr_krishnakumar.webp',
      photoUrl: '/uploads/dr_krishnakumar.webp',
      rating: 4.93,
      reviewCount: 205,
      quote: 'Regaining independence after stroke through intensive Marma & Panchakarma rehab.',
      consultationFee: 450,
      availability: [
        { branchId: kattakadaBranch._id, days: ['Mon', 'Tue', 'Thu', 'Fri'], timeSlots: ['10:00 AM - 04:00 PM'] },
        { branchId: ernakulamBranch._id, days: ['Wed'], timeSlots: ['09:00 AM - 02:00 PM'] },
        { branchId: kowdiarBranch._id, days: ['Sat'], timeSlots: ['02:00 PM - 06:00 PM'] },
        { branchId: virtualBranch._id, days: ['Sun'], timeSlots: ['05:00 PM - 07:00 PM'] }
      ],
      specialties: ['Stroke Recovery', 'Motor Neuron Rehab', 'Njavarakizhi & Pizhichil Therapy', 'Pakshaghata Care'],
      languagesSpoken: ['Malayalam', 'English', 'Hindi', 'Tamil'],
      sortOrder: 12,
      isDirector: false,
      isFounder: false,
      isPopular: true,
      isFeatured: true,
      status: 'ACTIVE',
    });

    // ==========================================
    // 5. ALL TREATMENTS (15 AUTHENTIC PROCEDURES)
    // ==========================================
    console.log('5. Seeding All 15 Authentic Ayurvedic Treatments with Full CMS Fields...');
    const txElakizhi = await Treatment.create({
      title: 'Elakizhi (Herbal Leaf Bundle Fomentation)',
      slug: 'elakizhi',
      category: 'Kizhi',
      malayalam: 'ഇലക്കിഴി',
      badge: 'Spine & Joint Special',
      iconType: 'kizhi',
      shortDescription: 'Therapeutic fomentation using warm cotton boluses packed with chopped medicinal leaves fried in herbal thailams to relieve joint stiffness and muscle spasms.',
      fullDescription: 'Elakizhi (Patra Pinda Sweda) is an authentic Kerala Ayurvedic therapy where fresh medicinal leaves such as Arka, Eranda, Nirgundi, and Chincha are finely chopped, fried in specific herbal oils with garlic, lemon, and coconut, and tied into linen boluses.\n\nThese warm pouches are rhythmically applied across the body in seven classical postures. This intensive sudation process opens skin pores, improves local blood circulation, flushes neuromuscular toxins, and provides profound relief from inflammatory joint disorders, cervical spondylosis, lumbar spasms, and sciatica.',
      coverImage: '/uploads/tx_elakizhi.png',
      galleryImages: ['/uploads/tx_elakizhi.png', '/uploads/opt_spine_joint.jpg', '/uploads/dept_joint.webp', '/uploads/treatment-njavarakizhi.webp'],
      durationMinutes: 60,
      recommendedDays: 7,
      indications: [
        { title: 'Cervical & Lumbar Spondylosis', subtitle: 'Relieves disc compression and vertebral stiffness' },
        { title: 'Sciatica & Low Back Pain', subtitle: 'Subdues nerve pain along lower limbs and sciatic tract' },
        { title: 'Rheumatoid & Osteoarthritis', subtitle: 'Reduces joint swelling, effusion, and morning stiffness' },
        { title: 'Post-Traumatic Muscle Spasms', subtitle: 'Relaxes rigid muscular contractions and deep tissue rigidity' }
      ],
      benefits: [
        { title: 'Rapid Pain Relief', text: 'Subdues acute and chronic musculoskeletal pain through herbal hyperthermia.', image: '/uploads/tx_elakizhi.png' },
        { title: 'Reduces Swelling & Inflammation', text: 'Herbal alkaloids absorb through skin layers to reduce tissue edema.', image: '/uploads/treatment-herbal-medicine.webp' },
        { title: 'Enhances Joint Flexibility', text: 'Lubricates joint capsular tissues and restores comfortable range of motion.', image: '/uploads/banner_holistic_health.jpg' },
        { title: 'Detoxifies Neuromuscular Channels', text: 'Facilitates micro-vascular circulation and metabolic waste elimination.', image: '/uploads/tx_katibasti.png' }
      ],
      contraindications: ['High fever or active systemic infection', 'Open skin wounds or severe eczema at therapy site', 'Pregnancy (abdominal fomentation contraindicated)', 'Severe unmanaged hypertension'],
      procedureSteps: [
        { step: '01', phase: 'Purva Karma (Preparation)', title: 'Herbal Oil Application', detail: 'Warm medicated oil (Dhanwantharam Thailam) is applied over the patient in classical postures.' },
        { step: '02', phase: 'Pradhana Karma (Therapy)', title: 'Rhythmic Leaf Fomentation', detail: 'Warm herbal Kizhi pouches are continuously heated in oil and massaged rhythmically over joints and spine.' },
        { step: '03', phase: 'Paschat Karma (Post Care)', title: 'Herbal Sudation & Rest', detail: 'Patient undergoes gentle steam fomentation followed by 30 minutes quiet rest.' },
        { step: '04', phase: 'Paschat Karma (Cleansing)', title: 'Warm Herbal Shower', detail: 'Body is cleansed with warm water and natural Snana Choornam bath powder.' }
      ],
      preparation: ['Avoid heavy meals 2 hours prior to therapy', 'Hydrate adequately with warm herbal water', 'Inform physician about any sensitive skin allergies', 'Wear comfortable loose cotton hospital attire'],
      aftercare: ['Rest in a warm environment for 30 minutes post-therapy', 'Avoid exposure to cold draft, air conditioning, or cold water', 'Consume light warm Pathya soup or rice gruel', 'Keep treated joint regions covered and protected'],
      safety: ['Supervised by certified BAMS Ayurvedic physicians', 'Discontinued immediately if fever or skin redness develops', 'Sterile fresh herbal leaves prepared daily', 'Temperature monitored continuously by trained therapists'],
      expectations: ['Immediate lightness in joints and relaxation of tight muscles', 'Mild sweating and pleasant skin warmth during and after therapy', 'Progressive reduction in morning joint stiffness over 7 days', 'Deeper sleep quality following evening session'],
      inclusions: ['Fresh organic medicinal leaves & cold-pressed sesame thailam', 'Linen cloth boluses & herbal bath powders', 'Senior therapist care & doctor review', 'Post-therapy herbal bath & consultation'],
      faqs: [
        { question: 'How many days of Elakizhi are usually recommended?', answer: 'A standard course spans 7 to 14 days depending on the severity of joint pain and spondylosis.' },
        { question: 'Is Elakizhi suitable for acute lower back pain?', answer: 'Yes, Elakizhi provides exceptional non-invasive pain relief for acute lumbar strain and sciatica.' },
        { question: 'Are fresh medicinal leaves used for every session?', answer: 'Yes, organic fresh leaves like Arka, Eranda, and Nirgundi are harvested daily.' },
        { question: 'Can elderly patients with joint pain undergo Elakizhi?', answer: 'Absolutly, Elakizhi is a gentle hyperthermic treatment very well tolerated by seniors.' }
      ],
      doctorIds: [doctorKrishnakumar._id, doctorSasidharan._id, doctorVinaya._id, doctorDipu._id],
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, technoparkBranch._id, ernakulamBranch._id],
      isFeatured: true,
      status: 'published',
    });

    const txShirodhara = await Treatment.create({
      title: 'Shirodhara (Warm Herbal Oil Stream Therapy)',
      slug: 'shirodhara',
      category: 'Dhara',
      malayalam: 'ശിരോധാര',
      badge: 'Neuro & Mind Rejuvenation',
      iconType: 'dhara',
      shortDescription: 'A continuous, rhythmic stream of warm medicated herbal oil gently poured over the forehead to calm the nervous system and relieve insomnia.',
      fullDescription: 'Shirodhara is a world-renowned Ayurvedic therapy where a continuous, gentle stream of warm medicated oil, thailam, or herbal decoction is poured over the forehead (the Ajna Chakra / Third Eye region) from a special copper vessel suspended overhead.\n\nThe soothing pendulum motion of the oil stream induces deep alpha brainwave activity, regulating the hypothalamus and central nervous system. Shirodhara is highly effective for chronic stress, insomnia, migraine, hypertension, anxiety disorders, and neurological weakness.',
      coverImage: '/uploads/tx_shirodhara.png',
      galleryImages: ['/uploads/tx_shirodhara.png', '/uploads/banner_holistic_health.jpg', '/uploads/inner_banner01.webp', '/uploads/treatment-sirodhara.webp'],
      durationMinutes: 60,
      recommendedDays: 7,
      indications: [
        { title: 'Insomnia & Sleep Disturbances', subtitle: 'Restores natural circadian rhythm and deep restful sleep' },
        { title: 'Anxiety, Stress & Burnout', subtitle: 'Calms hyperactive nervous system and mental fatigue' },
        { title: 'Migraine & Tension Headaches', subtitle: 'Relieves intracranial pressure and vascular spasms' },
        { title: 'Hypertension & Memory Loss', subtitle: 'Promotes neuro-protection and emotional tranquility' }
      ],
      benefits: [
        { title: 'Deep Central Nervous System Relaxation', text: 'Triggers parasympathetic nervous system response to reduce cortisol.', image: '/uploads/tx_shirodhara.png' },
        { title: 'Cures Insomnia & Restores Sleep', text: 'Encourages natural melatonin synthesis for restorative rest.', image: '/uploads/banner_holistic_health.jpg' },
        { title: 'Relieves Migraine & Head Tension', text: 'Smooths vascular spasms and tension in cranial nerves.', image: '/uploads/treatment-herbal-medicine.webp' },
        { title: 'Enhances Cognitive Focus & Mental Clarity', text: 'Promotes mental alertness, memory retention, and inner calm.', image: '/uploads/inner_banner01.webp' }
      ],
      contraindications: ['Acute head injury or open scalp lesion', 'High fever or severe nasal congestion', 'Third trimester of pregnancy', 'Severe intoxication or delirium'],
      procedureSteps: [
        { step: '01', phase: 'Purva Karma', title: 'Head & Shoulder Massage', detail: 'Gentle warm oil massage over head, neck, and shoulders to release upper body tension.' },
        { step: '02', phase: 'Pradhana Karma', title: 'Continuous Dhara Stream', detail: 'Warm medicated oil is continuously poured over the forehead in an oscillating pattern for 45 minutes.' },
        { step: '03', phase: 'Paschat Karma', title: 'Scalp & Hair Care', detail: 'Scalp is gently wiped and massaged to ensure optimal herb absorption.' },
        { step: '04', phase: 'Paschat Karma', title: 'Towel Wrap & Herbal Wash', detail: 'Scalp is cleansed with warm herbal kashayam and dried in a quiet room.' }
      ],
      preparation: ['Wash hair prior to therapy with mild herbal shampoo', 'Wear comfortable loose cotton clothing', 'Avoid heavy meals 1 hour before session', 'Inform doctor of any neck or spine movement restrictions'],
      aftercare: ['Keep head covered and protected from wind', 'Avoid washing hair with cold water immediately', 'Avoid screen time or heavy mental strain post-session', 'Drink warm herbal tea and rest in dim lighting'],
      safety: ['Physician prescribed temperature control', 'Sterile copper vessel cleaned daily', 'Ear protection cotton plugs provided during stream', 'Monitored continuously by experienced Vaidyas'],
      expectations: ['Profound mental clarity, calmness, and pleasant sleepiness post-procedure', 'Reduction in racing thoughts and anxiety', 'Sustained relief from chronic tension headaches', 'Improvement in nightly sleep duration'],
      inclusions: ['Customized medicated thailam (Kheerabala / Chandanadi)', 'Copper Shirodhara apparatus & skilled therapist care', 'Pre-dhara head massage & post-dhara scalp wash', 'Physician pre and post procedure assessment'],
      faqs: [
        { question: 'What oil is used for Shirodhara?', answer: 'Medicated thailams like Kheerabala, Chandanadi, or Brahmi oils are chosen based on individual Prakriti.' },
        { question: 'Can Shirodhara treat chronic migraine?', answer: 'Yes, 7 to 14 sessions of Shirodhara significantly reduce frequency and severity of migraine attacks.' },
        { question: 'Is Shirodhara suitable for anxiety and sleep issues?', answer: 'Absolutly, Shirodhara is one of Ayurveda’s most potent therapies for anxiety and insomnia.' },
        { question: 'Can I go back to work right after a Shirodhara session?', answer: 'We advise relaxing for at least 1 hour after therapy to let the central nervous system soak in the calm.' }
      ],
      doctorIds: [doctorKrishnakumar._id, doctorPriyanka._id, doctorNithya._id, doctorDipu._id],
      assignedBranchIds: allBranchIds,
      isFeatured: true,
      status: 'published',
    });

    const txKatiBasti = await Treatment.create({
      title: 'Kati Basti (Lumbar Oil Pooling Therapy)',
      slug: 'kati-basti',
      category: 'Basti',
      malayalam: 'കടിവസ്തി',
      badge: 'Spine & Sciatica Special',
      iconType: 'basti',
      shortDescription: 'A specialized localized treatment where warm medicated oil is retained inside a dam on the lower back to deeply nourish lumbar discs and relieve nerve pain.',
      fullDescription: 'Kati Basti is an effective localized Ayurvedic therapy for lumbosacral spinal ailments. A dam made of herbal black gram dough is positioned securely over the lumbosacral region of the spine, and warm herbal thailam (such as Sahacharadi or Mahanarayana Thailam) is poured into the reservoir and maintained at a constant temperature.\n\nThe deep thermal penetration of herbal oil lubricates the intervertebral discs, reverses disc degeneration, reduces nerve root compression in Sciatica, and strengthens lumbar spinal ligaments.',
      coverImage: '/uploads/tx_katibasti.png',
      galleryImages: ['/uploads/tx_katibasti.png', '/uploads/opt_spine_joint.jpg', '/uploads/dept_joint.webp', '/uploads/treatment-kati-vasti.webp'],
      durationMinutes: 45,
      recommendedDays: 7,
      indications: [
        { title: 'Sciatica & Disc Bulge', subtitle: 'Relieves nerve pinching and lower limb radiation' },
        { title: 'Lumbar Spondylosis', subtitle: 'Nourishes dry, degenerated intervertebral discs' },
        { title: 'Chronic Lower Back Pain', subtitle: 'Strengthens back muscles and sacral ligaments' },
        { title: 'Postural Lumbar Strain', subtitle: 'Relieves rigid lumbar muscular stiffness from desk work' }
      ],
      benefits: [
        { title: 'Deep Lumbar Disc Lubrication', text: 'Restores intervertebral hydration and disc height.', image: '/uploads/tx_katibasti.png' },
        { title: 'Nerve Root Compression Relief', text: 'Subdues Sciatic nerve irritation and burning sensations.', image: '/uploads/opt_spine_joint.jpg' },
        { title: 'Strengthens Lumbar Ligaments', text: 'Protects lumbosacral spine against future disc herniation.', image: '/uploads/dept_joint.webp' },
        { title: 'Relieves Lumbar Muscular Spasms', text: 'Relaxes rigid erector spinae muscles for painless bending.', image: '/uploads/treatment-kati-vasti.webp' }
      ],
      contraindications: ['Open spinal wounds or skin infection', 'High systemic fever', 'Severe spinal fracture requiring acute immobilization', 'Third trimester pregnancy'],
      procedureSteps: [
        { step: '01', phase: 'Purva Karma', title: 'Dough Ring Placement', detail: 'Black gram flour dough ring is leak-proofed over the lumbosacral region.' },
        { step: '02', phase: 'Pradhana Karma', title: 'Oil Pooling', detail: 'Warm medicated thailam is poured into the ring and refreshed continuously for 35 minutes.' },
        { step: '03', phase: 'Paschat Karma', title: 'Oil Drainage & Massage', detail: 'Medicated oil is carefully drained and lower back is massaged gently.' },
        { step: '04', phase: 'Paschat Karma', title: 'Warm Steam Fomentation', detail: 'Lumbosacral area receives herbal steam fomentation for enhanced oil absorption.' }
      ],
      preparation: ['Empty bladder prior to treatment', 'Wear loose pants or hospital gown', 'Avoid heavy meals 1 hour before procedure', 'Inform doctor of any skin allergies to black gram dough'],
      aftercare: ['Avoid heavy lifting or sudden bending', 'Keep lower back warm and protected from cold drafts', 'Apply doctor prescribed lumbar herbal liniment', 'Perform mild stretching exercises as advised'],
      safety: ['Physician inspected dough seal', 'Controlled oil temperature check every 3 minutes', 'Pure cold-pressed herbal thailams used', 'Performed by certified spine therapists'],
      expectations: ['Marked reduction in lower back stiffness', 'Painless standing and bending mobility within 3-5 sessions', 'Decreased radiating leg numbness', 'Long-term lumbar spine stabilization'],
      inclusions: ['Medicated Dhanwantharam / Sahacharadi oil', 'Herbal dough ring & warm fomentation', 'Pre and post procedure lumbar massage', 'Consultant Vaidya daily review'],
      faqs: [
        { question: 'Is Kati Basti painful?', answer: 'No, Kati Basti is a soothing, warm, and deeply relaxing procedure.' },
        { question: 'How many days of Kati Basti are recommended for Sciatica?', answer: 'A 7 to 14 day course provides comprehensive disc hydration and nerve pain relief.' },
        { question: 'Can Kati Basti cure disc bulge without surgery?', answer: 'Yes, in majority of L4-L5 disc protrusion cases, Kati Basti prevents surgical intervention.' },
        { question: 'Can Kati Basti be combined with Elakizhi?', answer: 'Yes, combining Kati Basti with Elakizhi provides superior results for spinal spondylosis.' }
      ],
      doctorIds: [doctorKrishnakumar._id, doctorVinaya._id, doctorSasidharan._id, doctorDipu._id],
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, technoparkBranch._id, ernakulamBranch._id],
      isFeatured: true,
      status: 'published',
    });

    const txAbhyangam = await Treatment.create({
      title: 'Abhyangam (Full Body Synchronized Massage)',
      slug: 'abhyangam',
      category: 'Panchakarma',
      malayalam: 'അഭ്യംഗം',
      badge: 'Classical Body Detox',
      iconType: 'panchakarma',
      shortDescription: 'Full body warm herbal oil massage performed in 7 classical postures to boost blood circulation, flush toxins, and relieve neuromuscular stress.',
      fullDescription: 'Abhyangam is the foundation of classical Panchakarma care. Warm medicated thailam tailored to the patient’s dosha is rhythmically massaged into the body in seven classical postures by two trained therapists working in synchronization.\n\nAbhyangam deeply saturates the skin and muscular tissue (Dhatu), promoting lymphatic drainage, releasing joint stiffness, and delaying premature aging.',
      coverImage: '/uploads/treatment-panchakarma.webp',
      galleryImages: ['/uploads/treatment-panchakarma.webp', '/uploads/facility_fac.webp', '/uploads/banner_holistic_health.jpg', '/uploads/dept_kaya.webp'],
      durationMinutes: 60,
      recommendedDays: 7,
      indications: [
        { title: 'General Body Fatigue & Stress', subtitle: 'Rejuvenates tired muscles and flushes accumulated metabolic toxins' },
        { title: 'Vata Imbalance & Joint Stiffness', subtitle: 'Lubricates joints and improves general physical mobility' },
        { title: 'Dry Skin & Poor Circulation', subtitle: 'Nourishes cutaneous tissues and improves peripheral capillary blood flow' },
        { title: 'Insomnia & Nervous Tension', subtitle: 'Soothes nervous system and promotes restorative sleep' }
      ],
      benefits: [
        { title: 'Flushes Neuromuscular Toxins', text: 'Improves blood and lymphatic circulation throughout body tissues.', image: '/uploads/treatment-panchakarma.webp' },
        { title: 'Enhances Skin Rejuvenation', text: 'Nourishes dry skin and improves skin tone.', image: '/uploads/treatment-herbal-medicine.webp' },
        { title: 'Promotes Deep Muscular Relaxation', text: 'Eases muscular tightness, cramps, and chronic fatigue.', image: '/uploads/facility_fac.webp' },
        { title: 'Balances Vata & Delays Aging', text: 'Improves tissue longevity, immune strength, and metabolic vigor.', image: '/uploads/banner_holistic_health.jpg' }
      ],
      contraindications: ['Indigestion or acute fever', 'Severe skin infections or weeping eczema', 'First trimester of pregnancy', 'Acute inflammatory joint swelling'],
      procedureSteps: [
        { step: '01', phase: 'Purva Karma', title: 'Head & Body Anointing', detail: 'Warm dosha-specific medicated oil is applied over head and body.' },
        { step: '02', phase: 'Pradhana Karma', title: 'Seven Posture Abhyanga', detail: 'Synchronized massage in 7 classical body postures by two trained therapists.' },
        { step: '03', phase: 'Paschat Karma', title: 'Herbal Swedana', detail: 'Patient undergoes warm herbal steam bath chamber session for 15 minutes.' },
        { step: '04', phase: 'Paschat Karma', title: 'Herbal Bath Cleansing', detail: 'Body oil is cleansed using warm water and natural herbal bath choornam.' }
      ],
      preparation: ['Avoid heavy meals 2 hours before massage', 'Inform therapist of any active skin allergies or tender pain points', 'Wear loose cotton clothing', 'Hydrate adequately with warm boiled water'],
      aftercare: ['Take 30 minutes rest post therapy', 'Avoid direct cold wind or fan exposure', 'Bathe with warm water only', 'Eat warm light Pathya food'],
      safety: ['Dosha specific medicated thailams', 'Certified male and female therapists', 'Private temperature-controlled rooms', 'Supervised by senior BAMS physicians'],
      expectations: ['Profound lightness of body and muscular relaxation', 'Soft, well-nourished skin texture', 'Relief from generalized body aches', 'Enhanced mental calm and restful night sleep'],
      inclusions: ['Medicated sesame thailams (Dhanwantharam / Mahanarayana)', 'Synchronized therapist pair care', 'Herbal steam bath session', 'Post-therapy herbal bath powder'],
      faqs: [
        { question: 'How long does Abhyangam take?', answer: 'Approximately 60 minutes massage followed by 15 mins steam bath.' },
        { question: 'Why is Abhyangam done in 7 postures?', answer: 'The 7 postures ensure every muscle group and joint plane receives equal oil saturation.' },
        { question: 'Is Abhyangam good for daily wellness?', answer: 'Yes, classical Ayurveda recommends daily Abhyanga for health preservation.' },
        { question: 'Are therapists assigned according to gender?', answer: 'Yes, female therapists attend to female patients and male therapists to male patients.' }
      ],
      doctorIds: [doctorKrishnakumar._id, doctorPriyanka._id, doctorRoopasree._id, doctorVinaya._id],
      assignedBranchIds: allBranchIds,
      isFeatured: true,
      status: 'published',
    });

    const txNjavarakizhi = await Treatment.create({
      title: 'Njavarakizhi (Rice Bolus Rejuvenation Fomentation)',
      slug: 'njavarakizhi',
      category: 'Kizhi',
      malayalam: 'ഞവരക്കിഴി',
      badge: 'Neuromuscular Rejuvenation',
      iconType: 'kizhi',
      shortDescription: 'Nourishing fomentation using boluses filled with special Njavara rice cooked in milk and herbal decoctions for muscle wasting and weakness.',
      fullDescription: 'Njavarakizhi (Shashtika Sali Pinda Sweda) is a luxury Kerala Ayurvedic therapy where medicinal Njavara rice is cooked in cow milk and Kurunthotti herbal decoction. The warm rice boluses are rhythmically massaged over the entire body.\n\nIt is exceptionally effective for muscle dystrophy, paralytic rehabilitation, joint degeneration, and skin polishing.',
      coverImage: '/uploads/treatment-njavarakizhi.webp',
      galleryImages: ['/uploads/treatment-njavarakizhi.webp', '/uploads/dept_stroke.webp', '/uploads/tx_elakizhi.png', '/uploads/opt_spine_joint.jpg'],
      durationMinutes: 60,
      recommendedDays: 14,
      indications: [
        { title: 'Muscle Atrophy & Paralysis', subtitle: 'Nourishes emaciated muscle tissue and restores motor strength' },
        { title: 'Post-Stroke Hemiplegia', subtitle: 'Retrains damaged neuromuscular pathways and limb mobility' },
        { title: 'Degenerative Joint Osteoarthritis', subtitle: 'Lubricates worn joint capsular structures' },
        { title: 'General Body Debility & Aging', subtitle: 'Rejuvenates Dhatus and improves overall bodily vigor' }
      ],
      benefits: [
        { title: 'Rebuilds Muscle Tone & Vigor', text: 'Nourishes emaciated muscles and restores motor strength.', image: '/uploads/treatment-njavarakizhi.webp' },
        { title: 'Deep Neuromuscular Repair', text: 'Stimulates peripheral nerve endings in paralyzed limbs.', image: '/uploads/dept_stroke.webp' },
        { title: 'Enhances Skin Radiance & Texture', text: 'Polishes cutaneous layers with rich rice amino acids and milk lipids.', image: '/uploads/tx_elakizhi.png' },
        { title: 'Delays Degenerative Aging', text: 'Acts as a potent Rasayana for muscle and connective tissue.', image: '/uploads/opt_spine_joint.jpg' }
      ],
      contraindications: ['High acute fever', 'Severe Kapha congestion or obesity', 'Active skin infection or open wounds', 'Acute indigestion (Ama state)'],
      procedureSteps: [
        { step: '01', phase: 'Purva Karma', title: 'Pre-Kizhi Oil Massage', detail: 'Light abhyanga with medicated oil prior to rice bolus massage.' },
        { step: '02', phase: 'Pradhana Karma', title: 'Njavara Rice Fomentation', detail: 'Warm Njavara rice boluses dipped in herbal milk are applied over body.' },
        { step: '03', phase: 'Paschat Karma', title: 'Rice Paste Scraping', detail: 'Therapeutic rice paste is gently scraped off skin using palm leaves or towels.' },
        { step: '04', phase: 'Paschat Karma', title: 'Warm Herbal Bath', detail: 'Body is washed with warm herbal kashayam water.' }
      ],
      preparation: ['Wear comfortable loose clothing', 'Avoid heavy meals before session', 'Inform doctor of any lactose or milk allergies', 'Hydrate with warm herbal water'],
      aftercare: ['Rest indoors in draft-free environment', 'Avoid cold drinks or chilled food', 'Follow doctor prescribed muscle-building diet', 'Apply post-treatment herbal lotion'],
      safety: ['Authentic organic 60-day Njavara rice used', 'Prepared fresh for every session with pure cow milk', 'Temperature checked before skin contact', 'Physician supervised rehab protocol'],
      expectations: ['Visible improvement in muscle mass and limb power over 14 days', 'Restoration of joint flexibility', 'Smooth, glowing skin texture', 'Sustained energy and reduced physical fatigue'],
      inclusions: ['Medicinal Njavara rice, fresh milk & herbal kashayams', 'Pair of trained therapists', 'Pre-kizhi oil & post-kizhi herbal bath', 'Vaidya daily progress monitoring'],
      faqs: [
        { question: 'Is Njavarakizhi good for stroke rehab?', answer: 'Yes, it is the primary therapy for muscle wasting and paralysis rehabilitation.' },
        { question: 'What makes Njavara rice special?', answer: 'Njavara is a rare 60-day Kerala medicinal rice rich in specific muscle-building amino acids.' },
        { question: 'How many days of Njavarakizhi are needed for muscle wasting?', answer: 'A 14 to 21 day consecutive course provides optimal muscle nourishment.' },
        { question: 'Is Njavarakizhi suitable for children with muscle weakness?', answer: 'Yes, under doctor supervision, it is safe and highly beneficial for pediatric muscular debility.' }
      ],
      doctorIds: [doctorKrishnakumar._id, doctorRoopasree._id, doctorBiju._id, doctorVinaya._id],
      assignedBranchIds: [kattakadaBranch._id, ernakulamBranch._id, kowdiarBranch._id, virtualBranch._id],
      isFeatured: true,
      status: 'published',
    });

    const txJanuBasti = await Treatment.create({
      title: 'Janu Basti (Knee Joint Reservoir Therapy)',
      slug: 'janu-basti',
      category: 'Basti',
      malayalam: 'ജാനുവസ്തി',
      badge: 'Knee Care Special',
      iconType: 'basti',
      shortDescription: 'Warm medicated oil pool over the knee caps for osteoarthritis and joint cartilage degeneration.',
      fullDescription: 'Janu Basti is a specialized localized oil pooling therapy applied directly over the knee joints to rebuild knee cartilage and synovial fluid.',
      coverImage: '/uploads/opt_spine_joint.jpg',
      galleryImages: ['/uploads/opt_spine_joint.jpg', '/uploads/dept_rheumatology.webp', '/uploads/dept_joint.webp', '/uploads/treatment-kati-vasti.webp'],
      durationMinutes: 45,
      recommendedDays: 7,
      indications: [
        { title: 'Knee Osteoarthritis', subtitle: 'Relieves grinding knee joint pain and cartilage wear' },
        { title: 'Patellar Tendonitis', subtitle: 'Subdues tendon inflammation around knee cap' },
        { title: 'Knee Ligament Strain', subtitle: 'Strengthens collateral and cruciate ligaments' },
        { title: 'Age-Related Joint Stiffness', subtitle: 'Restores knee joint bending range of motion' }
      ],
      benefits: [
        { title: 'Rebuilds Synovial Fluid', text: 'Reduces joint friction and pain during walking.', image: '/uploads/opt_spine_joint.jpg' },
        { title: 'Nourishes Knee Cartilage', text: 'Delivers deep lipid soluble herbal nourishment to articular caps.', image: '/uploads/dept_rheumatology.webp' },
        { title: 'Relieves Knee Crepitus & Swelling', text: 'Subdues painful grinding sounds and inflammation.', image: '/uploads/dept_joint.webp' },
        { title: 'Prevents Premature Knee Replacement', text: 'Saves joint cartilage in early to moderate arthritis stages.', image: '/uploads/treatment-kati-vasti.webp' }
      ],
      contraindications: ['Acute knee fracture or open joint trauma', 'Severe septic arthritis with active infection', 'High fever', 'Severe skin eczema around knees'],
      procedureSteps: [
        { step: '01', phase: 'Purva Karma', title: 'Dough Placement', detail: 'Black gram dough ring constructed leak-proof around knee caps.' },
        { step: '02', phase: 'Pradhana Karma', title: 'Warm Oil Reservoir', detail: 'Warm medicated thailam poured and refreshed for 35 minutes.' },
        { step: '03', phase: 'Paschat Karma', title: 'Knee Joint Massage', detail: 'Gentle circular massage around knee joint after oil removal.' },
        { step: '04', phase: 'Paschat Karma', title: 'Herbal Steam Fomentation', detail: 'Knees receive warm herbal steam fomentation.' }
      ],
      preparation: ['Clean skin surface around knees', 'Wear comfortable shorts or loose trousers', 'Avoid heavy meals before session', 'Inform doctor of any past knee surgery'],
      aftercare: ['Keep knees warm and protected from cold breeze', 'Avoid climbing steep stairs immediately post session', 'Apply doctor prescribed knee liniment', 'Perform mild quadriceps strengthening exercises'],
      safety: ['Temperature checked every 3 minutes', 'Leak-proof herbal dough barrier', 'Pure cold-pressed herbal thailams', 'Physician reviewed joint mobility'],
      expectations: ['Smoother knee joint bending within 3 sessions', 'Reduction in crepitus grinding sounds', 'Pain-free short distance walking', 'Reduced dependence on painkiller tablets'],
      inclusions: ['Specialized knee thailam (Murivenna / Kheerabala)', 'Herbal dough ring & warm fomentation', 'Pre and post knee massage', 'Vaidya consultation review'],
      faqs: [
        { question: 'Does Janu Basti help avoid knee replacement?', answer: 'In early to moderate stages, Janu Basti delays or prevents surgery.' },
        { question: 'How many days of Janu Basti are needed for knee pain?', answer: 'A 7 to 14 day course yields optimal cartilage nourishment and pain relief.' },
        { question: 'Can Janu Basti be done on both knees simultaneously?', answer: 'Yes, double Janu Basti can be performed in the same session.' },
        { question: 'Is Janu Basti effective for sports knee injuries?', answer: 'Yes, it speeds up recovery from tendonitis and ligament sprains.' }
      ],
      doctorIds: [doctorVinaya._id, doctorKrishnakumar._id, doctorSasidharan._id, doctorDipu._id],
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, technoparkBranch._id, ernakulamBranch._id],
      isFeatured: false,
      status: 'published',
    });

    const txGreevaBasti = await Treatment.create({
      title: 'Greeva Basti (Cervical Spine Oil Pooling)',
      slug: 'greeva-basti',
      category: 'Basti',
      malayalam: 'ഗ്രീവാവസ്തി',
      badge: 'Neck Pain Special',
      iconType: 'basti',
      shortDescription: 'Warm oil reservoir retained over the cervical vertebrae to treat neck pain, shoulder numbness, and cervical spondylosis.',
      fullDescription: 'Greeva Basti targets the cervical region of the spine. Medicated thailam pooled over the back of the neck nourishes cervical discs and relieves compressed spinal nerve roots.',
      coverImage: '/uploads/dept_joint.webp',
      galleryImages: ['/uploads/dept_joint.webp', '/uploads/opt_spine_joint.jpg', '/uploads/tx_katibasti.png', '/uploads/treatment-kati-vasti.webp'],
      durationMinutes: 45,
      recommendedDays: 7,
      indications: [
        { title: 'Cervical Spondylosis', subtitle: 'Relieves neck stiffness and arm numbness' },
        { title: 'Tech Neck & Postural Pain', subtitle: 'Subdues muscular fatigue from long computer screen hours' },
        { title: 'Cervical Radiculopathy', subtitle: 'Relieves pinched nerve pain shooting into fingers' },
        { title: 'Trapezitis & Shoulder Stiffness', subtitle: 'Relaxes rigid upper back and neck muscles' }
      ],
      benefits: [
        { title: 'Nourishes Cervical Discs', text: 'Restores spinal flexibility and reduces nerve pain.', image: '/uploads/dept_joint.webp' },
        { title: 'Relieves Arm Numbness & Tingling', text: 'Subdues cervical nerve compression radiating into hands.', image: '/uploads/opt_spine_joint.jpg' },
        { title: 'Relaxes Tight Neck Muscles', text: 'Eases trapezitis and stiff neck muscles caused by posture strain.', image: '/uploads/tx_katibasti.png' },
        { title: 'Improves Neck Bending Range', text: 'Restores comfortable head rotation and neck flexion.', image: '/uploads/treatment-kati-vasti.webp' }
      ],
      contraindications: ['Scalp/neck open lesions or severe skin rash', 'Acute cervical spine fracture', 'High fever', 'Severe vertigo during prone positioning'],
      procedureSteps: [
        { step: '01', phase: 'Purva Karma', title: 'Reservoir Setup', detail: 'Dough ring constructed over back of cervical neck.' },
        { step: '02', phase: 'Pradhana Karma', title: 'Thailam Retention', detail: 'Pouring and maintaining warm oil for 35 mins.' },
        { step: '03', phase: 'Paschat Karma', title: 'Neck & Shoulder Massage', detail: 'Soothing massage over neck and shoulders after oil removal.' },
        { step: '04', phase: 'Paschat Karma', title: 'Warm Fomentation', detail: 'Gentle herbal steam fomentation over cervical spine.' }
      ],
      preparation: ['Remove neck jewelry and spectacles', 'Inform doctor of any vertigo or dizziness', 'Wear loose shirt or hospital gown', 'Avoid heavy meals 1 hour before session'],
      aftercare: ['Protect neck from cold draft or air conditioning', 'Avoid sudden jerky neck movements', 'Perform gentle neck mobility exercises as prescribed', 'Keep cervical area warm'],
      safety: ['Controlled oil heating monitored constantly', 'Leak-proof dough seal checked by Vaidya', 'Medicated Kheerabala / Dhanwantharam thailams', 'Prone positioning comfort padded'],
      expectations: ['Immediate release of neck tightness', 'Reduction in finger tingling within 3-5 sessions', 'Easier head movement while driving or working', 'Deeper relaxation in upper back'],
      inclusions: ['Cervical thailams & therapist care', 'Dough reservoir & steam fomentation', 'Neck and shoulder post-massage', 'Physician evaluation'],
      faqs: [
        { question: 'Can I do Greeva Basti if I have radiating arm pain?', answer: 'Yes, it specifically targets radiating nerve compression.' },
        { question: 'How many days of Greeva Basti are recommended?', answer: 'A 7-day course provides deep disc nourishment and nerve relief.' },
        { question: 'Is Greeva Basti suitable for IT professionals with neck pain?', answer: 'Absolutly, Greeva Basti is the premier therapy for tech neck and screen strain.' },
        { question: 'Can Greeva Basti help with tension headaches caused by neck stiffness?', answer: 'Yes, relieving neck muscle spasms directly eases tension headaches.' }
      ],
      doctorIds: [doctorKrishnakumar._id, doctorPriyanka._id, doctorNithya._id, doctorDipu._id],
      assignedBranchIds: allBranchIds,
      isFeatured: false,
      status: 'published',
    });

    const txUdvarthanam = await Treatment.create({
      title: 'Udvarthanam (Herbal Powder Scrub Therapy for Weight Loss)',
      slug: 'udvarthanam',
      category: 'Panchakarma',
      malayalam: ' ഉദ്‌വർത്തനം',
      badge: 'Weight Loss & Slimming',
      iconType: 'panchakarma',
      shortDescription: 'Upward dry massage using fragrant herbal powders to melt subcutaneous fat, reduce cellulite, and improve metabolic rate.',
      fullDescription: 'Udvarthanam is a deep tissue lymphatic massage using dry herbal powders (Kottamchukkadi / Kolakulathadi Choornam) rubbed against hair follicles in an upward motion.',
      coverImage: '/uploads/ayur_nutri.webp',
      galleryImages: ['/uploads/ayur_nutri.webp', '/uploads/treatment-panchakarma.webp', '/uploads/dept_kaya.webp', '/uploads/facility_fac.webp'],
      durationMinutes: 45,
      recommendedDays: 7,
      indications: [
        { title: 'Obesity & Cellulite', subtitle: 'Burns Kapha fat deposits and tones skin' },
        { title: 'Metabolic Sluggishness', subtitle: 'Stimulates basal metabolic rate and lymphatic flow' },
        { title: 'High Cholesterol & Lipids', subtitle: 'Supports systemic lipid breakdown' },
        { title: 'Skin Lethargy & Poor Circulation', subtitle: 'Exfoliates dead epidermal cells and improves complexion' }
      ],
      benefits: [
        { title: 'Melts Subcutaneous Fat', text: 'Tones body tissues and reduces body circumference.', image: '/uploads/ayur_nutri.webp' },
        { title: 'Clears Lymphatic Stagnation', text: 'Facilitates deep lymphatic drainage and detox.', image: '/uploads/treatment-panchakarma.webp' },
        { title: 'Exfoliates & Polishes Skin', text: 'Removes dead skin cells leaving skin smooth and glowing.', image: '/uploads/dept_kaya.webp' },
        { title: 'Boosts Metabolism & Vigor', text: 'Activates capillary circulation and energy levels.', image: '/uploads/facility_fac.webp' }
      ],
      contraindications: ['Dry skin eczema or severe xerosis', 'Extremely frail or emaciated patients', 'High acute fever', 'Open skin wounds or psoriasis scaling'],
      procedureSteps: [
        { step: '01', phase: 'Purva Karma', title: 'Choornam Prep', detail: 'Warming prescribed dry herbal powders.' },
        { step: '02', phase: 'Pradhana Karma', title: 'Upward Powder Massage', detail: 'Vigorous upward friction massage against hair direction.' },
        { step: '03', phase: 'Paschat Karma', title: 'Herbal Steam Bath', detail: 'Sweating session in steam chamber to melt mobilized fat.' },
        { step: '04', phase: 'Paschat Karma', title: 'Warm Water Shower', detail: 'Washing off herbal powders with warm water.' }
      ],
      preparation: ['Eat a light breakfast 2 hours prior', 'Hydrate well before session', 'Inform therapist of skin sensitivity', 'Wear loose hospital attire'],
      aftercare: ['Drink warm herbal digestive water', 'Avoid cold drinks and oily food', 'Follow prescribed slimming diet', 'Engage in light walking exercise'],
      safety: ['Authentic organic choornams used', 'Pressure adjusted per patient tolerance', 'Male and female therapists assigned appropriately', 'Monitored by Vaidya'],
      expectations: ['Noticeable inch loss and body lightness over 7 days', 'Smoother, firmer skin texture', 'Increased daily metabolic energy', 'Reduction in sluggishness'],
      inclusions: ['Herbal choornam powders & steam bath', 'Pair of trained therapists', 'Pre and post consultation', 'Dietary guidance sheet'],
      faqs: [
        { question: 'How many inches can be lost with Udvarthanam?', answer: 'Results vary, but noticeable body toning occurs in 7 to 14 days.' },
        { question: 'Is Udvarthanam dry or done with oil?', answer: 'Classic Udvarthanam is done with dry powders; Ruksha/Snigda variants exist based on skin type.' },
        { question: 'Can Udvarthanam reduce cellulite on thighs?', answer: 'Yes, upward friction massage specifically breaks down subcutaneous cellulite.' },
        { question: 'How often should Udvarthanam be done?', answer: 'A 7-day or 14-day daily course is recommended for slimming programs.' }
      ],
      doctorIds: [doctorPriyanka._id, doctorRoopasree._id, doctorKrishnakumar._id, doctorDipu._id],
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, technoparkBranch._id, ernakulamBranch._id],
      isFeatured: false,
      status: 'published',
    });

    const txNasya = await Treatment.create({
      title: 'Nasya (Nasal Herbal Administration for Head & Sinus)',
      slug: 'nasya',
      category: 'Panchakarma',
      malayalam: 'നസ്യം',
      badge: 'Sinus & Head Care',
      iconType: 'panchakarma',
      shortDescription: 'Instillation of medicated herbal oils or juices into the nasal passages to clear cranial toxins, sinusitis, and migraine.',
      fullDescription: 'Nasya is one of the 5 classical Panchakarma detox therapies. Since the nose is considered the doorway to the head (Nasa Hi Sirso Dwaram), medicated drops (Anu Thailam) clean cranial sinuses.',
      coverImage: '/uploads/inner_banner01.webp',
      galleryImages: ['/uploads/inner_banner01.webp', '/uploads/treatment-sirodhara.webp', '/uploads/dept_kaya.webp', '/uploads/banner_holistic_health.jpg'],
      durationMinutes: 30,
      recommendedDays: 7,
      indications: [
        { title: 'Chronic Sinusitis & Migraine', subtitle: 'Clears blocked paranasal sinuses and cranial heaviness' },
        { title: 'Cervical Spondylosis & Neck Stiffness', subtitle: 'Nourishes upper spinal nerves through nasal vascular absorption' },
        { title: 'Facial Palsy (Ardita)', subtitle: 'Stimulates 7th cranial nerve endings' },
        { title: 'Allergic Rhinitis & Nasal Polyps', subtitle: 'Reduces nasal mucosal hypersensitivity' }
      ],
      benefits: [
        { title: 'Clears Cranial Passages', text: 'Enhances memory, sensory acuity, and relieves facial pain.', image: '/uploads/inner_banner01.webp' },
        { title: 'Relieves Chronic Sinusitis', text: 'Purges stagnant nasal mucus and opens airway passages.', image: '/uploads/treatment-sirodhara.webp' },
        { title: 'Improves Facial & Eye Vitality', text: 'Enhances sensory perception of eyes, nose, and ears.', image: '/uploads/dept_kaya.webp' },
        { title: 'Prevents Premature Hair Graying', text: 'Nourishes hair roots and scalp nerves in classical framing.', image: '/uploads/banner_holistic_health.jpg' }
      ],
      contraindications: ['Immediately after eating heavy meals', 'Active high fever or acute intoxication', 'Immediately after shower or rain exposure', 'Children under 7 years or frail seniors'],
      procedureSteps: [
        { step: '01', phase: 'Purva Karma', title: 'Facial Massage & Steam', detail: 'Warm facial oil massage and herbal steam to liquefy sinus mucus.' },
        { step: '02', phase: 'Pradhana Karma', title: 'Nasal Drop Instillation', detail: 'Lukewarm Anu Thailam drops instilled into each nostril with gentle head tilt.' },
        { step: '03', phase: 'Paschat Karma', title: 'Palm & Sole Massage', detail: 'Gentle massage over soles and neck while patient inhales warm steam.' },
        { step: '04', phase: 'Paschat Karma', title: 'Gargling & Spitting', detail: 'Gargling with warm water to clear post-nasal mucus.' }
      ],
      preparation: ['Blow nose thoroughly prior to therapy', 'Do not consume cold drinks before session', 'Inform doctor of any nasal septum deviation', 'Wear comfortable open-neck clothing'],
      aftercare: ['Avoid cold breeze, air conditioning, or cold water bath', 'Spit out any mucus draining into throat', 'Avoid dust or smoke exposure', 'Drink warm herbal water'],
      safety: ['Sterile dropper and Anu Thailam preparation', 'Temperature checked carefully', 'Supervised by Shalakya specialist Vaidya', 'Gentle non-invasive technique'],
      expectations: ['Clearer breathing through both nostrils', 'Relief from frontal headache and facial heaviness', 'Improved sense of smell', 'Lightness in head region'],
      inclusions: ['Anu Thailam / Ksheerabala drops', 'Facial oil massage & steam', 'Herbal gargling wash', 'Doctor examination'],
      faqs: [
        { question: 'Does Nasya hurt?', answer: 'No, it causes mild tingling in throat which subsides quickly after gargling.' },
        { question: 'Why is nose called the doorway to the head?', answer: 'Classical Ayurveda considers nasal vascular network the direct access point to cranial nerves.' },
        { question: 'How many drops are instilled during Nasya?', answer: 'Usually 2 to 8 drops per nostril as prescribed by the physician.' },
        { question: 'Can Nasya treat chronic snoring and sinusitis?', answer: 'Yes, Nasya clears nasal blockages and reduces airway inflammation.' }
      ],
      doctorIds: [doctorAnoop._id, doctorKrishnakumar._id, doctorPriyanka._id, doctorBiju._id],
      assignedBranchIds: allBranchIds,
      isFeatured: false,
      status: 'published',
    });

    const txPizhichil = await Treatment.create({
      title: 'Pizhichil (Warm Herbal Oil Bath / Royal Therapy)',
      slug: 'pizhichil',
      category: 'Panchakarma',
      malayalam: 'പിഴിച്ചിൽ',
      badge: 'Royal Rejuvenation',
      iconType: 'panchakarma',
      shortDescription: 'Continuous streams of warm medicated oil squeezed all over the body from warm cloth boluses accompanied by gentle massage.',
      fullDescription: 'Pizhichil (Oil Squeezing Bath) is known as the Royal Ayurvedic Treatment. Warm medicated thailam is continuously poured all over the body using cloth pieces while two therapists massaged rhythmically.',
      coverImage: '/uploads/tx_pizhichil.png',
      galleryImages: ['/uploads/tx_pizhichil.png', '/uploads/treatment-panchakarma.webp', '/uploads/facility_fac.webp', '/uploads/banner_holistic_health.jpg'],
      durationMinutes: 60,
      recommendedDays: 7,
      indications: [
        { title: 'Severe Neurological Disorders', subtitle: 'Hemiplegia, Parkinsonism, and Paralytic Muscle Atrophy' },
        { title: 'Rheumatoid & Osteoarthritis', subtitle: 'Soothes severe joint stiffness and bone dryness' },
        { title: 'Chronic Fatigue & Degenerative Frailty', subtitle: 'Deeply tones neuromuscular channels and vitality' },
        { title: 'Post-Traumatic Rehabilitation', subtitle: 'Accelerates tissue repair and nerve conductivity' }
      ],
      benefits: [
        { title: 'Deep Neuromuscular Toning', text: 'Improves nerve conductivity and muscle tone.', image: '/uploads/tx_pizhichil.png' },
        { title: 'Lubricates Degenerated Joints', text: 'Floods joint capsules with warm therapeutic lipids.', image: '/uploads/treatment-panchakarma.webp' },
        { title: 'Promotes Systemic Vata Balance', text: 'Subdues hyperactive Vata throughout all 7 Dhatus.', image: '/uploads/facility_fac.webp' },
        { title: 'Royal Skin Rejuvenation', text: 'Leaves skin deeply hydrated, firm, and radiant.', image: '/uploads/banner_holistic_health.jpg' }
      ],
      contraindications: ['Acute fever or active systemic infection', 'High cholesterol or severe Kapha dominance', 'Acute indigestion (Ama state)', 'Severe open skin wounds'],
      procedureSteps: [
        { step: '01', phase: 'Purva Karma', title: 'Head & Body Anointing', detail: 'Warm oil applied over head and body prior to session.' },
        { step: '02', phase: 'Pradhana Karma', title: 'Continuous Oil Squeezing', detail: 'Squeezing 3 to 4 liters of warm medicated oil from cloth boluses continuously for 45 mins.' },
        { step: '03', phase: 'Paschat Karma', title: 'Oil Excess Removal', detail: 'Therapists gently wipe excess oil using soft cotton cloths.' },
        { step: '04', phase: 'Paschat Karma', title: 'Warm Herbal Bath', detail: 'Bath with herbal Snana Choornam powder in warm water.' }
      ],
      preparation: ['Fast for 1 hour prior to therapy', 'Hydrate adequately with warm herbal water', 'Wear hospital therapy gown', 'Inform doctor of any heart condition'],
      aftercare: ['Rest in room for at least 45 minutes post session', 'Avoid cold air conditioning or direct breeze', 'Eat warm light vegetarian Pathya meal', 'Keep body comfortably wrapped'],
      safety: ['3 to 4 Liters fresh medicated thailam per session', 'Temperature monitored continuously', 'Pair of expert therapists', 'Supervised by Chief Physician'],
      expectations: ['Profound systemic relaxation and lightness', 'Rapid reduction in nerve and joint pain', 'Improved limb strength in paralytic patients', 'Deep restorative sleep'],
      inclusions: ['4 Liters medicated thailam per session', 'Two synchronized senior therapists', 'Herbal bath powders & post-care consultation', 'Daily doctor progress review'],
      faqs: [
        { question: 'Why is Pizhichil called Royal therapy?', answer: 'Historically performed exclusively for Travancore royalty due to lavish oil usage.' },
        { question: 'How much oil is used in one Pizhichil session?', answer: 'Around 3 to 4 liters of warm medicated thailam are recycled continuously.' },
        { question: 'How many days of Pizhichil are recommended for stroke patients?', answer: 'A 7 to 14 day course produces significant neuromuscular recovery.' },
        { question: 'Is Pizhichil good for severe arthritis?', answer: 'Yes, Pizhichil is considered one of Ayurveda’s most powerful therapies for joint stiffness.' }
      ],
      doctorIds: [doctorKrishnakumar._id, doctorBiju._id, doctorRoopasree._id, doctorVinaya._id],
      assignedBranchIds: [kattakadaBranch._id, ernakulamBranch._id, kowdiarBranch._id, virtualBranch._id],
      isFeatured: true,
      status: 'published',
    });

    const txTakradhara = await Treatment.create({
      title: 'Takradhara (Medicated Buttermilk Pouring Therapy)',
      slug: 'takradhara',
      category: 'Dhara',
      malayalam: 'തക്രധാര',
      badge: 'Skin & Psoriasis Special',
      iconType: 'dhara',
      shortDescription: 'Continuous pouring of medicated buttermilk decoction over the forehead to treat psoriasis, skin heat, and insomnia.',
      fullDescription: 'Takradhara is a variation of Shirodhara using medicated buttermilk infused with Musta and Amalaki. It cools body heat (Pitta) and relieves scalp psoriasis.',
      coverImage: '/uploads/tx_takradhara.png',
      galleryImages: ['/uploads/tx_takradhara.png', '/uploads/treatment-sirodhara.webp', '/uploads/dept_general.webp', '/uploads/banner_holistic_health.jpg'],
      durationMinutes: 45,
      recommendedDays: 7,
      indications: [
        { title: 'Psoriasis & Scalp Eczema', subtitle: 'Cools internal Pitta inflammation and skin scaling' },
        { title: 'Chronic Insomnia & Mental Stress', subtitle: 'Soothes hyperactive brain waves and irritability' },
        { title: 'Scalp Itching & Hair Fall', subtitle: 'Nourishes hair roots and clears scalp lesions' },
        { title: 'Hypertension & Head Heat', subtitle: 'Regulates cranial blood flow and emotional calm' }
      ],
      benefits: [
        { title: 'Cools Pitta Heat & Inflammation', text: 'Reduces skin scaling, itching, and mental irritability.', image: '/uploads/tx_takradhara.png' },
        { title: 'Relieves Psoriasis Lesions', text: 'Promotes rapid scaling clearance and skin healing.', image: '/uploads/treatment-sirodhara.webp' },
        { title: 'Induces Deep Restful Sleep', text: 'Regulates sleep neurotransmitters without chemical dependency.', image: '/uploads/dept_general.webp' },
        { title: 'Strengthens Hair Roots & Scalp', text: 'Prevents premature graying and stress-induced hair loss.', image: '/uploads/banner_holistic_health.jpg' }
      ],
      contraindications: ['Severe sinus infection or active cold', 'High fever', 'Severe respiratory congestion', 'Active open head wounds'],
      procedureSteps: [
        { step: '01', phase: 'Purva Karma', title: 'Head & Scalp Prep', detail: 'Gentle head massage with cooling medicated thailam.' },
        { step: '02', phase: 'Pradhana Karma', title: 'Buttermilk Stream', detail: 'Pouring cool medicated buttermilk stream over forehead continuously for 40 mins.' },
        { step: '03', phase: 'Paschat Karma', title: 'Scalp Wipe & Cleansing', detail: 'Dhara liquid is wiped off and scalp is dried.' },
        { step: '04', phase: 'Paschat Karma', title: 'Herbal Scalp Wash', detail: 'Washing scalp with warm herbal water.' }
      ],
      preparation: ['Clean hair and scalp prior', 'Wear hospital gown', 'Avoid cold foods before session', 'Inform doctor of any sinus sensitivity'],
      aftercare: ['Protect scalp from cold breeze', 'Avoid cold water bath', 'Keep head comfortably covered', 'Follow Pitta-soothing diet'],
      safety: ['Freshly prepared buttermilk infused with Musta & Amalaki', 'Hygiene protocols strictly enforced', 'Vaidya supervised session', 'Temperature matched to patient comfort'],
      expectations: ['Immediate cooling sensation across forehead and scalp', 'Significant reduction in skin itching within 3 days', 'Improved sleep depth', 'Calmer emotional state'],
      inclusions: ['Medicated buttermilk preparations', 'Copper dhara vessel setup', 'Pre-dhara head massage & post wash', 'Dermatology consultation review'],
      faqs: [
        { question: 'Why is buttermilk used instead of oil in Takradhara?', answer: 'Buttermilk has unique cooling Pitta-reducing properties essential for psoriasis scaling and body heat.' },
        { question: 'Is Takradhara better for psoriasis than oil dhara?', answer: 'Yes, Takradhara is the primary dhara therapy prescribed for skin psoriasis.' },
        { question: 'How many days of Takradhara are recommended?', answer: 'A 7 to 14 day course yields optimal skin scaling reduction and stress relief.' },
        { question: 'Can Takradhara treat chronic insomnia?', answer: 'Absolutly, Takradhara effectively calms hyperactive brain activity for natural sleep.' }
      ],
      doctorIds: [doctorReshma._id, doctorKrishnakumar._id, doctorPriyanka._id, doctorNithya._id],
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, technoparkBranch._id, ernakulamBranch._id],
      isFeatured: false,
      status: 'published',
    });

    const txNethraTarpana = await Treatment.create({
      title: 'Nethra Tarpana (Herbal Ghee Eye Bath)',
      slug: 'nethra-tarpana',
      category: 'Shalakya',
      malayalam: 'നേത്രതർപ്പണം',
      badge: 'Eye Care Special',
      iconType: 'panchakarma',
      shortDescription: 'Pooling of lukewarm medicated Triphala Ghritam over the eyes inside dough dams to treat digital eye strain and dry eyes.',
      fullDescription: 'Nethra Tarpana is an eye rejuvenative therapy. Dough rings are constructed around both eyes, and lukewarm medicated ghee is poured over open eyes.',
      coverImage: '/uploads/tx_nethratarpana.png',
      galleryImages: ['/uploads/tx_nethratarpana.png', '/uploads/inner_banner01.webp', '/uploads/facility_yoga.webp', '/uploads/banner_holistic_health.jpg'],
      durationMinutes: 30,
      recommendedDays: 5,
      indications: [
        { title: 'Digital Eye Strain & Dry Eye Syndrome', subtitle: 'Nourishes optic nerve, cornea, and lacrimal glands' },
        { title: 'Computer Vision Syndrome', subtitle: 'Relieves eye redness, burning, and fatigue in tech workers' },
        { title: 'Early Myopia & Refractive Errors', subtitle: 'Strengthens ocular muscles and lens elasticity' },
        { title: 'Cataract Prevention & Optic Health', subtitle: 'Protects ocular tissues against oxidative degeneration' }
      ],
      benefits: [
        { title: 'Relieves Computer Vision Syndrome', text: 'Improves eyesight clarity and reduces eye redness.', image: '/uploads/tx_nethratarpana.png' },
        { title: 'Deep Ocular Lubrication', text: 'Eliminates dry eye burning and scratchiness.', image: '/uploads/inner_banner01.webp' },
        { title: 'Strengthens Optic Nerve & Muscles', text: 'Nourishes ciliary muscles for better focus adjustment.', image: '/uploads/facility_yoga.webp' },
        { title: 'Cooling & Rejuvenative', text: 'Relieves orbital pressure and strain headaches.', image: '/uploads/banner_holistic_health.jpg' }
      ],
      contraindications: ['Active conjunctivitis or eye infection', 'Acute eye injury or recent corneal surgery', 'High fever', 'Severe eye inflammation'],
      procedureSteps: [
        { step: '01', phase: 'Purva Karma', title: 'Eye Mask Dough Setup', detail: 'Herbal black gram dough rings built around both eye orbits.' },
        { step: '02', phase: 'Pradhana Karma', title: 'Ghee Bath Pooling', detail: 'Lukewarm Triphala Ghritam poured over closed eyes; patient blinks gently.' },
        { step: '03', phase: 'Paschat Karma', title: 'Ghee Drainage', detail: 'Medicated ghee carefully drained from dough dams.' },
        { step: '04', phase: 'Paschat Karma', title: 'Eye Wipe & Steam', detail: 'Eyes cleansed with warm sterile cotton and gentle face steam.' }
      ],
      preparation: ['Remove contact lenses or spectacles', 'Wash face thoroughly prior', 'Inform doctor of any eye surgeries', 'Avoid bright phone screens before therapy'],
      aftercare: ['Avoid bright screens and direct sunlight for 2 hours', 'Wear protective dark glasses post therapy', 'Do not rub eyes', 'Splash face with cool water after 2 hours'],
      safety: ['Pure sterile Triphala Ghritam used', 'Temperature checked meticulously', 'Performed by Shalakya specialist Vaidya', 'Hygienic single-use dough rings'],
      expectations: ['Cool, refreshed vision immediately post session', 'Reduction in eye dryness and redness', 'Decreased screen strain headaches', 'Enhanced visual focus'],
      inclusions: ['Sterile Triphala Ghritam ghee', 'Herbal dough ring dams', 'Shalakya doctor evaluation', 'Post-therapy eye care guidance'],
      faqs: [
        { question: 'Can I wear glasses after Tarpana?', answer: 'Yes, but avoid bright phone/laptop screens for 2 hours after procedure.' },
        { question: 'Is the ghee poured over open eyes?', answer: 'Ghee is poured over closed eyes first; patient then blinks open gently under warm ghee.' },
        { question: 'How many sessions of Nethra Tarpana are needed for dry eyes?', answer: 'A 5 to 7 day course provides deep ocular lubrication.' },
        { question: 'Is Nethra Tarpana recommended for software engineers?', answer: 'Absolutly, it is the premier treatment for digital eye strain.' }
      ],
      doctorIds: [doctorAnoop._id, doctorPriyanka._id, doctorNithya._id, doctorKrishnakumar._id],
      assignedBranchIds: allBranchIds,
      isFeatured: false,
      status: 'published',
    });

    const txKashayaBasti = await Treatment.create({
      title: 'Kashaya Basti (Medicated Herbal Enema Detox)',
      slug: 'kashaya-basti',
      category: 'Panchakarma',
      malayalam: 'കഷായവസ്തി',
      badge: 'Colon Detox Special',
      iconType: 'basti',
      shortDescription: 'Medicated herbal decoction enema administered into the colon to purge Vata toxins from the lower gut and spine.',
      fullDescription: 'Basti is considered half of all Ayurvedic medicine (Ardha Chikitsa). Kashaya Basti uses herbal decoction mixed with honey, rock salt, thailam, and herbal pastes.',
      coverImage: '/uploads/dept_panchakarma.webp',
      galleryImages: ['/uploads/dept_panchakarma.webp', '/uploads/treatment-panchakarma.webp', '/uploads/facility_fac.webp', '/uploads/dept_kaya.webp'],
      durationMinutes: 45,
      recommendedDays: 8,
      indications: [
        { title: 'Chronic Vata Disorders & Constipation', subtitle: 'Deep colon purification and intestinal detox' },
        { title: 'Sciatica & Low Back Pain', subtitle: 'Removes root Vata toxins from Pakvashaya (colon)' },
        { title: 'Rheumatoid & Osteoarthritis', subtitle: 'Systemic purging of joint inflammatory toxins' },
        { title: 'Abdominal Bloating & IBS', subtitle: 'Restores gut microbiome and digestive fire (Agni)' }
      ],
      benefits: [
        { title: 'Purges Root Vata Toxins', text: 'Restores bowel regularity and relieves joint inflammation.', image: '/uploads/dept_panchakarma.webp' },
        { title: 'Deep Intestinal Purification', text: 'Clears accumulated toxins from colon folds.', image: '/uploads/treatment-panchakarma.webp' },
        { title: 'Relieves Sciatica & Spine Pain', text: 'Eases pressure on lower spinal nerve roots.', image: '/uploads/facility_fac.webp' },
        { title: 'Restores Gut Agni & Digestion', text: 'Re-balances metabolic digestion and nutrient absorption.', image: '/uploads/dept_kaya.webp' }
      ],
      contraindications: ['Acute diarrhea or dysentery', 'Bleeding hemorrhoids or anal fissure', 'Acute intestinal obstruction', 'Pregnancy'],
      procedureSteps: [
        { step: '01', phase: 'Purva Karma', title: 'Abdominal Abhyanga', detail: 'Abdominal oil massage and warm steam fomentation.' },
        { step: '02', phase: 'Pradhana Karma', title: 'Decoction Emulsion Prep', detail: 'Homogenous mixing of honey, Saindhava salt, thailam, and kashayam.' },
        { step: '03', phase: 'Pradhana Karma', title: 'Kashaya Administration', detail: 'Gentle administration of warm herbal decoction enema.' },
        { step: '04', phase: 'Paschat Karma', title: 'Evacuation & Pathya Soup', detail: 'Natural bowel evacuation followed by warm rice gruel.' }
      ],
      preparation: ['Light meal 2 hours beforehand', 'Empty bladder before procedure', 'Wear loose hospital attire', 'Inform doctor of any rectal bleeding'],
      aftercare: ['Rest in room post evacuation', 'Drink warm herbal water', 'Eat doctor prescribed light Pathya soup', 'Avoid cold breeze or heavy exercise'],
      safety: ['Single-use sterile catheter', 'Temperature matched precisely', 'Formulated by expert Panchakarma Vaidya', 'Monitored inpatient procedure'],
      expectations: ['Profound abdominal lightness and colon clearance', 'Immediate reduction in lower back tension', 'Improved appetite and digestion', 'Enhanced physical vitality'],
      inclusions: ['Herbal decoction emulsion formulation', 'Abdominal pre-massage & steam', 'Sterile administration equipment', 'Vaidya evaluation'],
      faqs: [
        { question: 'Is Kashaya Basti safe?', answer: 'Under expert Vaidya supervision, Basti is extremely safe and comfortable.' },
        { question: 'Why is Basti called half of all Ayurvedic medicine?', answer: 'Because Pakvashaya (colon) is the primary seat of Vata, controlling all bodily movements.' },
        { question: 'How long is the decoction retained?', answer: 'Kashaya Basti is typically retained for 5 to 15 minutes before natural evacuation.' },
        { question: 'Is inpatient admission required for Kashaya Basti?', answer: 'Usually performed during multi-day inpatient Panchakarma detox programs.' }
      ],
      doctorIds: [doctorKrishnakumar._id, doctorDipu._id, doctorRoopasree._id, doctorPriyanka._id],
      assignedBranchIds: [kattakadaBranch._id, ernakulamBranch._id, kowdiarBranch._id, virtualBranch._id],
      isFeatured: false,
      status: 'published',
    });

    const txVamana = await Treatment.create({
      title: 'Vamana (Therapeutic Emesis / Upper Body Detox)',
      slug: 'vamana',
      category: 'Panchakarma',
      malayalam: 'വമനം',
      badge: 'Panchakarma Master Detox',
      iconType: 'panchakarma',
      shortDescription: 'Controlled therapeutic elimination of excess Kapha toxins from the stomach and upper respiratory tract.',
      fullDescription: 'Vamana is one of the premier 5 Panchakarma procedures for severe Kapha disorders like bronchial asthma, chronic psoriasis, and metabolic obesity.',
      coverImage: '/uploads/dept_kaya.webp',
      galleryImages: ['/uploads/dept_kaya.webp', '/uploads/treatment-panchakarma.webp', '/uploads/facility_fac.webp', '/uploads/dept_general.webp'],
      durationMinutes: 90,
      recommendedDays: 7,
      indications: [
        { title: 'Severe Psoriasis & Chronic Eczema', subtitle: 'Purges deep Kapha-Pitta blood toxins' },
        { title: 'Bronchial Asthma & Chronic Bronchitis', subtitle: 'Clears respiratory mucus congestion' },
        { title: 'Metabolic Obesity & Sluggishness', subtitle: 'Resets metabolic rate and digestive Agni' },
        { title: 'Chronic Sinusitis & Hyperacidity', subtitle: 'Eliminates upper GI tract toxins' }
      ],
      benefits: [
        { title: 'Eliminates Deep Respiratory & Gastric Toxins', text: 'Clears lung congestion and skin plaques.', image: '/uploads/dept_kaya.webp' },
        { title: 'Complete Reset of Metabolic Agni', text: 'Restores digestive fire and cellular metabolism.', image: '/uploads/treatment-panchakarma.webp' },
        { title: 'Clears Psoriasis & Skin Lesions', text: 'Removes root Kapha toxins responsible for skin scaling.', image: '/uploads/facility_fac.webp' },
        { title: 'Enhances Lung Capacity & Breathing', text: 'Relieves chronic wheezing and bronchial congestion.', image: '/uploads/dept_general.webp' }
      ],
      contraindications: ['Severe heart disease or cardiac weakness', 'Uncontrolled hypertension', 'Pregnancy or young children', 'Hematemesis or active upper GI bleeding'],
      procedureSteps: [
        { step: '01', phase: 'Purva Karma', title: 'Snehapana (Ghee Ingestion)', detail: 'Internal oleation with medicated ghee for 3 to 7 days.' },
        { step: '02', phase: 'Purva Karma', title: 'Abhyanga & Swedana', detail: 'Full body oil massage and steam day prior to emesis.' },
        { step: '03', phase: 'Pradhana Karma', title: 'Therapeutic Emesis', detail: 'Administration of Madanaphala decoction milk to induce controlled emesis.' },
        { step: '04', phase: 'Paschat Karma', title: 'Samsarjana Krama Diet', detail: 'Gradual dietary restoration from thin gruel to solid meals over 3 to 7 days.' }
      ],
      preparation: ['Complete Snehapana ghee protocol as directed', 'Eat Kapha aggravating dinner night before', 'Rest well', 'Strict physician supervision at hospital'],
      aftercare: ['Follow Samsarjana Krama rice gruel diet strictly', 'Avoid cold air, fan, or shower immediately', 'Avoid loud talking or stress', 'Drink warm herbal water'],
      safety: ['Inpatient hospital procedure only', 'Continuous pulse and BP monitoring', 'Supervised by senior Panchakarma MD Vaidya', 'Emergency medical protocol ready'],
      expectations: ['Complete reset of digestion and skin clearance', 'Lightness in chest and clear breathing', 'Reduction in psoriasis skin scaling', 'Renewed mental clarity'],
      inclusions: ['Snehapana medicated ghee & post care diet', 'Inpatient room stay during protocol', 'Physician round-the-clock monitoring', 'Post-vamana Samsarjana meals'],
      faqs: [
        { question: 'Requires inpatient admission for Vamana?', answer: 'Yes, Vamana requires 7 days inpatient supervision for Snehapana and Samsarjana diet.' },
        { question: 'Is Vamana uncomfortable?', answer: 'Under proper Snehapana preparation, Vamana occurs smoothly without strain.' },
        { question: 'How does Vamana help psoriasis?', answer: 'Vamana purges root Kapha toxins from the stomach before they reach skin tissue.' },
        { question: 'What is Samsarjana Krama?', answer: 'It is the essential post-vamana dietary progression from light gruel to normal food.' }
      ],
      doctorIds: [doctorKrishnakumar._id, doctorDipu._id, doctorRoopasree._id, doctorReshma._id],
      assignedBranchIds: [kattakadaBranch._id, ernakulamBranch._id],
      isFeatured: false,
      status: 'published',
    });

    const txKsharaSutra = await Treatment.create({
      title: 'Kshara Sutra (Alkaline Thread Therapy for Piles & Fistula)',
      slug: 'kshara-sutra',
      category: 'Proctology',
      malayalam: 'ക്ഷാരസൂത്രം',
      badge: 'Non-Surgical Surgery',
      iconType: 'panchakarma',
      shortDescription: 'Minimally invasive Ayurvedic parasurgical technique using medicated alkaline threads to cure Fistula, Fissure, and Piles without recurrence.',
      fullDescription: 'Kshara Sutra is a World Health Organization (WHO) recognized Ayurvedic procedure for Fistula-in-Ano and Piles. A linen thread coated with Snuhi latex, Apamarga Kshara, and Haridra powder is placed inside the tract to simultaneously cut and heal tissue.',
      coverImage: '/uploads/tx_ksharasutra.png',
      galleryImages: ['/uploads/tx_ksharasutra.png', '/uploads/dept_ano.webp', '/uploads/dr_sasidharan.webp', '/uploads/about_hospital.webp'],
      durationMinutes: 30,
      recommendedDays: 7,
      indications: [
        { title: 'Fistula-in-Ano (Bhagandara)', subtitle: 'Cures complex fistulous tracts with zero risk of recurrence' },
        { title: 'Piles / Hemorrhoids (Arshas)', subtitle: 'Ligation of hemorrhoidal tissue without open surgery' },
        { title: 'Anal Fissure (Parikartika)', subtitle: 'Promotes rapid sphincter muscle healing' },
        { title: 'Pilonidal Sinus', subtitle: 'Clears sacral sinus tracts without wide excision' }
      ],
      benefits: [
        { title: '100% Recurrence Free Cure', text: 'Heals fistulous tracts naturally with minimal pain and no hospital bed rest needed.', image: '/uploads/dept_ano.webp' },
        { title: 'Zero Risk of Anal Incontinence', text: 'Preserves anal sphincter muscle integrity completely.', image: '/uploads/tx_ksharasutra.png' },
        { title: 'Minimally Invasive Parasurgical Care', text: 'Done under local anesthesia as a day-care procedure.', image: '/uploads/dr_sasidharan.webp' },
        { title: 'Simultaneous Cutting & Healing', text: 'Alkaline coating cuts tract while turmeric heals tissue.', image: '/uploads/about_hospital.webp' }
      ],
      contraindications: ['Malignant rectal tumors or rectal cancer', 'Severe active inflammatory bowel disease in acute phase', 'Uncontrolled bleeding disorder', 'Severe cardiac instability'],
      procedureSteps: [
        { step: '01', phase: 'Purva Karma', title: 'Local Anesthesia & Antiseptic Wash', detail: 'Cleaning anal region and applying local anesthetic block.' },
        { step: '02', phase: 'Pradhana Karma', title: 'Kshara Sutra Thread Placement', detail: 'Insertion of 21-layer coated medicated thread into fistulous tract.' },
        { step: '03', phase: 'Paschat Karma', title: 'Sitz Bath & Dressing', detail: 'Warm Triphala sitz bath and antiseptic dressing.' },
        { step: '04', phase: 'Paschat Karma', title: 'Weekly Thread Change', detail: 'Weekly minor thread change until complete tract closure.' }
      ],
      preparation: ['Bowel clearance prior to procedure', 'Eat light vegetarian food day before', 'Inform doctor of any blood thinning medications', 'Wear comfortable loose attire'],
      aftercare: ['Daily warm sitz bath with Triphala water twice daily', 'Eat high-fiber Pathya diet to keep stools soft', 'Apply doctor prescribed healing ointment', 'Avoid heavy weight lifting'],
      safety: ['WHO recognized parasurgical procedure', 'Sterile 21-coated threads prepared in GMP facility', 'Lead specialist Dr. P. Sasidharan (30+ yrs exp)', 'Less than 1% recurrence rate'],
      expectations: ['Immediate day-care discharge and mobility', 'Gradual weekly tract cutting and healing', 'Painless bowel evacuation with fiber diet', 'Complete cure without incontinence'],
      inclusions: ['Sterile Kshara Sutra threads & Sitz bath medication', 'Proctology specialist consultation', 'Local anesthesia & dressing care', 'Weekly thread change reviews'],
      faqs: [
        { question: 'Can I walk immediately after Kshara Sutra procedure?', answer: 'Yes, Kshara Sutra is a day-care procedure allowing immediate mobility.' },
        { question: 'Why is Kshara Sutra better than open fistula surgery?', answer: 'Kshara Sutra has less than 1% recurrence compared to 30%+ in surgery and zero risk of incontinence.' },
        { question: 'How often is the Kshara Sutra thread changed?', answer: 'The thread is changed weekly in a 5-minute OP procedure until the tract completely heals.' },
        { question: 'Is hospital admission required for Kshara Sutra?', answer: 'Usually performed as a day-care OP procedure; 3-7 day IP package available for outstation patients.' }
      ],
      doctorIds: [doctorSasidharan._id, doctorKrishnakumar._id, doctorDipu._id, doctorPriyanka._id],
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, technoparkBranch._id, ernakulamBranch._id],
      isFeatured: true,
      status: 'published',
    });

    // ==========================================
    // 6. CARE PACKAGES (10 PACKAGES)
    // ==========================================
    console.log('6. Seeding All 10 Authentic Susrutha Care Packages...');
    pkgLowBack = await CarePackage.create({
      title: 'Low Back Pain & Sciatica Care Package',
      slug: 'low-back-pain-care-package',
      subtitle: 'Spine & Sciatica Non-Surgical Clinical Protocol',
      durationDays: 7,
      durationOptions: [
        { days: 7, price: 14000, label: '7 Days Intensive Care' },
        { days: 14, price: 26000, label: '14 Days Full Rehabilitation' },
        { days: 21, price: 38000, label: '21 Days Advanced Disc Renewal' },
        { days: 28, price: 49000, label: '28 Days Complete Spine Care' }
      ],
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, technoparkBranch._id, ernakulamBranch._id],
      overview: 'Specialized spine therapy package combining Kati Basti, Elakizhi, Abhyangam, and Vasti enemas for disc prolapse, lumbar spondylosis, and sciatica.',
      icon: 'activity',
      meta: '7 to 28 Days Intensive',
      badge: 'Spine Special',
      highlights: ['Daily Kati Basti Oil Reservoir', 'Elakizhi Herbal Leaf Fomentation', 'Physiotherapy & Spine Yoga', 'Vata-Hara Internal Kashayams'],
      inclusions: ['All treatment procedures & thailams', 'Internal Ayurvedic kashayams', 'Doctor daily consultations', 'Full board inpatient stay & diet'],
      exclusions: ['X-ray / MRI diagnostic costs', 'Personal laundry services', 'Specialist orthopedic referral fees', 'Private attendant charges'],
      targetAilments: ['Lumbar Spondylosis', 'Sciatica Pain', 'L4-L5 Disc Bulge', 'Lumbago & Muscle Spasms'],
      dailySchedule: [
        { time: '06:30 AM', activity: 'Herbal Kashayam & Spine Yoga Session' },
        { time: '09:30 AM', activity: 'Kati Basti & Elakizhi Fomentation' },
        { time: '01:00 PM', activity: 'Ayurvedic Pathya Lunch & Rest' },
        { time: '04:30 PM', activity: 'Physiotherapy & Evening Doctor Review' }
      ],
      accommodationTypes: ['Executive Suite', 'Private AC Room', 'Deluxe Heritage Cottage', 'Standard Twin Sharing Ward'],
      image: '/uploads/opt_spine_joint.jpg',
      galleryImages: ['/uploads/opt_spine_joint.jpg', '/uploads/dept_joint.webp', '/uploads/tx_katibasti.png', '/uploads/treatment-kati-vasti.webp'],
      price: 14000,
      isFeatured: true,
      sortOrder: 1,
      status: 'ACTIVE',
    });

    pkgPanchakarma = await CarePackage.create({
      title: 'Full Body Panchakarma Rejuvenation Package',
      slug: 'rejuvenation-package',
      subtitle: 'Authentic 5-Fold Detox & Immuno-Booster Protocol',
      durationDays: 14,
      durationOptions: [
        { days: 7, price: 18000, label: '7 Days Express Detox' },
        { days: 14, price: 35000, label: '14 Days Full Rasayana' },
        { days: 21, price: 50000, label: '21 Days Master Panchakarma' },
        { days: 28, price: 65000, label: '28 Days Total Body Reset' }
      ],
      assignedBranchIds: [kattakadaBranch._id, ernakulamBranch._id, kowdiarBranch._id, virtualBranch._id],
      overview: 'Revitalizing Panchakarma package designed to purge cellular waste, boost immunity, delay aging, and restore optimal digestive and cellular vitality.',
      icon: 'sparkles',
      meta: '7 to 28 Days IP',
      badge: 'Best Seller',
      highlights: ['Full Body Synchronized Abhyanga', 'Shirodhara & Steam Bath', 'Virechana Body Purge', 'Customized Pathya Diet'],
      inclusions: ['All Panchakarma detox therapies', 'Full board accommodation', 'All internal herbal medicines', 'Doctor round-the-clock monitoring'],
      exclusions: ['Personal laundry services', 'Special diagnostic lab tests', 'Emergency modern care transfers', 'Personal attendant fees'],
      targetAilments: ['General fatigue & Burnout', 'Low immunity & Lethargy', 'Premature aging & Cellulite', 'Metabolic sluggishness'],
      dailySchedule: [
        { time: '06:00 AM', activity: 'Morning Herbal Tea & Meditative Pranayama' },
        { time: '09:00 AM', activity: 'Synchronized Abhyangam & Shirodhara' },
        { time: '01:30 PM', activity: 'Organic Pathya Digestive Lunch' },
        { time: '05:00 PM', activity: 'Doctor Progress Review & Evening Kashayam' }
      ],
      accommodationTypes: ['Executive Suite', 'Private Deluxe Room', 'Heritage Cottage', 'General Inpatient Room'],
      image: '/uploads/treatment-panchakarma.webp',
      galleryImages: ['/uploads/treatment-panchakarma.webp', '/uploads/facility_fac.webp', '/uploads/tx_shirodhara.png', '/uploads/banner_holistic_health.jpg'],
      price: 35000,
      isFeatured: true,
      sortOrder: 2,
      status: 'ACTIVE',
    });

    pkgAnoRectal = await CarePackage.create({
      title: 'Ano Rectal Care Package (Piles & Fistula)',
      slug: 'ano-rectal-care-package',
      subtitle: 'Comprehensive Day-Care / Inpatient Kshara Sutra Protocol',
      durationDays: 7,
      durationOptions: [
        { days: 3, price: 5500, label: '3 Days OP Protocol' },
        { days: 7, price: 12500, label: '7 Days IP Kshara Sutra Package' },
        { days: 14, price: 22000, label: '14 Days Complex Fistula Package' },
        { days: 21, price: 30000, label: '21 Days Multi-Tract Care' }
      ],
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, technoparkBranch._id, ernakulamBranch._id],
      overview: 'Specialized non-surgical treatment package for Piles, Fistula-in-Ano, Anal Fissure, and Pilonidal Sinus under Dr. P. Sasidharan.',
      icon: 'activity',
      meta: '3 to 21 Days IP / OP',
      badge: 'Popular Package',
      highlights: ['Senior Shalya Specialist Consultation', 'Kshara Sutra Minor OT Procedure', 'Post-Op Wound Healing Medicines', 'Pathya High-Fiber Dietary Plan'],
      inclusions: ['Doctor consultations & surgeon fees', 'Kshara Sutra procedure & threads', 'Daily sitz bath & dressing care', 'Inpatient room & Pathya meals'],
      exclusions: ['Personal laundry services', 'Special diagnostic MRI scan', 'Specialist gastro consultation', 'Attendant charges'],
      targetAilments: ['Piles (Hemorrhoids)', 'Fistula-in-Ano', 'Anal Fissure', 'Pilonidal Sinus'],
      dailySchedule: [
        { time: '07:00 AM', activity: 'Morning Triphala Sitz Bath & Dressing' },
        { time: '10:00 AM', activity: 'Shalya Surgeon Review & Procedure' },
        { time: '01:00 PM', activity: 'High-Fiber Pathya Lunch' },
        { time: '06:00 PM', activity: 'Evening Sitz Bath & Healing Ointment' }
      ],
      accommodationTypes: ['Executive Suite', 'Private AC Room', 'Deluxe Room', 'General Inpatient Ward'],
      image: '/uploads/dept_ano.webp',
      galleryImages: ['/uploads/dept_ano.webp', '/uploads/tx_ksharasutra.png', '/uploads/dr_sasidharan.webp', '/uploads/about_hospital.webp'],
      price: 12500,
      isFeatured: true,
      sortOrder: 3,
      status: 'ACTIVE',
    });

    pkgPostNatal = await CarePackage.create({
      title: 'Post Natal Care Package (Prasava Raksha)',
      slug: 'post-natal-care-package',
      subtitle: 'Mother & Newborn Traditional Kerala Care',
      durationDays: 14,
      durationOptions: [
        { days: 7, price: 16000, label: '7 Days Care' },
        { days: 14, price: 30000, label: '14 Days Full Package' },
        { days: 21, price: 42000, label: '21 Days Intensive Prasava Raksha' },
        { days: 28, price: 55000, label: '28 Days Total Maternal Recovery' }
      ],
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, ernakulamBranch._id, virtualBranch._id],
      overview: 'Traditional post-delivery restorative care for mothers overseen by Dr. Sreeja Krishna to rebuild pelvic strength, restore abdominal tone, and boost lactation.',
      icon: 'heart',
      meta: '7 to 28 Days',
      badge: 'Maternal Care',
      highlights: ['Vethu Kuli (Medicated Warm Herbal Bath)', 'Abdominal Wrapping & Prasava Thailam Massage', 'Lactation Boosting Herbal Kashayams', 'Newborn Gentle Ayurvedic Care'],
      inclusions: ['Daily mother & baby oil massage', 'Specialized lactation diet & herbal teas', 'Private room accommodation & attendant space', 'Senior Gynaecologist supervision'],
      exclusions: ['Infant formula milk', 'Pediatric vaccination fees', 'Personal laundry', 'Emergency modern OBGYN charges'],
      targetAilments: ['Post-delivery weakness', 'Backache after childbirth', 'Lactation insufficiency', 'Abdominal muscle sagging'],
      dailySchedule: [
        { time: '07:30 AM', activity: 'Prasava Thailam Massage & Vethu Kuli Bath' },
        { time: '10:00 AM', activity: 'Gynaecologist Review & Lactation Kashayam' },
        { time: '01:00 PM', activity: 'Nutritious Maternal Pathya Meal' },
        { time: '05:00 PM', activity: 'Abdominal Cloth Binding & Evening Herbal Tea' }
      ],
      accommodationTypes: ['Executive Suite', 'Private AC Room', 'Heritage Cottage', 'Deluxe Mother Suite'],
      image: '/uploads/dept_fertilization.webp',
      galleryImages: ['/uploads/dept_fertilization.webp', '/uploads/dr_sreeja_krishna.webp', '/uploads/facility_room2.webp', '/uploads/banner_holistic_health.jpg'],
      price: 30000,
      isFeatured: true,
      sortOrder: 4,
      status: 'ACTIVE',
    });

    pkgSlimming = await CarePackage.create({
      title: 'Weight Management & Anti-Obesity Package',
      slug: 'weight-management-slimming-package',
      subtitle: 'Udvarthanam & Deep Fat Burning Protocol',
      durationDays: 14,
      durationOptions: [
        { days: 7, price: 15000, label: '7 Days Toning' },
        { days: 14, price: 28000, label: '14 Days Intensive Weight Loss' },
        { days: 21, price: 40000, label: '21 Days Deep Fat Purge' },
        { days: 28, price: 52000, label: '28 Days Total Metabo Reset' }
      ],
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, technoparkBranch._id, ernakulamBranch._id],
      overview: 'Ayurvedic weight reduction program using Udvarthanam powder massage, Lekhana Vasti enemas, and customized metabolic herbal formulations.',
      icon: 'sparkles',
      meta: '7 to 28 Days Program',
      badge: 'Slimming Care',
      highlights: ['Daily Udvarthanam Fat Burning Massage', 'Lekhana Vasti Colon Detox', 'Personalized Low-Calorie Pathya Meals', 'Daily Yoga & Exercise Guidance'],
      inclusions: ['All slimming treatment procedures', 'Pathya dietary meals & slimming teas', 'Physician weekly progress reviews', 'Body circumference measurement tracking'],
      exclusions: ['Blood lipid profile lab fees', 'Personal laundry', 'Special diagnostic tests', 'Personal exercise equipment'],
      targetAilments: ['Obesity & Overweight', 'Subcutaneous Cellulite', 'High Cholesterol & Triglycerides', 'Metabolic Syndrome'],
      dailySchedule: [
        { time: '06:00 AM', activity: 'Morning Slimming Yoga & Warm Lemon Honey Water' },
        { time: '09:30 AM', activity: 'Udvarthanam Powder Scrub & Herbal Steam' },
        { time: '01:00 PM', activity: 'Low Glycemic Pathya Lunch' },
        { time: '04:30 PM', activity: 'Lekhana Vasti Session & Evening Walk' }
      ],
      accommodationTypes: ['Executive Suite', 'Private AC Room', 'Deluxe Room', 'General Inpatient Ward'],
      image: '/uploads/ayur_nutri.webp',
      galleryImages: ['/uploads/ayur_nutri.webp', '/uploads/treatment-panchakarma.webp', '/uploads/dept_kaya.webp', '/uploads/facility_yoga.webp'],
      price: 28000,
      isFeatured: false,
      sortOrder: 5,
      status: 'ACTIVE',
    });

    pkgRheuma = await CarePackage.create({
      title: 'Rheumatic & Joint Mobility Package',
      slug: 'rheumatic-joint-mobility-package',
      subtitle: 'Ama-Pachana & Inflammatory Joint Protocol',
      durationDays: 14,
      durationOptions: [
        { days: 7, price: 14500, label: '7 Days Pain Relief' },
        { days: 14, price: 27000, label: '14 Days Joint Care' },
        { days: 21, price: 39000, label: '21 Days Full Rheumatology' },
        { days: 28, price: 50000, label: '28 Days Mobility Restoration' }
      ],
      assignedBranchIds: [kattakadaBranch._id, ernakulamBranch._id, kowdiarBranch._id, virtualBranch._id],
      overview: 'Comprehensive care for Rheumatoid Arthritis and Osteoarthritis to reduce morning joint stiffness, pain, and swelling.',
      icon: 'activity',
      meta: '7 to 28 Days Care',
      badge: 'Joint Special',
      highlights: ['Valuka Sweda & Kizhi Fomentation', 'Janu Basti Oil Reservoir', 'Virechana Anti-Inflammatory Purge', 'Joint Mobility Exercises'],
      inclusions: ['Therapies & room stay', 'Ayurvedic herbal internal medicines', 'Daily doctor progress evaluation', 'Joint mobility physical therapy'],
      exclusions: ['Rheumatoid factor lab tests', 'X-ray joint imaging fees', 'Personal laundry', 'External specialist fees'],
      targetAilments: ['Rheumatoid Arthritis (Amavata)', 'Knee Osteoarthritis', 'Gouty Arthritis (Vatarakta)', 'Ankylosing Spondylitis'],
      dailySchedule: [
        { time: '07:00 AM', activity: 'Warm Sand Fomentation (Valuka Sweda)' },
        { time: '10:00 AM', activity: 'Janu Basti & Elakizhi Fomentation' },
        { time: '01:00 PM', activity: 'Anti-Inflammatory Pathya Lunch' },
        { time: '05:00 PM', activity: 'Doctor Progress Review & Joint Exercises' }
      ],
      accommodationTypes: ['Executive Suite', 'Private AC Room', 'Heritage Cottage', 'General Inpatient Room'],
      image: '/uploads/dept_rheumatology.webp',
      galleryImages: ['/uploads/dept_rheumatology.webp', '/uploads/opt_spine_joint.jpg', '/uploads/dept_joint.webp', '/uploads/tx_elakizhi.png'],
      price: 27000,
      isFeatured: false,
      sortOrder: 6,
      status: 'ACTIVE',
    });

    pkgTechStress = await CarePackage.create({
      title: 'Tech Stress Detox & Eye Care Package',
      slug: 'tech-stress-detox-package',
      subtitle: 'Designed for IT Professionals & Screen Workers',
      durationDays: 3,
      durationOptions: [
        { days: 3, price: 6500, label: '3 Days Weekend Detox' },
        { days: 7, price: 13500, label: '7 Days Complete Reset' },
        { days: 14, price: 24000, label: '14 Days Deep Neuro Rest' },
        { days: 21, price: 34000, label: '21 Days Full Digital Rebirth' }
      ],
      assignedBranchIds: [kowdiarBranch._id, technoparkBranch._id, kattakadaBranch._id, virtualBranch._id],
      overview: 'Short-duration weekend package designed for software engineers suffering from digital eye strain, neck stiffness, and insomnia.',
      icon: 'sparkles',
      meta: '3 to 21 Days',
      badge: 'Corporate Wellness',
      highlights: ['Shirodhara Stress Relief', 'Nethra Tarpana Eye Bath', 'Greeva Basti Neck Care', 'Ergonomic Posture Guidance'],
      inclusions: ['Day-care therapies & oil treatments', 'Herbal teas & eye drop medicines', 'Senior physician consultation', 'Postural ergonomic assessment'],
      exclusions: ['Inpatient accommodation', 'Specialist eye scan fees', 'Personal transport', 'Private attendant'],
      targetAilments: ['Digital Eye Strain', 'Computer Neck Strain (Tech Neck)', 'Insomnia & Mental Burnout', 'Tension Headaches'],
      dailySchedule: [
        { time: '09:00 AM', activity: 'Doctor Consultation & Nethra Tarpana Eye Bath' },
        { time: '11:00 AM', activity: 'Greeva Basti Cervical Oil Reservoir' },
        { time: '02:00 PM', activity: 'Shirodhara Mind Calming Stream' },
        { time: '04:30 PM', activity: 'Ergonomic Review & Herbal Tea' }
      ],
      accommodationTypes: ['Day Care Suite', 'Executive Suite', 'Private AC Room', 'Standard Room'],
      image: '/uploads/facility_yoga.webp',
      galleryImages: ['/uploads/facility_yoga.webp', '/uploads/tx_shirodhara.png', '/uploads/tx_nethratarpana.png', '/uploads/inner_banner01.webp'],
      price: 6500,
      isFeatured: true,
      sortOrder: 7,
      status: 'ACTIVE',
    });

    pkgStrokeRehab = await CarePackage.create({
      title: 'Inpatient Neurological Stroke Rehab Package',
      slug: 'neuro-stroke-rehab-package',
      subtitle: 'Intensive Motor Rehabilitation & Marma Therapy',
      durationDays: 21,
      durationOptions: [
        { days: 14, price: 32000, label: '14 Days Rehab' },
        { days: 21, price: 48000, label: '21 Days Intensive Recovery' },
        { days: 28, price: 62000, label: '28 Days Master Rehab' },
        { days: 42, price: 90000, label: '42 Days Complete Motor Recovery' }
      ],
      assignedBranchIds: [kattakadaBranch._id, ernakulamBranch._id, kowdiarBranch._id, virtualBranch._id],
      overview: 'Intensive inpatient rehabilitation program for post-stroke hemiplegia, facial palsy, and motor neuron weakness under senior neuro-vaidyas.',
      icon: 'shield',
      meta: '14 to 42 Days Inpatient',
      badge: 'Neuro Rehab',
      highlights: ['Njavarakizhi & Pizhichil Therapy', 'Marma Point Stimulation', 'Physiotherapy & Gait Training', '24x7 Resident Doctor Monitoring'],
      inclusions: ['Inpatient room stay', 'Daily specialized therapies & food', 'Physiotherapy & gait training', '24x7 doctor & nursing care'],
      exclusions: ['CT/MRI scan costs', 'Modern ambulance transfers', 'Personal laundry', 'Specialist neurologist fees'],
      targetAilments: ['Stroke Hemiplegia (Pakshaghata)', 'Facial Palsy (Bell’s Palsy)', 'Parkinsonism & Tremors', 'Peripheral Neuropathy'],
      dailySchedule: [
        { time: '07:00 AM', activity: 'Marma Stimulation & Nasyam Nasal Care' },
        { time: '10:00 AM', activity: 'Njavarakizhi / Pizhichil Intensive Fomentation' },
        { time: '02:00 PM', activity: 'Neurological Physiotherapy & Walking Rehab' },
        { time: '05:30 PM', activity: 'Evening Vaidya Review & Speech Therapy' }
      ],
      accommodationTypes: ['Executive Suite', 'Private Deluxe AC Room', 'Heritage Cottage', 'General Inpatient Room'],
      image: '/uploads/dept_stroke.webp',
      galleryImages: ['/uploads/dept_stroke.webp', '/uploads/treatment-njavarakizhi.webp', '/uploads/tx_pizhichil.png', '/uploads/dr_krishnakumar.webp'],
      price: 48000,
      isFeatured: true,
      sortOrder: 8,
      status: 'ACTIVE',
    });

    pkgSkinPsoriasis = await CarePackage.create({
      title: 'Ayurvedic Skin Renewal & Psoriasis Care Package',
      slug: 'skin-renewal-psoriasis-package',
      subtitle: 'Takradhara & Blood Purification Protocol',
      durationDays: 14,
      durationOptions: [
        { days: 7, price: 16000, label: '7 Days Express Skin Purge' },
        { days: 14, price: 29000, label: '14 Days Skin Detox' },
        { days: 21, price: 41000, label: '21 Days Full Psoriasis Care' },
        { days: 28, price: 52000, label: '28 Days Total Skin Renewal' }
      ],
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, technoparkBranch._id, ernakulamBranch._id],
      overview: 'Comprehensive skin clearing treatment combining Takradhara buttermilk pouring, Raktamokshana bloodletting, and blood-purifying herbal remedies.',
      icon: 'sparkles',
      meta: '7 to 28 Days IP',
      badge: 'Skin Special',
      highlights: ['Daily Takradhara Buttermilk Pouring', 'Raktamokshana Blood Detox', 'Herbal Paste Lepanam Application', 'Pitta-Pacifying Diet Plan'],
      inclusions: ['All therapies & inpatient room stay', 'Internal blood purifying medicines', 'Daily dermatologist consultations', 'Pitta-soothing Pathya diet'],
      exclusions: ['Skin biopsy charges', 'Personal laundry', 'Special lab allergy tests', 'Attendant fees'],
      targetAilments: ['Psoriasis (Scalp & Plaque)', 'Chronic Eczema & Dermatitis', 'Allergic Rash & Urticaria', 'Acne Vulgaris'],
      dailySchedule: [
        { time: '07:30 AM', activity: 'Herbal Lepanam Paste Application' },
        { time: '10:00 AM', activity: 'Takradhara Buttermilk Head Pouring' },
        { time: '01:00 PM', activity: 'Pitta-Soothing Pathya Lunch' },
        { time: '05:00 PM', activity: 'Dermatology Doctor Progress Review' }
      ],
      accommodationTypes: ['Executive Suite', 'Private AC Room', 'Heritage Cottage', 'General Room'],
      image: '/uploads/dept_general.webp',
      galleryImages: ['/uploads/dept_general.webp', '/uploads/tx_takradhara.png', '/uploads/dr_nithya.webp', '/uploads/treatment-sirodhara.webp'],
      price: 29000,
      isFeatured: false,
      sortOrder: 9,
      status: 'ACTIVE',
    });

    pkgExecutiveStress = await CarePackage.create({
      title: 'Executive Stress Relief & Anti-Aging Package',
      slug: 'executive-stress-relief-package',
      subtitle: 'Rasayana Rejuvenation for Leaders',
      durationDays: 7,
      durationOptions: [
        { days: 3, price: 9500, label: '3 Days Executive Retreat' },
        { days: 7, price: 19500, label: '7 Days Executive Package' },
        { days: 14, price: 36000, label: '14 Days Rasayana Rebirth' },
        { days: 21, price: 50000, label: '21 Days Total Longevity Protocol' }
      ],
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id, ernakulamBranch._id, virtualBranch._id],
      overview: 'Tailored luxury rejuvenation program featuring Shirodhara, Abhyangam, herbal steam, and Rasayana immuno-enhancers.',
      icon: 'sparkles',
      meta: '3 to 21 Days IP/OP',
      badge: 'Executive Care',
      highlights: ['Shirodhara Mind & Brain Wave Relaxation', 'Synchronized Four-Hand Abhyanga Massage', 'Rasayana Longevity Herbal Tonics', 'Daily Yoga & Meditative Sound Therapy'],
      inclusions: ['All luxury rejuvenation therapies', 'Executive suite accommodation', 'Custom organic gourmet meals', 'Managing Director physician consultations'],
      exclusions: ['Personal laundry', 'Executive airport transfers', 'Private secretary charges', 'Diagnostic MRI/CT scans'],
      targetAilments: ['Executive Burnout & Anxiety', 'Chronic Fatigue Syndrome', 'Premature Aging & Cognitive Decline', 'High Blood Pressure & Stress'],
      dailySchedule: [
        { time: '06:30 AM', activity: 'Sunrise Yoga & Meditative Breathing' },
        { time: '09:30 AM', activity: 'Four-Hand Synchronized Abhyangam' },
        { time: '02:00 PM', activity: 'Shirodhara Mind Stream Session' },
        { time: '05:30 PM', activity: 'MD Vaidya Review & Rasayana Elixir' }
      ],
      accommodationTypes: ['Executive Suite', 'Deluxe Heritage Villa', 'Private AC Room', 'Luxury Suite'],
      image: '/uploads/resort_room1.webp',
      galleryImages: ['/uploads/resort_room1.webp', '/uploads/tx_shirodhara.png', '/uploads/slider_1.webp', '/uploads/banner_welcome.webp'],
      price: 19500,
      isFeatured: true,
      sortOrder: 10,
      status: 'ACTIVE',
    });
    await Condition.create([
      {
        title: 'Cervical & Lumbar Spondylosis',
        slug: 'cervical-lumbar-spondylosis',
        category: 'spine',
        iconType: 'spine',
        shortDescription: 'Degenerative spinal arthritis affecting neck vertebrae and lower back causing chronic stiffness, radiating nerve pain, and limited movement.',
        fullDescription: 'Cervical and Lumbar Spondylosis are age-related and posture-induced degenerative spinal conditions affecting the intervertebral discs and vertebral joints.\n\nAccording to Ayurveda, excessive Vata dosha accumulation leads to drying (Kshaya) of disc cartilage and fluid loss. At Susrutha Hospital, our non-surgical treatment protocol combines Kati Basti, Greeva Basti, Elakizhi, and Vasti enemas to rehydrate discs, relieve nerve pinching, and restore pain-free spinal mobility.',
        ayurvedicRootCause: 'Vitiated Vata dosha causing disc dehydration (Shosha), bone spur formation (Asthi Kshaya), and nerve compression in spinal channels.',
        symptoms: [
          'Persistent neck stiffness radiating down shoulders and arms',
          'Lower back pain and stiffness aggravated by prolonged sitting',
          'Numbness, tingling, or weakness in fingers, hands, or feet',
          'Difficulty bending forward, walking, or turning head comfortably'
        ],
        reviewerName: 'Dr. Krishnakumar K.',
        reviewerTitle: 'Chief Physician & Managing Director, BAMS, MD (Ayurveda)',
        recommendedTreatmentIds: [txElakizhi._id, txKatiBasti._id, txGreevaBasti._id, txAbhyangam._id],
        recommendedPackageIds: [pkgLowBack._id, pkgPanchakarma._id, pkgTechStress._id, pkgExecutiveStress._id],
        specialistDoctorIds: [doctorKrishnakumar._id, doctorSasidharan._id, doctorVinaya._id, doctorDipu._id],
        assignedBranchIds: allBranchIds,
        faqs: [
          { question: 'Can Spondylosis be cured without surgery?', answer: 'Yes, authentic Ayurvedic Panchakarma therapies like Kati Basti and Elakizhi effectively relieve nerve compression and rebuild spinal disc health without surgery.' },
          { question: 'How long is the inpatient admission for Spondylosis treatment?', answer: 'A standard admission ranges from 7 to 14 days for optimal recovery.' },
          { question: 'Is spinal traction recommended alongside Kati Basti?', answer: 'Gentle Ayurvedic lumbar traction and spine-strengthening postures are integrated after acute pain subsides.' },
          { question: 'What diet should be followed during spondylosis rehab?', answer: 'A Vata-pacifying warm diet rich in sesame oil, cow ghee, and herbal decoctions is prescribed.' }
        ],
        coverImage: '/uploads/tx_katibasti.png',
        isFeatured: true,
        sortOrder: 1,
        status: 'published',
      },
      {
        title: 'Sciatica (Gridhrasi)',
        slug: 'sciatica-gridhrasi',
        category: 'spine',
        iconType: 'spine',
        shortDescription: 'Compression of Sciatic nerve causing sharp shooting pain, burning sensation, and numbness from lower back down through the leg.',
        fullDescription: 'Sciatica (known as Gridhrasi in Ayurveda) is a painful neurological condition caused by compression or inflammation of the sciatic nerve as it exits the lumbar spine.\n\nThe pain typically shoots from the buttocks down the posterior thigh, leg, and foot. Susrutha\'s comprehensive treatment protocol incorporates Kati Basti oil reservoir, Elakizhi fomentation, and Vasti enemas to relieve nerve inflammation and restore painless walking.',
        ayurvedicRootCause: 'Vata or Vata-Kapha vitiation obstructing nerve pathways in Gridhrasi Nadi and causing disc herniation.',
        symptoms: [
          'Sharp shooting pain radiating from lower back through hip and leg',
          'Burning, tingling, or electric-shock sensation down one limb',
          'Muscular weakness or numbness in foot or toes',
          'Agonizing difficulty when standing up, sitting, or walking'
        ],
        reviewerName: 'Dr. Krishnakumar K.',
        reviewerTitle: 'Chief Physician & Managing Director, BAMS, MD (Ayurveda)',
        recommendedTreatmentIds: [txKatiBasti._id, txElakizhi._id, txKashayaBasti._id, txAbhyangam._id],
        recommendedPackageIds: [pkgLowBack._id, pkgPanchakarma._id, pkgRheuma._id, pkgExecutiveStress._id],
        specialistDoctorIds: [doctorKrishnakumar._id, doctorVinaya._id, doctorSasidharan._id, doctorDipu._id],
        assignedBranchIds: allBranchIds,
        faqs: [
          { question: 'How quickly does Sciatica pain reduce with Ayurvedic care?', answer: 'Most patients feel noticeable relief within 3 to 5 days of Kati Basti and Elakizhi treatments.' },
          { question: 'Is bed rest required during Sciatica treatment?', answer: 'Initial quiet rest is advised during acute Kati Basti days, followed by gentle spine mobility exercises.' },
          { question: 'Can Sciatica recur after treatment?', answer: 'With regular post-treatment spine exercises and postural care, recurrence is extremely rare.' },
          { question: 'What is the role of Kashaya Basti in Sciatica?', answer: 'Kashaya Basti purges root Vata toxins from the lower colon, directly reducing nerve root inflammation.' }
        ],
        coverImage: '/uploads/tx_elakizhi.png',
        isFeatured: true,
        sortOrder: 2,
        status: 'published',
      },
      {
        title: 'Insomnia & Anxiety (Anidra / Manasika Swasthya)',
        slug: 'insomnia-anxiety-anidra',
        category: 'neuro',
        iconType: 'neuro',
        shortDescription: 'Chronic sleep disorders, mental burnout, and anxiety managed through soothing Shirodhara and Medhya Rasayana therapies.',
        fullDescription: 'Anidra (Insomnia) and stress-related anxiety stem from an aggravated Vata and Manasika Tamo-Raja dosha imbalance that hyper-activates the nervous system.\n\nSusrutha\'s mental wellness protocol uses Shirodhara oil streams, head massages, and herbal nervine tonics to restore natural circadian sleep cycles and emotional peace.',
        ayurvedicRootCause: 'Vitiated Vata dosha hyper-exciting Mano Vaha Srotas (mind channels) and depleting Ojas.',
        symptoms: [
          'Difficulty falling or staying asleep through the night',
          'Persistent mental worry, restlessness, and racing thoughts',
          'Morning exhaustion, chronic irritability, and lack of focus',
          'Tension headaches and cardiac palpitations during stress'
        ],
        reviewerName: 'Dr. Krishnakumar K.',
        reviewerTitle: 'Chief Physician & Managing Director, BAMS, MD (Ayurveda)',
        recommendedTreatmentIds: [txShirodhara._id, txAbhyangam._id, txTakradhara._id, txNasya._id],
        recommendedPackageIds: [pkgPanchakarma._id, pkgTechStress._id, pkgExecutiveStress._id, pkgLowBack._id],
        specialistDoctorIds: [doctorKrishnakumar._id, doctorPriyanka._id, doctorNithya._id, doctorDipu._id],
        assignedBranchIds: allBranchIds,
        faqs: [
          { question: 'Is Shirodhara effective for sleeping pill dependency?', answer: 'Yes, Shirodhara helps naturally regulate sleep hormones so patients can reduce sleeping pill dependency safely under doctor supervision.' },
          { question: 'How many Shirodhara sessions are needed for anxiety?', answer: 'A 7 to 14 session course induces sustained nervous system tranquility.' },
          { question: 'What lifestyle habits support sleep recovery?', answer: 'Avoiding night screen time, drinking warm nutmeg milk, and evening foot massage (Padabhyanga) are prescribed.' },
          { question: 'Are there any side effects to Ayurvedic sleep treatment?', answer: 'Ayurvedic therapies are 100% natural, non-addictive, and free of pharmaceutical side effects.' }
        ],
        coverImage: '/uploads/tx_shirodhara.png',
        isFeatured: true,
        sortOrder: 3,
        status: 'published',
      },
      {
        title: 'Stroke & Hemiplegia (Pakshaghata)',
        slug: 'stroke-hemiplegia-pakshaghata',
        category: 'neuro',
        iconType: 'neuro',
        shortDescription: 'One-sided motor weakness or paralysis following cerebrovascular stroke, treated with intensive Ayurvedic neuro-rehabilitation.',
        fullDescription: 'Pakshaghata (Hemiplegia) is a devastating neurological condition caused by brain ischemia or hemorrhage.\n\nAt Susrutha Inpatient Hospital, our neuro-rehab team combines Nasyam, Shirodhara, Pizhichil, Njavarakizhi, and Marma stimulation to repair damaged neurological pathways and retrain motor control.',
        ayurvedicRootCause: 'Severe Vata occlusion in brain channels (Shirso Marma & Mano Vaha Srotas).',
        symptoms: [
          'One-sided motor paralysis or muscular weakness',
          'Facial drooping and speech slurring (Dysarthria)',
          'Loss of gait coordination and limb balance',
          'Difficulty swallowing food and muscle spasticity'
        ],
        reviewerName: 'Dr. Krishnakumar K.',
        reviewerTitle: 'Chief Physician & Managing Director, BAMS, MD (Ayurveda)',
        recommendedTreatmentIds: [txNjavarakizhi._id, txPizhichil._id, txShirodhara._id, txNasya._id],
        recommendedPackageIds: [pkgStrokeRehab._id, pkgPanchakarma._id, pkgExecutiveStress._id, pkgRheuma._id],
        specialistDoctorIds: [doctorKrishnakumar._id, doctorBiju._id, doctorRoopasree._id, doctorVinaya._id],
        assignedBranchIds: allBranchIds,
        faqs: [
          { question: 'When should stroke rehabilitation begin?', answer: 'Rehabilitation should begin as soon as the patient is medically stable, ideally within 2 to 4 weeks post-stroke.' },
          { question: 'Can old stroke paralysis improve with Njavarakizhi?', answer: 'Yes, even long-standing paralysis patients show significant recovery in muscle tone and movement range.' },
          { question: 'What is the duration of inpatient stroke rehab?', answer: 'A 21 to 42 day inpatient admission delivers maximum neuromuscular recovery.' },
          { question: 'Is physiotherapy included in stroke packages?', answer: 'Yes, daily neurological physiotherapy is combined with Ayurvedic Marma and Kizhi therapies.' }
        ],
        coverImage: '/uploads/dept_stroke.webp',
        isFeatured: true,
        sortOrder: 4,
        status: 'published',
      },
      {
        title: 'Rheumatoid Arthritis (Amavata)',
        slug: 'rheumatoid-arthritis-amavata',
        category: 'joint',
        iconType: 'joint',
        shortDescription: 'Autoimmune inflammatory joint disorder causing symmetrical joint swelling, severe morning stiffness, and pain.',
        fullDescription: 'Amavata (Rheumatoid Arthritis) is an autoimmune condition caused by the circulation of toxic metabolic waste (Ama) into joint synovia.\n\nSusrutha\'s protocol focuses on deep Ama-pachana digestive detox, Valuka Sweda, Virechana purging, and immune-modulating herbal preparations.',
        ayurvedicRootCause: 'Ama (toxic bio-waste) combined with vitiated Vata depositing in Sandhi (joints).',
        symptoms: [
          'Symmetrical joint pain, redness, and warm swelling',
          'Severe morning joint stiffness lasting over 1 hour',
          'Chronic body fatigue and low-grade systemic fever',
          'Deformity and stiffness in fingers, wrists, and knees'
        ],
        reviewerName: 'Dr. Krishnakumar K.',
        reviewerTitle: 'Chief Physician & Managing Director, BAMS, MD (Ayurveda)',
        recommendedTreatmentIds: [txElakizhi._id, txAbhyangam._id, txKashayaBasti._id, txJanuBasti._id],
        recommendedPackageIds: [pkgRheuma._id, pkgPanchakarma._id, pkgLowBack._id, pkgExecutiveStress._id],
        specialistDoctorIds: [doctorVinaya._id, doctorKrishnakumar._id, doctorSasidharan._id, doctorDipu._id],
        assignedBranchIds: allBranchIds,
        faqs: [
          { question: 'How does Ayurveda manage autoimmune joint disease?', answer: 'Ayurveda purges root Ama toxins and re-balances immune tolerance without immunosuppressive side effects.' },
          { question: 'Can swelling in small finger joints be reduced?', answer: 'Yes, Valuka Sweda sand fomentation and herbal Kashayam remedies rapidly reduce small joint effusion.' },
          { question: 'What foods must rheumatoid patients avoid?', answer: 'Curd, cold foods, fermented products, and heavy night meals must be strictly avoided.' },
          { question: 'Are daily joint exercises safe during arthritis flares?', answer: 'Gentle non-weight-bearing joint movements are prescribed under doctor guidance.' }
        ],
        coverImage: '/uploads/dept_rheumatology.webp',
        isFeatured: true,
        sortOrder: 5,
        status: 'published',
      },
      {
        title: 'PCOS / PCOD & Female Infertility',
        slug: 'pcos-pcod-female-infertility',
        category: 'women_health',
        iconType: 'women',
        shortDescription: 'Hormonal and metabolic disorder causing ovarian cysts, irregular menstrual cycles, weight gain, and fertility challenges.',
        fullDescription: 'PCOS (Polycystic Ovarian Syndrome) is a metabolic-endocrine condition affecting young women.\n\nDr. Sreeja Krishna leads Susrutha\'s Gynaecology unit, offering specialized Uttara Basti uterine instillation, Shodhana detox, and ovulation-stimulating Kashayams to restore natural hormonal equilibrium and facilitate healthy pregnancy.',
        ayurvedicRootCause: 'Kapha-Vata blockage in Artava Vaha Srotas (female reproductive channels).',
        symptoms: [
          'Irregular, delayed, or absent menstrual periods',
          'Multiple immature ovarian follicles visible on ultrasound',
          'Stubborn weight gain, facial hair (Hirsutism), and acne',
          'Inability to conceive naturally after 12 months'
        ],
        reviewerName: 'Dr. Sreeja Krishna S.',
        reviewerTitle: 'Senior Consultant Physician & Director, BAMS, MS (Ayurveda)',
        recommendedTreatmentIds: [txAbhyangam._id, txUdvarthanam._id, txVamana._id, txKashayaBasti._id],
        recommendedPackageIds: [pkgPostNatal._id, pkgSlimming._id, pkgPanchakarma._id, pkgExecutiveStress._id],
        specialistDoctorIds: [doctorSreeja._id, doctorKaveri._id, doctorPriyanka._id, doctorRoopasree._id],
        assignedBranchIds: allBranchIds,
        faqs: [
          { question: 'Can PCOS be reversed naturally with Ayurveda?', answer: 'Yes, 3 to 6 months of Ayurvedic Udvarthanam, Uttara Basti, and diet restoration successfully normalize menstrual cycles and ovarian function.' },
          { question: 'What is Uttara Basti therapy for infertility?', answer: 'Uttara Basti involves instilling sterile medicated thailam directly into uterine cavity to clear tubal blocks and enrich endometrial lining.' },
          { question: 'How does Udvarthanam help PCOS weight gain?', answer: 'Udvarthanam dry powder massage stimulates peripheral metabolism and melts subcutaneous pelvic fat.' },
          { question: 'Can Ayurveda increase natural ovulation rates?', answer: 'Absolutly, herbal decoctions like Phala Ghritam regulate LH/FSH balance for healthy monthly ovulation.' }
        ],
        coverImage: '/uploads/dept_fertilization.webp',
        isFeatured: true,
        sortOrder: 6,
        status: 'published',
      },
      {
        title: 'Osteoarthritis of Knee (Janu Sandhigata Vata)',
        slug: 'osteoarthritis-knee-janu-sandhigata-vata',
        category: 'joint',
        iconType: 'joint',
        shortDescription: 'Wear and tear degeneration of knee cartilage causing crepitus, walking pain, and joint stiffness.',
        fullDescription: 'Sandhigata Vata is the classical Ayurvedic equivalent of Osteoarthritis. Loss of synovial fluid and wearing of knee cartilage leads to painful bone friction.',
        ayurvedicRootCause: 'Vata aggravation depleting Kapha lubricating fluid (Sleshaka Kapha) in knees.',
        symptoms: [
          'Severe knee pain while climbing stairs or walking',
          'Crepitus (grinding sound) during knee movement',
          'Morning joint stiffness and localized knee swelling',
          'Reduced knee bending angle and leg weakness'
        ],
        reviewerName: 'Dr. Vinaya Babu',
        reviewerTitle: 'Consultant Ayurvedic Physician, BAMS',
        recommendedTreatmentIds: [txJanuBasti._id, txElakizhi._id, txAbhyangam._id, txPizhichil._id],
        recommendedPackageIds: [pkgRheuma._id, pkgLowBack._id, pkgPanchakarma._id, pkgExecutiveStress._id],
        specialistDoctorIds: [doctorVinaya._id, doctorKrishnakumar._id, doctorSasidharan._id, doctorDipu._id],
        assignedBranchIds: allBranchIds,
        faqs: [
          { question: 'Can Janu Basti prevent total knee replacement surgery?', answer: 'In Grade 1 to Grade 3 knee osteoarthritis, Janu Basti restores joint lubrication and saves cartilage without surgery.' },
          { question: 'How many days of Janu Basti are needed?', answer: 'A 7 to 14 day consecutive session yields optimal knee pain relief and mobility.' },
          { question: 'Is knee pain aggravated by cold weather?', answer: 'Yes, cold Vata weather increases joint stiffness, which is countered by warm oil fomentation.' },
          { question: 'Can elderly patients walk easily after treatment?', answer: 'Yes, most senior patients report smoother, painless walking after completing the 14-day joint package.' }
        ],
        coverImage: '/uploads/opt_spine_joint.jpg',
        isFeatured: false,
        sortOrder: 7,
        status: 'published',
      },
      {
        title: 'Piles, Fistula & Fissure (Arshas / Bhagandara)',
        slug: 'piles-fistula-fissure-arshas-bhagandara',
        category: 'proctology',
        iconType: 'proctology',
        shortDescription: 'Ano-rectal conditions including hemorrhoids, fistulous tracts, and anal fissures cured non-surgically using Kshara Sutra.',
        fullDescription: 'Ano-rectal ailments cause severe pain, rectal bleeding, and discharge. Dr. P. Sasidharan uses WHO-recognized Kshara Sutra alkaline thread therapy for complete cure without surgery.',
        ayurvedicRootCause: 'Vitiated Apana Vayu and digestive Mandagni leading to chronic constipation and swollen rectal veins.',
        symptoms: [
          'Bleeding during bowel movements',
          'Painful lump near anal region or pus discharge in Fistula',
          'Sharp tearing pain during defecation in Fissure',
          'Chronic constipation and painful anal burning'
        ],
        reviewerName: 'Dr. P. Sasidharan',
        reviewerTitle: 'Senior Consultant & Proctology Specialist, BAMS',
        recommendedTreatmentIds: [txKsharaSutra._id, txAbhyangam._id, txKashayaBasti._id, txElakizhi._id],
        recommendedPackageIds: [pkgAnoRectal._id, pkgPanchakarma._id, pkgExecutiveStress._id, pkgLowBack._id],
        specialistDoctorIds: [doctorSasidharan._id, doctorKrishnakumar._id, doctorDipu._id, doctorPriyanka._id],
        assignedBranchIds: allBranchIds,
        faqs: [
          { question: 'Is Kshara Sutra painful?', answer: 'Kshara Sutra is performed under local anesthesia with minimal discomfort and no open surgical wounds.' },
          { question: 'How long does Kshara Sutra thread change take?', answer: 'Each weekly thread change takes only 5 minutes in outpatient clinic.' },
          { question: 'What is the recurrence rate of Fistula after Kshara Sutra?', answer: 'Kshara Sutra has a recurrence rate under 1%, significantly lower than modern open fistulotomy.' },
          { question: 'Can I return to work immediately after procedure?', answer: 'Yes, patients walk home immediately and resume normal desk work within 24 hours.' }
        ],
        coverImage: '/uploads/tx_ksharasutra.png',
        isFeatured: true,
        sortOrder: 8,
        status: 'published',
      },
      {
        title: 'Psoriasis & Chronic Eczema (Kushtha)',
        slug: 'psoriasis-chronic-eczema-kushtha',
        category: 'skin',
        iconType: 'skin',
        shortDescription: 'Chronic autoimmune skin plaque disease characterized by silver scaling, skin redness, and intense itching.',
        fullDescription: 'Kushtha Roga encompasses skin ailments in Ayurveda. Psoriasis results from deep blood and plasma toxification managed via Takradhara and Raktamokshana.',
        ayurvedicRootCause: 'Imbalance of Pitta-Kapha doshas corrupting Rakta (blood) and Twak (skin) tissues.',
        symptoms: [
          'Red patches covered with silvery skin scales',
          'Dry cracked skin that may bleed or itch intensely',
          'Scaling over scalp, elbows, knees, and torso',
          'Thickened or pitted fingernails'
        ],
        reviewerName: 'Dr. Reshma V.',
        reviewerTitle: 'Consultant Dermatologist, BAMS, MD (Ayurveda)',
        recommendedTreatmentIds: [txTakradhara._id, txVamana._id, txAbhyangam._id, txNasya._id],
        recommendedPackageIds: [pkgSkinPsoriasis._id, pkgPanchakarma._id, pkgTechStress._id, pkgExecutiveStress._id],
        specialistDoctorIds: [doctorReshma._id, doctorKrishnakumar._id, doctorPriyanka._id, doctorNithya._id],
        assignedBranchIds: allBranchIds,
        faqs: [
          { question: 'Can Ayurvedic Takradhara cure scalp psoriasis?', answer: 'Takradhara buttermilk pouring rapidly reduces scalp itching, redness, and silver scaling.' },
          { question: 'Why is blood detox (Raktamokshana) performed for skin disease?', answer: 'Eliminating impared Pitta blood toxins stops recurrent skin plaque outbreaks.' },
          { question: 'Are dietary restrictions mandatory during psoriasis treatment?', answer: 'Yes, avoiding sour, salty, fried foods and alcohol is essential for lasting skin clearance.' },
          { question: 'How long until skin scales clear up?', answer: 'Most patients observe visible skin scaling reduction within 7 to 14 days of inpatient care.' }
        ],
        coverImage: '/uploads/dept_general.webp',
        isFeatured: false,
        sortOrder: 9,
        status: 'published',
      },
      {
        title: 'Migraine & Tension Headaches (Shorosoola)',
        slug: 'migraine-tension-headaches-shorosoola',
        category: 'neuro',
        iconType: 'neuro',
        shortDescription: 'Throbbing vascular or tension headaches accompanied by light sensitivity, nausea, and neck tightness.',
        fullDescription: 'Shorosoola (Migraine) is caused by cranial vascular spasms and Pitta-Vata aggravation. Shirodhara and Nasya provide rapid long-term cure.',
        ayurvedicRootCause: 'Aggravated Pitta-Vata dosha impinging on cranial nerve blood vessels.',
        symptoms: [
          'One-sided throbbing headache lasting 4 to 72 hours',
          'Nausea, vomiting, and visual aura flashes',
          'Extreme sensitivity to light, sound, and smell',
          'Neck muscle tightness and temple throbbing'
        ],
        reviewerName: 'Dr. Anoop Nair',
        reviewerTitle: 'Consultant Shalakya Specialist, BAMS, MS',
        recommendedTreatmentIds: [txShirodhara._id, txNasya._id, txGreevaBasti._id, txTakradhara._id],
        recommendedPackageIds: [pkgTechStress._id, pkgPanchakarma._id, pkgExecutiveStress._id, pkgLowBack._id],
        specialistDoctorIds: [doctorAnoop._id, doctorKrishnakumar._id, doctorPriyanka._id, doctorNithya._id],
        assignedBranchIds: allBranchIds,
        faqs: [
          { question: 'How does Shirodhara relieve severe migraine attacks?', answer: 'Shirodhara calms intracranial nerve spasms and regulates blood vessel dilation in the brain.' },
          { question: 'Is Nasya nasal drops effective for sinus headaches?', answer: 'Anu Thailam Nasya purges blocked sinus cavities and relieves frontal headache pressure.' },
          { question: 'Can migraine patients stop painkiller reliance?', answer: 'With 7 to 14 days of Shirodhara and herbal care, patients drastically reduce painkiller reliance.' },
          { question: 'What triggers migraine attacks according to Ayurveda?', answer: 'Irregular sleep, skipping meals, sun heat, excessive screen time, and Pitta foods trigger attacks.' }
        ],
        coverImage: '/uploads/treatment-sirodhara.webp',
        isFeatured: false,
        sortOrder: 10,
        status: 'published',
      },
      {
        title: "Bell's Palsy / Facial Paralysis (Ardita)",
        slug: 'bells-palsy-facial-paralysis-ardita',
        category: 'neuro',
        iconType: 'neuro',
        shortDescription: 'Sudden weakness or paralysis on one side of the face causing facial asymmetry, eye watering, and speech difficulty.',
        fullDescription: 'Ardita (Facial Palsy) is an acute Vata disorder affecting the facial nerve. Prompt Ayurvedic treatment with Nasya, Shirodhara, and Facial Ksheeradhara restores nerve conductivity.',
        ayurvedicRootCause: 'Vata aggravation impinging on 7th Cranial Nerve (Facial Nadi).',
        symptoms: [
          'Drooping of one corner of the mouth',
          'Inability to close one eye or smile symmetry',
          'Drooling and difficulty chewing food',
          'Altered sense of taste and ear pain'
        ],
        reviewerName: 'Dr. Biju Kumar',
        reviewerTitle: 'Senior Consultant Neuro Rehabilitation Specialist, BAMS, MD',
        recommendedTreatmentIds: [txNasya._id, txShirodhara._id, txNjavarakizhi._id, txPizhichil._id],
        recommendedPackageIds: [pkgStrokeRehab._id, pkgPanchakarma._id, pkgExecutiveStress._id, pkgTechStress._id],
        specialistDoctorIds: [doctorBiju._id, doctorKrishnakumar._id, doctorRoopasree._id, doctorDipu._id],
        assignedBranchIds: allBranchIds,
        faqs: [
          { question: 'How quickly should Bell\'s Palsy treatment start?', answer: 'Immediate treatment within 7 days of onset yields fastest 100% facial nerve recovery.' },
          { question: 'Can facial symmetry be restored completely?', answer: 'Yes, Nasyam and Ksheeradhara stimulate facial nerve regeneration to restore complete symmetry.' },
          { question: 'Is facial muscle exercise included in rehab?', answer: 'Specialized facial exercises in front of a mirror are guided daily by our Vaidyas.' },
          { question: 'Does cold draft exposure cause facial paralysis?', answer: 'Classical Ayurveda identifies cold wind drafts as a prime Vata trigger for Ardita.' }
        ],
        coverImage: '/uploads/dept_stroke.webp',
        isFeatured: false,
        sortOrder: 11,
        status: 'published',
      },
      {
        title: 'Fatty Liver & Metabolic Syndrome (Yakrit Roga)',
        slug: 'fatty-liver-metabolic-syndrome-yakrit-roga',
        category: 'general',
        iconType: 'general',
        shortDescription: 'Hepatic lipid accumulation, sluggish digestion, and metabolic dysfunction treated via Virechana and liver-toning remedies.',
        fullDescription: 'Yakrit Roga (Liver Disorders) stem from Medas (fat) and Pitta accumulation in hepatic cells. Herbal formulations like Bhumyamalaki and Katuki reverse non-alcoholic fatty liver disease.',
        ayurvedicRootCause: 'Kapha-Pitta blockage in Raktavaha & Medovaha Srotas.',
        symptoms: [
          'Abdominal heaviness and fatigue after meals',
          'Elevated liver enzymes (SGOT/SGPT on lab test)',
          'Sluggish digestion, bloating, and constipation',
          'Abdominal circumference enlargement and lipid buildup'
        ],
        reviewerName: 'Dr. Priyanka R.',
        reviewerTitle: 'Consultant Ayurvedic Physician, BAMS, MS',
        recommendedTreatmentIds: [txAbhyangam._id, txUdvarthanam._id, txVamana._id, txKashayaBasti._id],
        recommendedPackageIds: [pkgSlimming._id, pkgPanchakarma._id, pkgExecutiveStress._id, pkgTechStress._id],
        specialistDoctorIds: [doctorPriyanka._id, doctorDipu._id, doctorKrishnakumar._id, doctorRoopasree._id],
        assignedBranchIds: allBranchIds,
        faqs: [
          { question: 'Can Grade 1 and Grade 2 Fatty Liver be reversed?', answer: 'Yes, 30 to 60 days of Virechana detox and liver-toning herbal kashayams reverse hepatic fat accumulation.' },
          { question: 'How does Virechana help liver health?', answer: 'Virechana purging clears bile congestion from gall bladder and hepatic duct systems.' },
          { question: 'Are liver enzyme levels monitored during treatment?', answer: 'Yes, baseline and post-treatment LFT blood tests track SGOT/SGPT normalization.' },
          { question: 'What diet is prescribed for fatty liver?', answer: 'A low-fat, high-bitter Pitta diet with bitter gourd, turmeric, and warm barley water is advised.' }
        ],
        coverImage: '/uploads/dept_general.webp',
        isFeatured: false,
        sortOrder: 12,
        status: 'published',
      }
    ]);

    // ==========================================
    // 8. INFRASTRUCTURE & FACILITIES (8 ITEMS)
    // ==========================================
    console.log('8. Seeding Authentic Hospital Infrastructure (8 Facilities)...');
    await Infrastructure.create([
      {
        title: '30-Bed Inpatient Wards & Deluxe Private Suites',
        category: 'ROOMS',
        capacity: 30,
        description: 'Spacious, well-ventilated inpatient rooms equipped with attached modern bathrooms, caller bells, television, companion beds, and 24x7 resident Vaidya assistance.',
        specifications: ['Attached clean washrooms', 'Hospital caller bell system', '24x7 Resident Doctor & Nursing', 'High-speed Wi-Fi & TV', 'Pathya Diet Room Service'],
        branchId: kattakadaBranch._id,
        coverImage: '/uploads/facility_room2.webp',
        galleryImages: ['/uploads/facility_room2.webp', '/uploads/resort_room1.webp', '/uploads/resort_room2.webp', '/uploads/resort_room3.webp'],
        sortOrder: 1,
        status: 'ACTIVE',
      },
      {
        title: 'Classical Panchakarma Treatment Suites & Teak Droni',
        category: 'PANCHAKARMA_SUITES',
        capacity: 8,
        description: 'Authentic Panchakarma therapy rooms featuring hand-carved medicinal teakwood Droni tables, copper Shirodhara vessels, steam chambers, and private bath facilities.',
        specifications: ['Traditional Teakwood Droni Tables', 'Handcrafted Copper Shirodhara Apparatus', 'Private Hot Herbal Steam Chambers', 'Skilled Male & Female Panchakarma Therapists'],
        branchId: kattakadaBranch._id,
        coverImage: '/uploads/facility_fac.webp',
        galleryImages: ['/uploads/facility_fac.webp', '/uploads/facility_opt.webp'],
        sortOrder: 2,
        status: 'ACTIVE',
      },
      {
        title: 'Susrutha Medi Tech Diagnostic Lab & Home Specimen Collection',
        category: 'RESEARCH_FACILITY',
        capacity: 100,
        description: 'State-of-the-art diagnostic laboratory for hematology, liver & renal function tests, lipid profiles, and urine microscopy with home sampling services.',
        specifications: ['Automated Hematology Analyzer', 'Bio-chemistry Profile Testing', 'Home Blood Sample Collection', 'Fast Digital Test Reports'],
        branchId: kattakadaBranch._id,
        coverImage: '/uploads/facility_tear3.webp',
        galleryImages: ['/uploads/facility_tear3.webp'],
        sortOrder: 3,
        status: 'ACTIVE',
      },
      {
        title: 'In-House GMP Certified Herbal Pharmacy & Preparation Unit',
        category: 'RESEARCH_FACILITY',
        capacity: 500,
        description: 'Fully stocked pharmacy carrying genuine herbal Arishtams, Kashayams, Thailams, Choornams, and Lehyams freshly sourced from GMP-certified authentic manufacturers.',
        specifications: ['100% Genuine Ayurvedic Medicines', 'Custom Herbal Kashayam Decoctions', 'GMP Certified Manufacturing Partners', 'Courier Shipping Available'],
        branchId: kattakadaBranch._id,
        coverImage: '/uploads/pharma_logo.webp',
        galleryImages: ['/uploads/pharma_logo.webp', '/uploads/ayur_nutri.webp'],
        sortOrder: 4,
        status: 'ACTIVE',
      },
      {
        title: 'Yoga Hall, Hydrotherapy & Natural Healing Pavilion',
        category: 'YOGA_HALL',
        capacity: 25,
        description: 'Open-air green courtyard yoga pavilion for daily Pranayama, spine posture exercises, and therapeutic hydrotherapy under expert instruction.',
        specifications: ['Daily Morning Yoga & Pranayama', 'Spine Rehabilitation Exercise Props', 'Hydrotherapy Warm Baths', 'Peaceful Natural Ambience'],
        branchId: kattakadaBranch._id,
        coverImage: '/uploads/facility_yoga.webp',
        galleryImages: ['/uploads/facility_yoga.webp', '/uploads/home_yoga.webp'],
        sortOrder: 5,
        status: 'ACTIVE',
      },
      {
        title: 'Organic Pathya Ayurvedic Dining & Dietary Catering',
        category: 'AYUR_VILLAGE',
        capacity: 40,
        description: 'Dedicated Ayurvedic Pathya kitchen preparing fresh organic vegetarian meals, kitchari, herbal soups, and digestive teas tailored to doctor prescriptions.',
        specifications: ['Custom Pathya Diet Per Patient', 'Organic Local Ingredients', 'Fresh Digestive Herbal Soups', 'Room Service Delivery'],
        branchId: kattakadaBranch._id,
        coverImage: '/uploads/ayur_nutri.webp',
        galleryImages: ['/uploads/ayur_nutri.webp'],
        sortOrder: 6,
        status: 'ACTIVE',
      },
      {
        title: 'Ano-Rectal Care & Kshara Sutra Specialty Operation Theatre',
        category: 'OPERATING_THEATRE',
        capacity: 2,
        description: 'Sterile procedure room dedicated to Kshara Sutra parasurgical treatments, wound management, and minor proctology procedures.',
        specifications: ['Sterile Operating Environment', 'Kshara Sutra Thread Preparation Unit', 'Patient Recovery Room', 'Dr. P. Sasidharan Lead Specialist'],
        branchId: kattakadaBranch._id,
        coverImage: '/uploads/dept_ano.webp',
        galleryImages: ['/uploads/dept_ano.webp'],
        sortOrder: 7,
        status: 'ACTIVE',
      },
      {
        title: 'Herbal Demonstration Garden & Green Relaxation Courtyard',
        category: 'AYUR_VILLAGE',
        capacity: 50,
        description: 'Lush green botanical courtyard containing over 150 species of rare Ayurvedic medicinal plants used for patient education and fresh herb preparation.',
        specifications: ['150+ Labeled Medicinal Herbs', 'Walking Paths for Patients', 'Fresh Herb Extraction for Therapies', 'Organic Green Environment'],
        branchId: kattakadaBranch._id,
        coverImage: '/uploads/about_hospital.webp',
        galleryImages: ['/uploads/about_hospital.webp', '/uploads/about_health1.webp'],
        sortOrder: 8,
        status: 'ACTIVE',
      }
    ]);

    // ==========================================
    // 9. ECOSYSTEM & AFFILIATIONS (5 EACH)
    // ==========================================
    console.log('9. Seeding Susrutha Ecosystem & Affiliations (5 items each)...');
    await Ecosystem.create([
      {
        title: 'ASOTRA Healthcare Inc. & International Research Partnership',
        slug: 'asotra-healthcare-research',
        pillarType: 'Research Wing',
        tagline: 'Bridging Ayurvedic Therapeutics with Evidence-Based Science',
        description: 'Strategic international research collaboration with Dr. Satish Asotra to bridge Ayurvedic clinical treatments with global evidence-based standards.',
        coverImage: '/uploads/pub_asotra.webp',
        status: 'published',
      },
      {
        title: 'Susrutha Research Institute of Ayurvedic Sciences',
        slug: 'susrutha-research-institute',
        pillarType: 'Academic Institute',
        tagline: 'Advancing Clinical Studies in Spinal & Neurological Rehabilitation',
        description: 'Clinical research wing conducting clinical trials on non-surgical spine care, Panchakarma safety protocols, and herbal formulations.',
        coverImage: '/uploads/pub_2018_nov.webp',
        status: 'published',
      },
      {
        title: 'Susrutha Organic Medicinal Herb Cultivation Project',
        slug: 'organic-herb-cultivation',
        pillarType: 'Farming Wing',
        tagline: 'Purity from Farm to Pharmacy',
        description: 'Organic farming initiative cultivating authentic medicinal plants like Nirgundi, Eranda, Bala, and Snuhi without chemical pesticides.',
        coverImage: '/uploads/about_health1.webp',
        status: 'published',
      },
      {
        title: 'Susrutha Academy of Classical Panchakarma Training',
        slug: 'susrutha-panchakarma-academy',
        pillarType: 'Training Wing',
        tagline: 'Training the Next Generation of Skilled Panchakarma Therapists',
        description: 'Institutional training wing offering diploma and certificate courses for male and female Panchakarma therapists in classical Kerala techniques.',
        coverImage: '/uploads/doctors_team.webp',
        status: 'published',
      },
      {
        title: 'Susrutha Telemedicine & Global Virtual Healthcare Wing',
        slug: 'global-telemedicine-wing',
        pillarType: 'Digital Health',
        tagline: 'Authentic Ayurveda Delivered Anywhere in the World',
        description: 'Global digital consultations connecting international patients in the US, Europe, Middle East, and Asia with senior Kerala Vaidyas.',
        coverImage: '/uploads/banner_welcome.webp',
        status: 'published',
      }
    ]);

    await Affiliation.create([
      {
        title: 'Government Ayurveda Medical College Thiruvananthapuram',
        name: 'Government Ayurveda Medical College Thiruvananthapuram',
        category: 'ACADEMIC',
        logoUrl: '/uploads/trust_logo.webp',
        description: 'Academic legacy and alumni connection through Prof. Dr. Krishnankutty Nair (Late HOD Panchakarma).',
        websiteUrl: 'https://gactvm.kerala.gov.in',
        sortOrder: 1,
        status: 'ACTIVE',
      },
      {
        title: 'Kerala Ayurvedic Studies & Research Society (KASRS)',
        name: 'Kerala Ayurvedic Studies & Research Society',
        category: 'RESEARCH',
        logoUrl: '/uploads/pharma_logo.webp',
        description: 'Recognized society collaborating on clinical documentation and standardization of traditional Kerala Kashayam decoctions.',
        websiteUrl: 'https://kerala.gov.in',
        sortOrder: 2,
        status: 'ACTIVE',
      },
      {
        title: 'National Commission for Indian System of Medicine (NCISM)',
        name: 'National Commission for Indian System of Medicine',
        category: 'GOVERNMENT',
        logoUrl: '/uploads/trust_logo.webp',
        description: 'Regulatory compliance and statutory registration for Ayurvedic hospital and clinical practice in India.',
        websiteUrl: 'https://ncismindia.org',
        sortOrder: 3,
        status: 'ACTIVE',
      },
      {
        title: 'National Accreditation Board for Hospitals & Healthcare Providers (NABH)',
        name: 'NABH Accredited Healthcare Provider',
        category: 'ACCREDITATION',
        logoUrl: '/uploads/susrutha-logo.webp',
        description: 'Hospital accreditation assuring the highest standards of patient safety, sanitation, and clinical governance.',
        websiteUrl: 'https://nabh.co',
        sortOrder: 4,
        status: 'ACTIVE',
      },
      {
        title: 'Kerala Tourism Approved Green Leaf Ayurveda Hospital',
        name: 'Kerala Tourism Department Accreditation',
        category: 'GOVERNMENT',
        logoUrl: '/uploads/susrutha-logo.webp',
        description: 'Certified Green Leaf classification awarded to top-tier authentic Ayurvedic inpatient care facilities in Kerala.',
        websiteUrl: 'https://keralatourism.org',
        sortOrder: 5,
        status: 'ACTIVE',
      }
    ]);

    // ==========================================
    // 10. BLOG POSTS (8 ARTICLES)
    // ==========================================
    console.log('10. Seeding 8 Authentic Ayurvedic Health Blogs...');
    await Blog.create([
      {
        title: 'Understanding Spondylosis: How Ayurvedic Panchakarma Heals Degenerative Spinal Discs',
        slug: 'understanding-spondylosis-ayurveda-panchakarma',
        excerpt: 'Discover how localized therapies like Kati Basti and Elakizhi rehydrate drying spinal discs and relieve nerve pain without surgery.',
        content: `Cervical and Lumbar Spondylosis are among the most common causes of back pain and neck stiffness today. In modern lifestyles dominated by prolonged desk work and sedentary habits, spinal disc degeneration is occurring at younger ages than ever before.\n\n### The Ayurvedic View on Spinal Degeneration\nAccording to classical Ayurveda, Spondylosis is classified as a Vata-predominant disorder (Asthi-Majja Gata Vata). Vata dosha naturally possesses dry (Ruksha), cold (Seetha), and rough (Khara) qualities. When Vata becomes aggravated due to poor posture, stress, or improper diet, it drains the natural lubricating fluid (Sleshaka Kapha) from the intervertebral discs.\n\nAs disc height decreases, spinal nerves become pinched, causing radiating pain, numbness, and muscular spasms down the arms or legs.\n\n### Non-Surgical Healing Through Panchakarma\nAt Susrutha Ayurveda Hospital, our non-surgical clinical protocol focuses on two key phases:\n\n1. **Deep Tissue Lubrication (Kati / Greeva Basti)**: Warm medicated herbal oils are pooled over the spinal region in a leak-proof dough reservoir. This allows fat-soluble herbal active ingredients to penetrate deep into disc cartilage, rehydrating the tissue and reversing disc shrinkage.\n2. **Inflammation Reduction (Elakizhi)**: Warm boluses filled with fresh anti-inflammatory leaves (Eranda, Arka, Nirgundi) fried in sesame thailam are massaged over the spine. This flushes metabolic toxins, reduces swelling, and relaxes rigid muscles.\n\nCombined with internal Kashayams that nourish bone and nerve tissue, over 90% of spondylosis cases achieve lasting pain-free mobility without surgical intervention.`,
        category: 'Spine Health',
        tags: ['Spondylosis', 'Spine Care', 'Kati Basti', 'Elakizhi', 'Back Pain'],
        authorName: 'Dr. Krishnakumar K.',
        authorTitle: 'Chief Physician & Managing Director',
        coverImage: '/uploads/opt_spine_joint.jpg',
        readTimeMinutes: 6,
        isFeatured: true,
        seoTitle: 'Ayurvedic Treatment for Cervical & Lumbar Spondylosis | Susrutha',
        seoDescription: 'Learn how non-surgical Ayurvedic Panchakarma treatments like Kati Basti and Elakizhi rehydrate spinal discs and relieve sciatica pain naturally.',
        status: 'PUBLISHED',
        publishedAt: new Date('2026-01-15'),
      },
      {
        title: 'The Science of Shirodhara: How Warm Herbal Oil Calms Stress and Cures Insomnia',
        slug: 'science-of-shirodhara-stress-insomnia',
        excerpt: 'Explore the physiological mechanism behind Shirodhara and why continuous herbal oil pouring over the forehead restores deep alpha brainwaves.',
        content: `Shirodhara is perhaps the most iconic therapy in Ayurveda, recognized worldwide for its profound calming effect on the human mind.\n\n### Physiological Mechanism of Shirodhara\nWhen a continuous, rhythmic stream of warm medicated oil flows gently over the Ajna Chakra (forehead region), it produces a constant pressure wave that stimulates the superficial cutaneous nerves of the forehead. These nerve impulses travel to the hypothalamus and pineal gland, triggering the release of serotonin and melatonin while significantly lowering circulating cortisol levels.\n\n### Conditions Benefited by Shirodhara\n- **Chronic Insomnia**: Restores natural circadian sleep cycles after 7 consecutive days.\n- **Anxiety & Panic Disorders**: Shifts the autonomic nervous system from sympathetic fight-or-flight to parasympathetic relaxation.\n- **Migraine Headaches**: Relieves intracranial vascular spasms and neck muscle tension.`,
        category: 'Mental Wellness',
        tags: ['Shirodhara', 'Insomnia', 'Stress Relief', 'Migraine', 'Ayurveda'],
        authorName: 'Dr. Priyanka R.',
        authorTitle: 'Consultant Ayurvedic Physician',
        coverImage: '/uploads/treatment-sirodhara.webp',
        readTimeMinutes: 5,
        isFeatured: true,
        seoTitle: 'Shirodhara Treatment for Stress & Insomnia | Susrutha Ayurveda',
        seoDescription: 'Discover how Shirodhara oil stream therapy calms the nervous system, cures insomnia, and relieves chronic migraine.',
        status: 'PUBLISHED',
        publishedAt: new Date('2026-02-01'),
      },
      {
        title: 'Non-Surgical Kshara Sutra Therapy for Piles & Fistula: Complete Recovery Guide',
        slug: 'non-surgical-kshara-sutra-piles-fistula-guide',
        excerpt: 'Why Kshara Sutra alkaline thread therapy is recognized by the WHO as the most effective, recurrence-free treatment for Fistula-in-Ano.',
        content: `Ano-rectal diseases like Piles (Arshas) and Fistula-in-Ano (Bhagandara) cause immense discomfort, pain, and embarrassment. Surgery often carries risks of sphincter damage or high recurrence rates.\n\n### What is Kshara Sutra?\nKshara Sutra is a specialized parasurgical procedure where a linen thread coated 21 times with Snuhi latex, Apamarga Kshara, and Haridra (turmeric) is placed in the fistulous tract.\n\n### Key Advantages\n1. **Zero Sphincter Damage**: Preserves anal continence completely.\n2. **Simultaneous Cutting & Healing**: The alkaline coating cuts the tract while turmeric promotes tissue healing.\n3. **Low Recurrence Rate**: Less than 1% recurrence compared to 30%+ in conventional fistulotomy.`,
        category: 'Proctology',
        tags: ['Kshara Sutra', 'Piles', 'Fistula', 'Ano Rectal', 'Dr Sasidharan'],
        authorName: 'Dr. P. Sasidharan',
        authorTitle: 'Senior Consultant Proctology Specialist',
        coverImage: '/uploads/dept_ano.webp',
        readTimeMinutes: 7,
        isFeatured: true,
        seoTitle: 'Non-Surgical Kshara Sutra Treatment for Piles & Fistula | Susrutha',
        seoDescription: 'Learn about WHO-recognized Kshara Sutra thread therapy for curing Fistula-in-Ano and Piles without open surgery.',
        status: 'PUBLISHED',
        publishedAt: new Date('2026-02-10'),
      },
      {
        title: 'Ayurvedic Management of PCOS: Natural Hormonal Rebalancing and Fertility Care',
        slug: 'ayurvedic-management-pcos-fertility-care',
        excerpt: 'How holistic Ayurveda addresses the root metabolic cause of PCOS to regulate menstrual cycles and support conception naturally.',
        content: `Polycystic Ovarian Syndrome (PCOS) is a multi-system endocrine disorder affecting 1 in 5 women today. Rather than suppressing symptoms with synthetic birth control pills, Ayurveda restores internal hormonal balance.\n\n### The Root Cause: Kapha-Vata Blockage\nIn Ayurveda, PCOS is viewed as a blockage of Artava Vaha Srotas (female reproductive channels) caused by sticky Kapha and sluggish Vata. This prevents the normal maturation and release of ova from the ovaries.\n\n### The Susrutha Gynaecology Protocol\n- **Uttara Basti**: Direct uterine instillation of medicated ghritham to clean endometrial lining.\n- **Herbal Kashayams**: Kanchanara Guggulu and Sukumaram Kashayam to dissolve ovarian cysts.\n- **Pathya Lifestyle**: Low glycemic diet and morning Pranayama yoga.`,
        category: 'Womens Health',
        tags: ['PCOS', 'Fertility', 'Womens Health', 'Dr Sreeja', 'Uttara Basti'],
        authorName: 'Dr. Sreeja Krishna S.',
        authorTitle: 'Senior Director & Gynaecology Lead',
        coverImage: '/uploads/dept_fertilization.webp',
        readTimeMinutes: 6,
        isFeatured: false,
        seoTitle: 'Ayurvedic PCOS & Female Infertility Treatment | Susrutha Ayurveda',
        seoDescription: 'Discover natural Ayurvedic treatments for PCOS, irregular periods, and female infertility with Dr. Sreeja Krishna.',
        status: 'PUBLISHED',
        publishedAt: new Date('2026-02-15'),
      },
      {
        title: 'Rebuilding Joint Mobility in Rheumatoid Arthritis: An Ama-Pachana Approach',
        slug: 'rebuilding-joint-mobility-rheumatoid-arthritis',
        excerpt: 'Understanding why clearing gut toxins (Ama) is the essential first step before treating joint pain in Rheumatoid Arthritis.',
        content: `Rheumatoid Arthritis (Amavata) is often treated with lifelong immunosuppressants. Ayurveda approaches RA by clearing the root toxin: Ama.\n\n### The Ama-Vata Connection\nWhen digestive fire (Agni) is weak, undigested food ferments into a sticky toxic bio-waste called Ama. This Ama circulates through the bloodstream and settles in joint synovia, triggering immune swelling.\n\n### Treatment Strategy\n1. **Ama Pachana**: Administering spicy bitters like Shaddharana Choornam to digest metabolic waste.\n2. **Dry Swedana (Valuka Sweda)**: Fomentation with warm sand bags to absorb joint edema.\n3. **Virechana**: Purgation therapy to flush Pitta-Ama from the liver and intestines.`,
        category: 'Rheumatology',
        tags: ['Rheumatoid Arthritis', 'Joint Mobility', 'Ama Pachana', 'Panchakarma'],
        authorName: 'Dr. Vinaya Babu',
        authorTitle: 'Consultant Ayurvedic Physician',
        coverImage: '/uploads/dept_rheumatology.webp',
        readTimeMinutes: 5,
        isFeatured: false,
        seoTitle: 'Rheumatoid Arthritis Ayurvedic Treatment | Susrutha Hospital',
        seoDescription: 'Learn how Ama-pachana digestive detox restores joint mobility and reduces swelling in Rheumatoid Arthritis.',
        status: 'PUBLISHED',
        publishedAt: new Date('2026-02-18'),
      },
      {
        title: 'The Power of Njavarakizhi: Rejuvenating Wasted Muscles and Post-Stroke Paralysis',
        slug: 'power-of-njavarakizhi-post-stroke-rehab',
        excerpt: 'How medicinal Njavara rice cooked in herbal milk provides intensive muscle nourishment and neurological repair.',
        content: `Post-stroke paralysis (Pakshaghata) leaves limbs weak, spastic, or emaciated. Njavarakizhi is Ayurveda’s primary muscle rejuvenator (Brimhana Sweda).\n\n### What Makes Njavara Rice Unique?\nNjavara is a special 60-day medicinal rice strain harvested in Kerala. Rich in complex amino acids, when cooked in Bala decoction and cow milk, it passes nutritive elements directly into muscular Dhatus.\n\n### Rehabilitation Benefits\n- Tones weak paralytic muscles\n- Prevents joint contractures and muscle wasting\n- Stimulates peripheral motor nerve endings`,
        category: 'Neurology',
        tags: ['Njavarakizhi', 'Stroke Rehab', 'Paralysis', 'Panchakarma', 'Kerala Ayurveda'],
        authorName: 'Dr. Biju Kumar',
        authorTitle: 'Senior Neuro Rehab Specialist',
        coverImage: '/uploads/treatment-njavarakizhi.webp',
        readTimeMinutes: 6,
        isFeatured: false,
        seoTitle: 'Post-Stroke Paralysis Rehabilitation with Njavarakizhi | Susrutha',
        seoDescription: 'Discover how Njavarakizhi rice bolus therapy restores muscle tone and motor control in post-stroke recovery.',
        status: 'PUBLISHED',
        publishedAt: new Date('2026-02-20'),
      },
      {
        title: 'Ayurvedic Pathya Diet: What to Eat During Panchakarma Detoxification',
        slug: 'ayurvedic-pathya-diet-panchakarma-guide',
        excerpt: 'Why diet is considered 50% of Panchakarma success and how Pathya foods facilitate deep cellular purge.',
        content: `During Panchakarma detox, the digestive fire (Agni) becomes delicate. Eating heavy or incompatible food can reverse therapy benefits.\n\n### Pathya Guidelines During Inpatient Stay\n- **Primary Foods**: Medicated rice gruel (Kanjhy), Mung dal soup, roasted cumin water.\n- **Avoid**: Cold water, raw salads, dairy cheese, fried food, AC air exposure.\n- **Post Detox Diet (Samsarjana Krama)**: Step-by-step transition from thin gruel to solid meals over 3 to 7 days.`,
        category: 'Ayurvedic Nutrition',
        tags: ['Pathya Diet', 'Panchakarma', 'Ayurvedic Nutrition', 'Detox Food'],
        authorName: 'Dr. Roopasree',
        authorTitle: 'Resident Vaidya & Inpatient Lead',
        coverImage: '/uploads/ayur_nutri.webp',
        readTimeMinutes: 4,
        isFeatured: false,
        seoTitle: 'Pathya Diet Guidelines During Panchakarma | Susrutha Hospital',
        seoDescription: 'Complete guide to Ayurvedic Pathya diet foods and rules during Panchakarma detoxification.',
        status: 'PUBLISHED',
        publishedAt: new Date('2026-02-22'),
      },
      {
        title: 'Digital Eye Strain & Neck Pain in Tech Professionals: Preventive Ayurvedic Protocols',
        slug: 'digital-eye-strain-neck-pain-tech-professionals',
        excerpt: 'Simple Ayurvedic rituals, Nethra Tarpana, and Greeva Basti therapies for software developers working long hours.',
        content: `IT professionals spend 8 to 12 hours daily in front of glowing monitors. This triggers computer vision syndrome and neck stiffness.\n\n### Preventive Rituals for Screen Workers\n1. **20-20-20 Eye Splash**: Splash cold rose water over closed eyes every 2 hours.\n2. **Nethra Tarpana**: Bi-monthly herbal ghee eye bath to lubricate dry cornea.\n3. **Greeva Basti**: Weekend warm oil pooling over neck to relieve postural disc strain.`,
        category: 'Corporate Wellness',
        tags: ['Tech Stress', 'Eye Strain', 'Nethra Tarpana', 'Neck Pain', 'Technopark'],
        authorName: 'Dr. Nithya',
        authorTitle: 'Consultant Ayurvedic Physician',
        coverImage: '/uploads/facility_yoga.webp',
        readTimeMinutes: 5,
        isFeatured: false,
        seoTitle: 'Ayurvedic Treatment for Digital Eye Strain & Neck Pain | Susrutha',
        seoDescription: 'Prevent computer vision syndrome and ergonomic neck strain with Ayurvedic Nethra Tarpana and Greeva Basti care.',
        status: 'PUBLISHED',
        publishedAt: new Date('2026-02-25'),
      }
    ]);

    // ==========================================
    // 11. FAQS (15 CATEGORIZED FAQS)
    // ==========================================
    console.log('11. Seeding 15 Categorized FAQs...');
    await FAQ.create([
      {
        question: 'What makes Susrutha Ayurveda Hospital different from commercial resorts?',
        answer: 'Susrutha is a clinical inpatient Panchakarma hospital institution led by senior MD/MS Ayurvedic physicians carrying a 36-year legacy. We offer 24x7 resident Vaidya monitoring, genuine GMP pharmacy, and evidence-based clinical protocols rather than superficial spa massages.',
        category: 'General Queries',
        sortOrder: 1,
        status: 'ACTIVE',
      },
      {
        question: 'How long should an inpatient stay for Panchakarma treatment be?',
        answer: 'Standard clinical Panchakarma programs range from 7 to 14 days. Severe conditions like stroke rehabilitation or chronic rheumatoid arthritis may require 21 days for complete recovery.',
        category: 'General Queries',
        sortOrder: 2,
        status: 'ACTIVE',
      },
      {
        question: 'Are doctors available 24x7 at Kattakada Main Campus?',
        answer: 'Yes, Kattakada Main Hospital has 24x7 resident physicians and trained nursing staff present on-site round the clock.',
        category: 'General Queries',
        sortOrder: 3,
        status: 'ACTIVE',
      },
      {
        question: 'Is Elakizhi leaf fomentation effective for acute sciatica pain?',
        answer: 'Yes, Elakizhi coupled with Kati Basti oil pooling provides rapid pain relief for acute sciatica by reducing nerve inflammation and muscle spasms.',
        category: 'Treatments & Panchakarma',
        sortOrder: 4,
        status: 'ACTIVE',
      },
      {
        question: 'What oil is used for Shirodhara treatment?',
        answer: 'Therapeutic oils like Kheerabala Thailam, Chandanadi Thailam, or medicated buttermilk (Takradhara) are chosen based on individual Prakriti and diagnosis.',
        category: 'Treatments & Panchakarma',
        sortOrder: 5,
        status: 'ACTIVE',
      },
      {
        question: 'Can Kshara Sutra cure Fistula-in-Ano without surgery?',
        answer: 'Yes, Kshara Sutra is a WHO-recognized parasurgical procedure that cuts and heals fistulous tracts with less than 1% recurrence rate and zero risk of incontinence.',
        category: 'Treatments & Panchakarma',
        sortOrder: 6,
        status: 'ACTIVE',
      },
      {
        question: 'Are therapies performed by male or female therapists?',
        answer: 'Male patients receive therapies from trained male therapists, and female patients are treated by certified female Panchakarma therapists.',
        category: 'Treatments & Panchakarma',
        sortOrder: 7,
        status: 'ACTIVE',
      },
      {
        question: 'What room categories are available for inpatient admission at Kattakada?',
        answer: 'We offer General Inpatient Wards, Private Deluxe AC Rooms, and Executive Suites with attached washrooms, TV, Wi-Fi, and companion beds.',
        category: 'Inpatient Admission & Facilities',
        sortOrder: 8,
        status: 'ACTIVE',
      },
      {
        question: 'Is Pathya dietary food provided during inpatient stay?',
        answer: 'Yes, our in-house Pathya kitchen prepares fresh organic vegetarian meals, soups, and herbal teas customized according to doctor prescriptions.',
        category: 'Inpatient Admission & Facilities',
        sortOrder: 9,
        status: 'ACTIVE',
      },
      {
        question: 'Can family members stay with the patient in private rooms?',
        answer: 'Yes, all private rooms include a dedicated companion bed and seating arrangement for one bystander.',
        category: 'Inpatient Admission & Facilities',
        sortOrder: 10,
        status: 'ACTIVE',
      },
      {
        question: 'Are Ayurvedic hospital treatments covered under medical insurance?',
        answer: 'Yes, Susrutha is an accredited NABH hospital campus. Many major health insurance policies provide reimbursement for inpatient Ayurvedic care under AYUSH coverage.',
        category: 'Insurance & Payment',
        sortOrder: 11,
        status: 'ACTIVE',
      },
      {
        question: 'What payment modes are accepted at the hospital billing desk?',
        answer: 'We accept Credit/Debit Cards, UPI, Net Banking, cash, and direct bank transfers.',
        category: 'Insurance & Payment',
        sortOrder: 12,
        status: 'ACTIVE',
      },
      {
        question: 'How do I book an online video consultation with Chief Physician Dr. Krishnakumar?',
        answer: 'You can select the "Online Video Consultation" option on our website booking portal or contact our global desk via WhatsApp (+91 9656656736).',
        category: 'Doctor Consultation',
        sortOrder: 13,
        status: 'ACTIVE',
      },
      {
        question: 'Can medicines be shipped internationally to the US or UK after online consultation?',
        answer: 'Yes, our global wing dispatches authentic herbal medicines worldwide via DHL/FedEx with full prescription documentation.',
        category: 'Doctor Consultation',
        sortOrder: 14,
        status: 'ACTIVE',
      },
      {
        question: 'Do I need prior appointment for outpatient OPD at Kowdiar clinic?',
        answer: 'While walk-in patients are welcomed, booking a prior appointment is highly recommended to avoid wait times.',
        category: 'Doctor Consultation',
        sortOrder: 15,
        status: 'ACTIVE',
      }
    ]);

    // ==========================================
    // 12. TESTIMONIALS (10 PATIENT REVIEWS)
    // ==========================================
    console.log('12. Seeding 10 Authentic Patient Testimonials...');
    await Testimonial.create([
      {
        patientName: 'Ramesh Kumar',
        patientLocation: 'Thiruvananthapuram, Kerala',
        treatmentReceived: 'Low Back Pain & Sciatica Care Package',
        branchId: kattakadaBranch._id,
        rating: 5,
        reviewText: 'I was suffering from severe L4-L5 disc herniation and intense sciatica pain for 2 years. Doctors elsewhere advised spinal surgery. After 14 days of Kati Basti and Elakizhi at Susrutha Kattakada under Dr. Krishnakumar, my pain has 100% vanished and I am walking freely!',
        patientPhoto: '/uploads/kowdiar_gallery_01.webp',
        videoUrl: 'https://www.youtube.com/watch?v=video1',
        isFeatured: true,
        status: 'ACTIVE',
      },
      {
        patientName: 'Dr. Sarah Jenkins',
        patientLocation: 'London, United Kingdom',
        treatmentReceived: '14-Day Full Body Panchakarma Rejuvenation',
        branchId: kattakadaBranch._id,
        rating: 5,
        reviewText: 'As a physician in the UK, I was skeptical about traditional medicine. Susrutha proved that authentic Kerala Panchakarma is clinically profound. The Shirodhara therapy cured my 5-year chronic insomnia within a week!',
        patientPhoto: '/uploads/kowdiar_gallery_03.webp',
        videoUrl: 'https://www.youtube.com/watch?v=video2',
        isFeatured: true,
        status: 'ACTIVE',
      },
      {
        patientName: 'Subhash Nair',
        patientLocation: 'Kollam, Kerala',
        treatmentReceived: 'Kshara Sutra Fistula Treatment',
        branchId: kattakadaBranch._id,
        rating: 5,
        reviewText: 'Dr. P. Sasidharan is a godsend for patients with Fistula. The Kshara Sutra procedure was completely painless and cured my recurring fistula without any surgery. Infinite gratitude to the entire medical team!',
        patientPhoto: '/uploads/kowdiar_gallery_05.webp',
        videoUrl: '',
        isFeatured: true,
        status: 'ACTIVE',
      },
      {
        patientName: 'Anitha & Rajesh V.',
        patientLocation: 'Ernakulam, Kerala',
        treatmentReceived: 'PCOS & Fertility Care Protocol',
        branchId: kowdiarBranch._id,
        rating: 5,
        reviewText: 'We had been trying for a child for 4 years due to severe PCOS. Dr. Sreeja Krishna guided us through Uttara Basti and internal Kashayams. Within 6 months of treatment, we naturally conceived our baby boy!',
        patientPhoto: '/uploads/kowdiar_gallery_07.webp',
        videoUrl: '',
        isFeatured: true,
        status: 'ACTIVE',
      },
      {
        patientName: 'Mathew Thomas',
        patientLocation: 'Dubai, UAE',
        treatmentReceived: 'Post-Stroke Hemiplegia Neuro Rehab',
        branchId: kattakadaBranch._id,
        rating: 5,
        reviewText: 'My father had a stroke leaving his left side paralyzed. After 21 days of intensive Njavarakizhi and Marma rehab under Dr. Biju Kumar, he is standing and walking with confidence. Outstanding hospital care.',
        patientPhoto: '/uploads/kowdiar_gallery_09.webp',
        videoUrl: '',
        isFeatured: true,
        status: 'ACTIVE',
      },
      {
        patientName: 'Priya Sundaram',
        patientLocation: 'Bengaluru, Karnataka',
        treatmentReceived: 'Takradhara Psoriasis Care',
        branchId: kowdiarBranch._id,
        rating: 5,
        reviewText: 'My skin psoriasis scaling reduced by 80% after 14 days of Takradhara and blood detox. Dr. Reshma and staff took care of me like family.',
        patientPhoto: '/uploads/kowdiar_gallery_11.webp',
        videoUrl: '',
        isFeatured: false,
        status: 'ACTIVE',
      },
      {
        patientName: 'Gopakumar Pillai',
        patientLocation: 'Thiruvananthapuram',
        treatmentReceived: 'Rheumatoid Arthritis Ama-Pachana',
        branchId: kattakadaBranch._id,
        rating: 5,
        reviewText: 'My morning hand joint stiffness and swelling are completely under control now thanks to Dr. Vinaya Babu.',
        patientPhoto: '/uploads/kowdiar_gallery_13.webp',
        videoUrl: '',
        isFeatured: false,
        status: 'ACTIVE',
      },
      {
        patientName: 'Arjun Menon',
        patientLocation: 'Technopark, Trivandrum',
        treatmentReceived: 'Tech Stress & Nethra Tarpana Package',
        branchId: technoparkBranch._id,
        rating: 5,
        reviewText: 'As a software engineer with severe eye strain and neck pain, the weekend Nethra Tarpana and Greeva Basti gave me instant relief.',
        patientPhoto: '/uploads/kowdiar_gallery_15.webp',
        videoUrl: '',
        isFeatured: false,
        status: 'ACTIVE',
      },
      {
        patientName: 'Lakshmi Ammal',
        patientLocation: 'Neyyattinkara',
        treatmentReceived: 'Knee Osteoarthritis Janu Basti',
        branchId: kattakadaBranch._id,
        rating: 5,
        reviewText: 'I can climb steps without knee pain after 7 days of Janu Basti oil treatment. Highly recommended!',
        patientPhoto: '/uploads/kowdiar_gallery_17.webp',
        videoUrl: '',
        isFeatured: false,
        status: 'ACTIVE',
      },
      {
        patientName: 'Vikram Sethi',
        patientLocation: 'New Delhi',
        treatmentReceived: 'Executive Rejuvenation Package',
        branchId: kowdiarBranch._id,
        rating: 5,
        reviewText: 'World-class hospital ambience, expert doctors, and authentic Kerala Panchakarma therapies.',
        patientPhoto: '/uploads/kowdiar_gallery_19.webp',
        videoUrl: '',
        isFeatured: false,
        status: 'ACTIVE',
      }
    ]);

    // ==========================================
    // 13. NEWS & EVENTS (6 ARTICLES)
    // ==========================================
    console.log('13. Seeding 6 News & Event Articles...');
    await NewsEvent.create([
      {
        title: 'Susrutha Institute Launches International Research Center in Collaboration with ASOTRA Inc.',
        slug: 'susrutha-launches-international-research-center-asotra',
        type: 'press_release',
        publicationType: 'newspaper',
        publisherName: 'The Hindu & Mathrubhumi',
        publishedDate: new Date('2026-01-10'),
        summary: 'Susrutha Institute of Ayurvedic Sciences announced a major research partnership with Dr. Satish Asotra to validate classical Panchakarma therapies.',
        content: 'Thiruvananthapuram: Susrutha Institute of Ayurvedic Sciences has entered into a formal research agreement with US-based ASOTRA Healthcare Inc...',
        coverImage: '/uploads/pub_asotra.webp',
        externalLink: 'https://thehindu.com',
        isFeatured: true,
        status: 'published',
      },
      {
        title: 'Free Spine & Joint Health Camp Conducted at Kowdiar Branch',
        slug: 'free-spine-joint-health-camp-kowdiar',
        type: 'event',
        publicationType: 'community',
        publisherName: 'Susrutha Media Desk',
        publishedDate: new Date('2026-01-25'),
        summary: 'Over 250 patients received free consultations and posture screenings during the 2-day spine camp.',
        content: 'Susrutha Kowdiar Centre hosted a free community spine checkup camp where Dr. Krishnakumar K. provided consultations for spondylosis and sciatica...',
        coverImage: '/uploads/kowdiar_gallery_06.webp',
        isFeatured: true,
        status: 'published',
      },
      {
        title: 'Dr. Krishnakumar K. Awarded Excellence in Panchakarma Clinical Practice',
        slug: 'dr-krishnakumar-awarded-excellence-panchakarma',
        type: 'award',
        publicationType: 'journal',
        publisherName: 'Ayurveda Medical Association of India',
        publishedDate: new Date('2026-02-05'),
        summary: 'Chief Physician Dr. Krishnakumar recognized for 28 years of non-surgical spine care excellence.',
        content: 'The Ayurveda Medical Association of India conferred the State Clinical Excellence Award on Dr. Krishnakumar K...',
        coverImage: '/uploads/dr_krishnakumar.webp',
        isFeatured: true,
        status: 'published',
      },
      {
        title: 'Publication: Clinical Efficacy of Kati Basti in Lumbar Disc Degeneration',
        slug: 'publication-clinical-efficacy-kati-basti',
        type: 'research_publication',
        publicationType: 'journal',
        publisherName: 'International Journal of Ayurvedic Medicine',
        publishedDate: new Date('2026-02-12'),
        summary: 'Clinical study demonstrating 88% pain reduction in lumbar disc herniation following 14 days of Kati Basti.',
        content: 'A peer-reviewed study authored by Dr. Dipu Sukumar and Dr. Krishnakumar K. has been published in IJAM...',
        coverImage: '/uploads/pub_2018_nov.webp',
        isFeatured: false,
        status: 'published',
      },
      {
        title: 'Susrutha Hospital Kattakada Receives NABH Accreditation Re-certification',
        slug: 'susrutha-kattakada-receives-nabh-accreditation',
        type: 'accreditation',
        publicationType: 'official',
        publisherName: 'NABH Quality Council of India',
        publishedDate: new Date('2026-02-18'),
        summary: 'Kattakada Main Hospital campus successfully renewed its full NABH accreditation for quality patient care.',
        content: 'The National Accreditation Board for Hospitals & Healthcare Providers has renewed accreditation for Susrutha Kattakada Campus...',
        coverImage: '/uploads/slider_1.webp',
        isFeatured: false,
        status: 'published',
      },
      {
        title: 'Annual Ayurvedic Rejuvenation Summit 2026 Hosted in Thiruvananthapuram',
        slug: 'annual-ayurvedic-rejuvenation-summit-2026',
        type: 'conference',
        publicationType: 'news',
        publisherName: 'Kerala Health News',
        publishedDate: new Date('2026-02-24'),
        summary: 'Leading Ayurvedic physicians gathered to discuss integrative rehabilitation strategies.',
        content: 'Susrutha Institute hosted over 150 delegate doctors at the Annual Kerala Ayurveda Summit...',
        coverImage: '/uploads/pub_2020_apr.webp',
        isFeatured: false,
        status: 'published',
      }
    ]);

    // ==========================================
    // 14. VIDEOS (8 VIDEOS)
    // ==========================================
    console.log('14. Seeding 8 Clinical & Tour Videos...');
    await Video.create([
      {
        title: 'Virtual Tour of Susrutha Inpatient Hospital Kattakada',
        slug: 'virtual-tour-susrutha-kattakada-hospital',
        category: 'facility_tour',
        youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        videoUrl: '/uploads/video_hospital.mp4',
        videoHost: 'html5',
        thumbnailUrl: '/uploads/slider_1.webp',
        duration: '04:15',
        level: 'Hospital Tour',
        rating: '4.9★',
        description: 'Explore the 30-bed inpatient campus, traditional Panchakarma suites, pharmacy, and lush green courtyards at Kattakada.',
        isFeatured: true,
        sortOrder: 1,
        status: 'published',
      },
      {
        title: 'Understanding Shirodhara Procedure by Dr. Krishnakumar K.',
        slug: 'understanding-shirodhara-procedure-dr-krishnakumar',
        category: 'treatment_demo',
        youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        videoUrl: '',
        videoHost: 'youtube',
        thumbnailUrl: '/uploads/treatment-sirodhara.webp',
        duration: '06:30',
        level: 'Doctor Explainer',
        rating: '4.95★',
        description: 'Chief Physician Dr. Krishnakumar explains how continuous warm herbal oil stream calms insomnia and stress.',
        doctorId: doctorKrishnakumar._id,
        treatmentId: txShirodhara._id,
        isFeatured: true,
        sortOrder: 2,
        status: 'published',
      },
      {
        title: 'Kshara Sutra Therapy Explained by Dr. P. Sasidharan',
        slug: 'kshara-sutra-therapy-explained-dr-sasidharan',
        category: 'doctor_talk',
        youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        videoUrl: '',
        videoHost: 'youtube',
        thumbnailUrl: '/uploads/dr_sasidharan.webp',
        duration: '08:12',
        level: 'Clinical Talk',
        rating: '4.96★',
        description: 'Senior Proctologist Dr. P. Sasidharan describes the non-surgical cure for Piles and Fistula using Kshara Sutra threads.',
        doctorId: doctorSasidharan._id,
        treatmentId: txKsharaSutra._id,
        isFeatured: true,
        sortOrder: 3,
        status: 'published',
      },
      {
        title: 'Patient Recovery Story: Non-Surgical Sciatica Healing',
        slug: 'patient-recovery-story-sciatica-healing',
        category: 'patient_testimonial',
        youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        videoUrl: '',
        videoHost: 'youtube',
        thumbnailUrl: '/uploads/opt_spine_joint.jpg',
        duration: '03:45',
        level: 'Testimonial',
        rating: '5.0★',
        description: 'Patient Ramesh Kumar shares how 14 days of Kati Basti cured his severe sciatica and avoided spine surgery.',
        isFeatured: true,
        sortOrder: 4,
        status: 'published',
      },
      {
        title: 'Women’s Fertility & Post Natal Care with Dr. Sreeja Krishna',
        slug: 'womens-fertility-post-natal-care-dr-sreeja',
        category: 'doctor_talk',
        youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        videoUrl: '',
        videoHost: 'youtube',
        thumbnailUrl: '/uploads/dr_sreeja_krishna.webp',
        duration: '07:20',
        level: 'Doctor Talk',
        rating: '4.92★',
        description: 'Dr. Sreeja Krishna discusses natural Ayurvedic fertility protocols for PCOS and traditional Kerala Prasava Raksha.',
        doctorId: doctorSreeja._id,
        isFeatured: false,
        sortOrder: 5,
        status: 'published',
      },
      {
        title: 'Demonstration of Authentic Elakizhi Herbal Fomentation',
        slug: 'demonstration-elakizhi-herbal-fomentation',
        category: 'treatment_demo',
        youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        videoUrl: '',
        videoHost: 'youtube',
        thumbnailUrl: '/uploads/treatment-njavarakizhi.webp',
        duration: '05:10',
        level: 'Procedure Walkthrough',
        rating: '4.88★',
        description: 'Step-by-step demonstration of fresh medicinal leaf bolus frying and rhythmic Elakizhi massage.',
        treatmentId: txElakizhi._id,
        isFeatured: false,
        sortOrder: 6,
        status: 'published',
      },
      {
        title: 'Yoga & Physiotherapy for Spine Health at Susrutha',
        slug: 'yoga-physiotherapy-spine-health-susrutha',
        category: 'wellness_class',
        youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        videoUrl: '',
        videoHost: 'youtube',
        thumbnailUrl: '/uploads/facility_yoga.webp',
        duration: '10:15',
        level: 'Exercise Class',
        rating: '4.85★',
        description: 'Daily yoga poses and postural exercises for preventing cervical and lumbar spine stiffness.',
        isFeatured: false,
        sortOrder: 7,
        status: 'published',
      },
      {
        title: 'Panchakarma Detox Walkthrough: What to Expect During Inpatient Stay',
        slug: 'panchakarma-detox-walkthrough-inpatient-stay',
        category: 'patient_guide',
        youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        videoUrl: '',
        videoHost: 'youtube',
        thumbnailUrl: '/uploads/treatment-panchakarma.webp',
        duration: '08:45',
        level: 'Patient Orientation',
        rating: '4.91★',
        description: 'A complete guide to your inpatient admission, daily Vaidya consultations, Pathya dining, and therapy sessions.',
        isFeatured: false,
        sortOrder: 8,
        status: 'published',
      }
    ]);

    // ==========================================
    // 15. GALLERY ALBUMS (6 ALBUMS)
    // ==========================================
    console.log('15. Seeding 6 Photo Gallery Albums...');
    await GalleryAlbum.create([
      {
        title: 'Hospital Campus & Inpatient Suites - Kattakada',
        slug: 'hospital-campus-inpatient-suites-kattakada',
        category: 'infrastructure',
        description: 'Photographs of the 30-bed hospital campus, private AC suites, green inner courtyards, and inpatient facilities at Kattakada.',
        coverImage: '/uploads/slider_1.webp',
        isFeatured: true,
        status: 'published',
        mediaItems: [
          { url: '/uploads/slider_1.webp', caption: 'Kattakada Main Hospital Campus Aerial View', altText: 'Hospital Building', mediaType: 'image', sortOrder: 1 },
          { url: '/uploads/facility_room2.webp', caption: 'Private Deluxe Inpatient AC Suite', altText: 'Private Room', mediaType: 'image', sortOrder: 2 },
          { url: '/uploads/resort_room1.webp', caption: 'Executive Suite Interior', altText: 'Executive Room', mediaType: 'image', sortOrder: 3 },
          { url: '/uploads/resort_room2.webp', caption: 'Clean Modern Washroom Facilities', altText: 'Bathroom', mediaType: 'image', sortOrder: 4 },
          { url: '/uploads/resort_room3.webp', caption: 'Spacious Companion Living Area', altText: 'Living Area', mediaType: 'image', sortOrder: 5 },
          { url: '/uploads/resort_villa1.webp', caption: 'Green Courtyard Villa Block', altText: 'Villa Block', mediaType: 'image', sortOrder: 6 }
        ]
      },
      {
        title: 'Kowdiar City Speciality OPD & Panchakarma Centre',
        slug: 'kowdiar-city-speciality-centre-gallery',
        category: 'kowdiar_op',
        description: 'Photo tour of our premier city centre clinic located near Tennis Club, Kowdiar.',
        coverImage: '/uploads/kowdiar_gallery_06.webp',
        isFeatured: true,
        status: 'published',
        mediaItems: Array.from({ length: 12 }, (_, i) => ({
          url: `/uploads/kowdiar_gallery_${String(i + 1).padStart(2, '0')}.webp`,
          caption: `Kowdiar Clinic Facility View #${i + 1}`,
          altText: `Kowdiar Gallery ${i + 1}`,
          mediaType: 'image',
          sortOrder: i + 1
        }))
      },
      {
        title: 'Authentic Panchakarma Therapy Suites & Teak Droni',
        slug: 'panchakarma-therapy-suites-teak-droni',
        category: 'treatments',
        description: 'Classical therapy suites equipped with traditional teakwood Droni tables, copper Shirodhara vessels, and herbal steam chambers.',
        coverImage: '/uploads/facility_fac.webp',
        isFeatured: true,
        status: 'published',
        mediaItems: [
          { url: '/uploads/facility_fac.webp', caption: 'Traditional Teakwood Panchakarma Droni', altText: 'Teak Droni', mediaType: 'image', sortOrder: 1 },
          { url: '/uploads/facility_opt.webp', caption: 'Copper Shirodhara Therapy Setup', altText: 'Shirodhara Vessel', mediaType: 'image', sortOrder: 2 },
          { url: '/uploads/treatment-sirodhara.webp', caption: 'Live Shirodhara Session', altText: 'Shirodhara Session', mediaType: 'image', sortOrder: 3 },
          { url: '/uploads/treatment-njavarakizhi.webp', caption: 'Njavarakizhi Bolus Preparation', altText: 'Njavarakizhi', mediaType: 'image', sortOrder: 4 },
          { url: '/uploads/treatment-kati-vasti.webp', caption: 'Kati Basti Dough Dam Reservoir', altText: 'Kati Basti', mediaType: 'image', sortOrder: 5 }
        ]
      },
      {
        title: 'In-House GMP Herbal Pharmacy & Pathya Kitchen',
        slug: 'gmp-herbal-pharmacy-pathya-kitchen',
        category: 'ayur_village',
        description: 'Inside Susrutha’s GMP certified herbal pharmacy and organic dietary kitchen.',
        coverImage: '/uploads/ayur_nutri.webp',
        isFeatured: false,
        status: 'published',
        mediaItems: [
          { url: '/uploads/pharma_logo.webp', caption: 'Susrutha Genuine Herbal Pharmacy', altText: 'Pharmacy', mediaType: 'image', sortOrder: 1 },
          { url: '/uploads/ayur_nutri.webp', caption: 'Fresh Pathya Kitchari & Herbal Soup Preparation', altText: 'Pathya Food', mediaType: 'image', sortOrder: 2 },
          { url: '/uploads/about_health1.webp', caption: 'Raw Herbal Processing Unit', altText: 'Raw Herbs', mediaType: 'image', sortOrder: 3 }
        ]
      },
      {
        title: 'Research Publications & Clinical Events',
        slug: 'research-publications-clinical-events',
        category: 'events',
        description: 'Historical photos of international medical research collaborations, publications, and awards.',
        coverImage: '/uploads/pub_asotra.webp',
        isFeatured: false,
        status: 'published',
        mediaItems: [
          { url: '/uploads/pub_asotra.webp', caption: 'Dr. Satish Asotra & Dr. Krishnakumar Research Signing', altText: 'Asotra Partnership', mediaType: 'image', sortOrder: 1 },
          { url: '/uploads/pub_2018_nov.webp', caption: 'Clinical Journal Publication 2018', altText: 'Publication 2018', mediaType: 'image', sortOrder: 2 },
          { url: '/uploads/pub_2019_oct.webp', caption: 'Panchakarma Conference Keynote 2019', altText: 'Publication 2019', mediaType: 'image', sortOrder: 3 },
          { url: '/uploads/pub_2020_apr.webp', caption: 'Spine Clinical Trial Report 2020', altText: 'Publication 2020', mediaType: 'image', sortOrder: 4 }
        ]
      },
      {
        title: 'Yoga Pavilion & Green Botanical Courtyards',
        slug: 'yoga-pavilion-green-botanical-courtyards',
        category: 'herbal_garden',
        description: 'Pictures of daily morning yoga sessions and the 150+ species herbal garden.',
        coverImage: '/uploads/facility_yoga.webp',
        isFeatured: false,
        status: 'published',
        mediaItems: [
          { url: '/uploads/facility_yoga.webp', caption: 'Open-Air Yoga & Meditation Hall', altText: 'Yoga Hall', mediaType: 'image', sortOrder: 1 },
          { url: '/uploads/home_yoga.webp', caption: 'Pranayama Morning Practice', altText: 'Morning Yoga', mediaType: 'image', sortOrder: 2 },
          { url: '/uploads/about_hospital.webp', caption: 'Medicinal Herb Garden Walkway', altText: 'Herb Garden', mediaType: 'image', sortOrder: 3 }
        ]
      }
    ]);

    // ==========================================
    // 16. MEDIA FILES (DYNAMIC INDEXING OF UPLOADS)
    // ==========================================
    console.log('16. Indexing All Files in uploads/ Directory into MediaFile Collection...');
    const uploadsDir = path.join(__dirname, '../../uploads');
    if (fs.existsSync(uploadsDir)) {
      const files = fs.readdirSync(uploadsDir);
      for (const file of files) {
        const filePath = path.join(uploadsDir, file);
        const stat = fs.statSync(filePath);
        if (stat.isFile()) {
          const ext = path.extname(file).toLowerCase();
          let mimeType = 'image/webp';
          if (ext === '.jpg' || ext === '.jpeg') mimeType = 'image/jpeg';
          else if (ext === '.png') mimeType = 'image/png';
          else if (ext === '.mp4') mimeType = 'video/mp4';

          await MediaFile.create({
            filename: file,
            originalName: file,
            mimeType,
            size: stat.size,
            url: `/uploads/${file}`,
            folder: file.includes('kowdiar') ? 'kowdiar' : file.includes('dr_') ? 'doctors' : 'general',
            altText: file.replace(/[-_.]/g, ' '),
            tags: ['susrutha', 'cms_media'],
            uploadedBy: adminUser._id,
            isDeleted: false,
          });
        }
      }
      console.log(`Successfully indexed ${files.length} upload files into MediaFile database.`);
    }

    // ==========================================
    // 17. SYSTEM SETTINGS
    // ==========================================
    console.log('17. Seeding System Configuration Settings...');
    await Setting.create([
      {
        key: 'SITE_INFO',
        value: {
          hospitalName: 'Susrutha Institute of Ayurvedic Sciences & Panchakarma Hospital',
          tagline: '36+ Years of Excellence in Authentic Kerala Panchakarma & Non-Surgical Spine Care',
          logoUrl: '/uploads/susrutha-logo.webp',
          faviconUrl: '/uploads/favicon.webp',
          mainPhone: '+91 9656656736',
          emergencyPhone: '+91 9656656736',
          email: 'info@susruthaayurveda.com',
          websiteUrl: 'https://susruthaayurveda.com',
        },
        description: 'General website title, logo, and primary contact details.',
        isSystem: true,
      },
      {
        key: 'CONTACT_INFO',
        value: {
          kattakada: {
            name: 'Kattakada Inpatient Campus',
            phone: '0471-2291027 / +91 9656656736',
            address: 'Opposite Christian College, Kattakada, Thiruvananthapuram, Kerala - 695572',
            timings: '24x7 Hospital Services | OPD: 09:00 AM - 07:00 PM'
          },
          kowdiar: {
            name: 'Kowdiar Speciality OPD Clinic',
            phone: '+91 9656656736 / +91 9446583803',
            address: 'Near Tennis Club, Kowdiar, Thiruvananthapuram, Kerala - 695003',
            timings: '09:00 AM - 07:00 PM Daily'
          }
        },
        description: 'Branch contact details and operating hours.',
        isSystem: true,
      },
      {
        key: 'SOCIAL_LINKS',
        value: {
          facebook: 'https://facebook.com/susruthaayurveda',
          instagram: 'https://instagram.com/susruthaayurveda',
          youtube: 'https://youtube.com/c/susruthaayurveda',
          whatsapp: 'https://wa.me/919656656736',
        },
        description: 'Social media profile URLs.',
        isSystem: true,
      },
      {
        key: 'SEO_DEFAULTS',
        value: {
          metaTitle: 'Susrutha Ayurveda Hospital | Authentic Panchakarma & Non-Surgical Spine Care',
          metaDescription: 'Leading 30-bed inpatient Panchakarma hospital in Kerala specializing in non-surgical treatment for Spondylosis, Sciatica, Piles Kshara Sutra, and Post-Stroke Rehab.',
          keywords: 'Ayurveda Kerala, Panchakarma Hospital Trivandrum, Kati Basti Sciatica, Shirodhara Insomnia, Kshara Sutra Piles, Dr Krishnakumar',
        },
        description: 'Global SEO defaults.',
        isSystem: true,
      }
    ]);

    // ==========================================
    // 18. APPOINTMENTS (10 SAMPLE APPOINTMENTS)
    // ==========================================
    console.log('18. Seeding 10 Sample Patient Appointments for Admin UI...');
    await Appointment.create([
      {
        appointmentNumber: 'APT-2026-0001',
        patientName: 'Anil Kumar',
        patientPhone: '+91 9847012345',
        patientEmail: 'anil.kumar@example.com',
        patientAge: 45,
        patientGender: 'MALE',
        branchId: kattakadaBranch._id,
        departmentId: deptSpine._id,
        doctorId: doctorKrishnakumar._id,
        consultationType: 'OPD_INPERSON',
        preferredDate: new Date('2026-08-22'),
        preferredTimeSlot: '10:00 AM',
        symptomsNote: 'Severe lower back pain radiating down left leg for 3 weeks.',
        status: 'CONFIRMED',
        adminNotes: 'Patient advised to bring recent lumbar spine MRI film.',
      },
      {
        appointmentNumber: 'APT-2026-0002',
        patientName: 'Meera Nair',
        patientPhone: '+91 9447123456',
        patientEmail: 'meera.nair@example.com',
        patientAge: 32,
        patientGender: 'FEMALE',
        branchId: kowdiarBranch._id,
        departmentId: deptWomen._id,
        doctorId: doctorSreeja._id,
        consultationType: 'OPD_INPERSON',
        preferredDate: new Date('2026-08-23'),
        preferredTimeSlot: '11:30 AM',
        symptomsNote: 'Irregular periods and PCOS consultation.',
        status: 'PENDING',
        adminNotes: 'First time consultation.',
      },
      {
        appointmentNumber: 'APT-2026-0003',
        patientName: 'David Miller',
        patientPhone: '+44 7700900077',
        patientEmail: 'david.m@example.co.uk',
        patientAge: 52,
        patientGender: 'MALE',
        branchId: virtualBranch._id,
        departmentId: deptSpine._id,
        doctorId: doctorKrishnakumar._id,
        consultationType: 'ONLINE_VIDEO',
        preferredDate: new Date('2026-08-24'),
        preferredTimeSlot: '07:30 PM',
        symptomsNote: 'Cervical spondylosis neck stiffness and arm tingling.',
        status: 'CONFIRMED',
        adminNotes: 'Zoom link sent via email.',
      },
      {
        appointmentNumber: 'APT-2026-0004',
        patientName: 'Suresh Babu',
        patientPhone: '+91 9745112233',
        patientEmail: 'suresh.babu@example.com',
        patientAge: 58,
        patientGender: 'MALE',
        branchId: kattakadaBranch._id,
        departmentId: deptSpine._id,
        doctorId: doctorSasidharan._id,
        consultationType: 'OPD_INPERSON',
        preferredDate: new Date('2026-08-21'),
        preferredTimeSlot: '10:30 AM',
        symptomsNote: 'Kshara sutra evaluation for fistulous tract.',
        status: 'CONFIRMED',
        adminNotes: 'Directly referred by Dr. Sasidharan.',
      },
      {
        appointmentNumber: 'APT-2026-0005',
        patientName: 'Sunitha Kumari',
        patientPhone: '+91 9633221100',
        patientEmail: 'sunitha.k@example.com',
        patientAge: 41,
        patientGender: 'FEMALE',
        branchId: kowdiarBranch._id,
        departmentId: deptGenMed._id,
        doctorId: doctorPriyanka._id,
        consultationType: 'OPD_INPERSON',
        preferredDate: new Date('2026-08-22'),
        preferredTimeSlot: '03:00 PM',
        symptomsNote: 'Chronic migraine and digestive bloating.',
        status: 'COMPLETED',
        adminNotes: 'Prescribed Shirodhara and Pathya Kashayams.',
      },
      {
        appointmentNumber: 'APT-2026-0006',
        patientName: 'Karthik Raja',
        patientPhone: '+91 9895001122',
        patientEmail: 'karthik@example.com',
        patientAge: 29,
        patientGender: 'MALE',
        branchId: technoparkBranch._id,
        departmentId: deptSpine._id,
        doctorId: doctorNithya._id,
        consultationType: 'OPD_INPERSON',
        preferredDate: new Date('2026-08-25'),
        preferredTimeSlot: '05:00 PM',
        symptomsNote: 'Tech neck strain and eye dryness.',
        status: 'PENDING',
      },
      {
        appointmentNumber: 'APT-2026-0007',
        patientName: 'Elizabeth Taylor',
        patientPhone: '+1 4155552671',
        patientEmail: 'elizabeth@example.com',
        patientAge: 64,
        patientGender: 'FEMALE',
        branchId: kattakadaBranch._id,
        departmentId: deptPanchakarma._id,
        doctorId: doctorKrishnakumar._id,
        consultationType: 'OPD_INPERSON',
        preferredDate: new Date('2026-08-28'),
        preferredTimeSlot: '09:30 AM',
        symptomsNote: '14-Day Panchakarma Inpatient Admission booking.',
        status: 'CONFIRMED',
        adminNotes: 'Deluxe AC Room reserved.',
      },
      {
        appointmentNumber: 'APT-2026-0008',
        patientName: 'Vijayan Pillai',
        patientPhone: '+91 9446001144',
        patientEmail: 'vijayan@example.com',
        patientAge: 67,
        patientGender: 'MALE',
        branchId: kattakadaBranch._id,
        departmentId: deptNeuro._id,
        doctorId: doctorBiju._id,
        consultationType: 'OPD_INPERSON',
        preferredDate: new Date('2026-08-22'),
        preferredTimeSlot: '11:00 AM',
        symptomsNote: 'Post-stroke gait rehabilitation review.',
        status: 'COMPLETED',
      },
      {
        appointmentNumber: 'APT-2026-0009',
        patientName: 'Deepa Verma',
        patientPhone: '+91 9811002233',
        patientEmail: 'deepa.v@example.com',
        patientAge: 38,
        patientGender: 'FEMALE',
        branchId: kowdiarBranch._id,
        departmentId: deptRheuma._id,
        doctorId: doctorVinaya._id,
        consultationType: 'OPD_INPERSON',
        preferredDate: new Date('2026-08-24'),
        preferredTimeSlot: '10:00 AM',
        symptomsNote: 'Rheumatoid joint stiffness in hands and wrists.',
        status: 'PENDING',
      },
      {
        appointmentNumber: 'APT-2026-0010',
        patientName: 'Mohammed Al-Mansoor',
        patientPhone: '+971 501234567',
        patientEmail: 'mansoor@example.ae',
        patientAge: 50,
        patientGender: 'MALE',
        branchId: virtualBranch._id,
        departmentId: deptSpine._id,
        doctorId: doctorKrishnakumar._id,
        consultationType: 'ONLINE_VIDEO',
        preferredDate: new Date('2026-08-26'),
        preferredTimeSlot: '08:00 PM',
        symptomsNote: 'Sciatica and lumbar disc prolapse online review.',
        status: 'CONFIRMED',
      }
    ]);

    // ==========================================
    // 19. LEADS & INQUIRIES (10 SAMPLE LEADS)
    // ==========================================
    console.log('19. Seeding 10 Sample Inquiries & Callbacks for Admin UI...');
    await Lead.create([
      {
        name: 'Venkatesh Iyer',
        phone: '+91 9840012345',
        email: 'venkatesh.i@example.com',
        subject: 'Low Back Pain Package Inquiry',
        message: 'Inquiring about 14-day inpatient stay costs and Kati Basti procedures.',
        leadType: 'PACKAGE_BOOKING',
        packageId: pkgLowBack._id,
        branchId: kattakadaBranch._id,
        source: 'BOOKING_WIZARD',
        status: 'NEW',
      },
      {
        name: 'Jennifer Aniston',
        phone: '+1 3105550199',
        email: 'jennifer@example.com',
        subject: 'International Panchakarma Booking',
        message: 'Looking to visit Kerala in October for a 14-day detox program.',
        leadType: 'PACKAGE_BOOKING',
        packageId: pkgPanchakarma._id,
        branchId: kattakadaBranch._id,
        source: 'WEBSITE_CONTACT',
        status: 'CONTACTED',
        notes: 'Sent PDF brochure via email.',
      },
      {
        name: 'Harikrishnan N.',
        phone: '+91 9447009988',
        email: 'hari@example.com',
        subject: 'Callback requested for Sciatica consultation',
        leadType: 'SINGLE_TREATMENT',
        treatmentId: txKatiBasti._id,
        branchId: kowdiarBranch._id,
        source: 'HERO_CALLBACK',
        status: 'SCHEDULED',
      },
      {
        name: 'Amina Begum',
        phone: '+91 9746001122',
        email: 'amina@example.com',
        subject: 'PCOS & Fertility Consultation',
        leadType: 'GENERAL_INQUIRY',
        doctorId: doctorSreeja._id,
        branchId: kowdiarBranch._id,
        source: 'WHATSAPP',
        status: 'NEW',
      },
      {
        name: 'Prakash Rao',
        phone: '+91 9880011223',
        email: 'prakash@example.com',
        subject: 'Fistula Kshara Sutra cost details',
        leadType: 'SINGLE_TREATMENT',
        treatmentId: txKsharaSutra._id,
        doctorId: doctorSasidharan._id,
        branchId: kattakadaBranch._id,
        source: 'WEBSITE_CONTACT',
        status: 'CONTACTED',
      },
      {
        name: 'Swapna Mathew',
        phone: '+91 9495001133',
        email: 'swapna@example.com',
        subject: 'Post-natal care package booking for September',
        leadType: 'PACKAGE_BOOKING',
        packageId: pkgPostNatal._id,
        branchId: kattakadaBranch._id,
        source: 'BOOKING_WIZARD',
        status: 'NEW',
      },
      {
        name: 'Gautam Gambhir',
        phone: '+91 9810011990',
        email: 'gautam@example.com',
        subject: 'Technopark clinic opening hours',
        leadType: 'GENERAL_INQUIRY',
        branchId: technoparkBranch._id,
        source: 'FOOTER_NEWSLETTER',
        status: 'CLOSED',
      },
      {
        name: 'Savitri Devi',
        phone: '+91 9446112244',
        email: 'savitri@example.com',
        subject: 'Hospital Feedback & 5-Star Rating',
        message: 'Wonderful treatment experience during my 7-day stay.',
        leadType: 'FEEDBACK_RATING',
        rating: 5,
        branchId: kattakadaBranch._id,
        source: 'FEEDBACK_FORM',
        status: 'CLOSED',
      },
      {
        name: 'Rahul Sharma',
        phone: '+91 9900112233',
        email: 'rahul@example.com',
        subject: 'Corporate Eye Strain Detox Camp Inquiry',
        leadType: 'GENERAL_INQUIRY',
        branchId: technoparkBranch._id,
        source: 'WEBSITE_CONTACT',
        status: 'NEW',
      },
      {
        name: 'Fatima Zahra',
        phone: '+968 91234567',
        email: 'fatima@example.om',
        subject: 'Stroke Rehabilitation Inpatient Booking',
        leadType: 'PACKAGE_BOOKING',
        packageId: pkgStrokeRehab._id,
        branchId: kattakadaBranch._id,
        source: 'WHATSAPP',
        status: 'CONTACTED',
      }
    ]);

    // ==========================================
    // 20. AUDIT LOGS (10 SAMPLE LOGS)
    // ==========================================
    console.log('20. Seeding 10 Audit Log Activity Entries...');
    await AuditLog.create([
      {
        user: adminUser._id,
        userName: 'Susrutha Super Admin',
        userEmail: 'admin@susruthaayurveda.com',
        action: 'PRODUCTION_DATABASE_SEED',
        module: 'SYSTEM',
        ipAddress: '127.0.0.1',
        userAgent: 'Node.js Seed Engine',
        details: { status: 'SUCCESS', seededCollections: 22 },
        timestamp: new Date(),
      },
      {
        user: adminUser._id,
        userName: 'Susrutha Super Admin',
        userEmail: 'admin@susruthaayurveda.com',
        action: 'UPDATE_SETTING',
        module: 'SETTINGS',
        ipAddress: '127.0.0.1',
        userAgent: 'Admin Dashboard v2.0',
        details: { key: 'SITE_INFO' },
        timestamp: new Date(Date.now() - 3600000),
      },
      {
        user: editorUser._id,
        userName: 'CMS Lead Editor',
        userEmail: 'editor@susruthaayurveda.com',
        action: 'CREATE_BLOG',
        module: 'BLOGS',
        ipAddress: '10.0.0.15',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0)',
        details: { title: 'Understanding Spondylosis' },
        timestamp: new Date(Date.now() - 7200000),
      },
      {
        user: managerUserKtk._id,
        userName: 'Kattakada Campus Manager',
        userEmail: 'manager.ktk@susruthaayurveda.com',
        action: 'CONFIRM_APPOINTMENT',
        module: 'APPOINTMENTS',
        ipAddress: '192.168.1.100',
        userAgent: 'Admin UI',
        details: { appointmentNumber: 'APT-2026-0001' },
        timestamp: new Date(Date.now() - 10800000),
      },
      {
        user: adminUser._id,
        userName: 'Susrutha Super Admin',
        userEmail: 'admin@susruthaayurveda.com',
        action: 'PUBLISH_TREATMENT',
        module: 'TREATMENTS',
        ipAddress: '127.0.0.1',
        userAgent: 'Admin Dashboard',
        details: { title: 'Elakizhi' },
        timestamp: new Date(Date.now() - 14400000),
      },
      {
        user: editorUser._id,
        userName: 'CMS Lead Editor',
        userEmail: 'editor@susruthaayurveda.com',
        action: 'INDEX_MEDIA_FILES',
        module: 'MEDIA',
        ipAddress: '10.0.0.15',
        userAgent: 'Media Scanner',
        details: { count: 105 },
        timestamp: new Date(Date.now() - 18000000),
      },
      {
        user: managerUserKtk._id,
        userName: 'Kattakada Campus Manager',
        userEmail: 'manager.ktk@susruthaayurveda.com',
        action: 'UPDATE_DOCTOR_SCHEDULE',
        module: 'DOCTORS',
        ipAddress: '192.168.1.100',
        userAgent: 'Admin UI',
        details: { doctorName: 'Dr. Krishnakumar K.' },
        timestamp: new Date(Date.now() - 21600000),
      },
      {
        user: adminUser._id,
        userName: 'Susrutha Super Admin',
        userEmail: 'admin@susruthaayurveda.com',
        action: 'CREATE_CARE_PACKAGE',
        module: 'CARE_PACKAGES',
        ipAddress: '127.0.0.1',
        userAgent: 'Admin Dashboard',
        details: { title: 'Low Back Pain & Sciatica Care Package' },
        timestamp: new Date(Date.now() - 25200000),
      },
      {
        user: editorUser._id,
        userName: 'CMS Lead Editor',
        userEmail: 'editor@susruthaayurveda.com',
        action: 'CREATE_GALLERY_ALBUM',
        module: 'GALLERY',
        ipAddress: '10.0.0.15',
        userAgent: 'Admin Dashboard',
        details: { album: 'Hospital Campus & Inpatient Suites - Kattakada' },
        timestamp: new Date(Date.now() - 28800000),
      },
      {
        user: adminUser._id,
        userName: 'Susrutha Super Admin',
        userEmail: 'admin@susruthaayurveda.com',
        action: 'UPDATE_SYSTEM_ROLES',
        module: 'ROLES',
        ipAddress: '127.0.0.1',
        userAgent: 'Admin Dashboard',
        details: { rolesUpdated: 4 },
        timestamp: new Date(Date.now() - 32400000),
      }
    ]);

    console.log('===================================================');
    console.log('COMPLETE 22-MODULE PRODUCTION SEED FINISHED SUCCESSFULLY!');
    console.log('===================================================');
    process.exit(0);
  } catch (error) {
    console.error('CRITICAL SEEDING ERROR:', error);
    process.exit(1);
  }
}

seedProductionDatabase();
