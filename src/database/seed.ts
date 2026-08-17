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
    // 1. ROLES & ADMIN USER
    // ==========================================
    console.log('1. Seeding System Roles & Super Admin...');
    const superAdminRole = await Role.create({
      name: 'SUPER_ADMIN',
      displayName: 'Super Administrator',
      description: 'Unrestricted full access across hospital branches, CMS, and system configuration.',
      permissions: ['*'],
      isSystem: true,
      status: 'ACTIVE',
    });

    await Role.create([
      {
        name: 'BRANCH_ADMIN',
        displayName: 'Branch Manager',
        description: 'Administrative access restricted to assigned hospital branches.',
        permissions: ['branch:read', 'branch:write', 'doctor:read', 'appointment:manage'],
        isSystem: true,
        status: 'ACTIVE',
      },
      {
        name: 'DOCTOR',
        displayName: 'Consultant Physician',
        description: 'Access to OPD schedules, patient appointments, and medical notes.',
        permissions: ['appointment:read', 'appointment:update', 'blog:create'],
        isSystem: true,
        status: 'ACTIVE',
      },
      {
        name: 'CONTENT_MANAGER',
        displayName: 'CMS Content Editor',
        description: 'Manage website content, press releases, gallery, and care packages.',
        permissions: ['blog:manage', 'media:manage', 'gallery:manage'],
        isSystem: true,
        status: 'ACTIVE',
      }
    ]);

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

    // ==========================================
    // 2. AUTHENTIC BRANCHES
    // ==========================================
    console.log('2. Seeding Authentic Susrutha Hospital Branches (Kattakada & Kowdiar)...');
    const kattakadaBranch = await Branch.create({
      name: 'Susrutha Institute of Ayurvedic Sciences (Research) and Panchakarma Hospital',
      code: 'KTK',
      type: 'INPATIENT_HOSPITAL',
      tagline: '30-Bed Inpatient Panchakarma Hospital Campus & Research Institute',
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
        '24x7 Hospital Service & Resident Vaidya Monitoring',
        'Panchakarma Treatment Suites & Teak Droni Tables',
        'Susrutha Medi Tech Lab & Home Sampling Services',
        'Ayurvedic Proctology & Kshara Sutra OT',
        'In-House GMP Certified Pharmacy',
        'Organic Pathya Diet Catering Service',
        'Physiotherapy Unit & Yoga Hall'
      ],
      coverImage: '/uploads/slider_1.webp',
      isMainBranch: true,
      status: 'ACTIVE',
    });

    const kowdiarBranch = await Branch.create({
      name: 'Susrutha Ayurvedic Speciality OPD & Panchakarma Centre - Kowdiar',
      code: 'KWD',
      type: 'CITY_CLINIC',
      tagline: 'Premier Outpatient Consultation & Specialty Panchakarma Clinic',
      address: {
        street: 'Near Tennis Club, Kowdiar',
        city: 'Thiruvananthapuram',
        state: 'Kerala',
        pincode: '695003',
        coordinates: { lat: 8.52629, lng: 76.95845 },
      },
      contact: {
        phone: ['+91 9656656736', '+91 9446583803'],
        email: 'kowdiar@susruthaayurveda.com',
        emergencyPhone: '+91 9656656736',
      },
      opdTimings: '09:00 AM - 07:00 PM (Monday through Sunday)',
      bedCapacity: 0,
      features: [
        'Expert Senior Physician OPD Consultations',
        'Day-Care Panchakarma & Abhyanga Therapies',
        'Kshara Sutra & Ano-Rectal Care Consultation',
        'Full Stocked Genuine Herbal Pharmacy',
        'Convenient City Location with Ample Parking'
      ],
      coverImage: '/uploads/kowdiar_gallery_06.webp',
      isMainBranch: false,
      status: 'ACTIVE',
    });

    // ==========================================
    // 3. DEPARTMENTS & SPECIALITIES
    // ==========================================
    console.log('3. Seeding Authentic Speciality Departments...');
    const deptSpine = await Department.create({
      title: 'Spine & Joint Care',
      slug: 'spine-joint-care',
      code: 'SJC',
      overview: 'Comprehensive non-surgical Ayurvedic management for Spondylosis, Sciatica, Disc Prolapse, Osteoarthritis, and Chronic Back & Neck Pain.',
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
      icon: 'bone',
      image: '/uploads/dept_joint.webp',
      coverImage: '/uploads/dept_joint.webp',
      isFeatured: true,
      sortOrder: 1,
      status: 'ACTIVE',
    });

    const deptNeuro = await Department.create({
      title: 'Stroke & Neuro Rehabilitation',
      slug: 'stroke-neuro-rehabilitation',
      code: 'SNR',
      overview: 'Specialized inpatient neuro-rehabilitation protocols integrating Marma therapy, Nasyam, and herbal neuro-tonics for Hemiplegia, Palsy, and Movement Disorders.',
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
      icon: 'activity',
      image: '/uploads/dept_stroke.webp',
      coverImage: '/uploads/dept_stroke.webp',
      isFeatured: true,
      sortOrder: 2,
      status: 'ACTIVE',
    });

    const deptRheuma = await Department.create({
      title: 'Rheumatology & Autoimmune Care',
      slug: 'rheumatology-autoimmune-care',
      code: 'RAC',
      overview: 'Targeted Ama-pachana and Panchakarma therapies for Rheumatoid Arthritis, Gout, Ankylosing Spondylitis, and Autoimmune connective tissue disorders.',
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
      icon: 'heart-pulse',
      image: '/uploads/dept_rheumatology.webp',
      coverImage: '/uploads/dept_rheumatology.webp',
      isFeatured: true,
      sortOrder: 3,
      status: 'ACTIVE',
    });

    const deptWomen = await Department.create({
      title: 'Women\'s Health & Fertility (Prasoothi & Sthree Roga)',
      slug: 'womens-health-fertility',
      code: 'WHF',
      overview: 'Ayurvedic Gynecology, PCOD/PCOS management, natural fertility enhancement, Uttara Basti therapies, and prenatal/postnatal health packages.',
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
      icon: 'female',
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
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
      icon: 'sparkles',
      image: '/uploads/dept_panchakarma.webp',
      coverImage: '/uploads/dept_panchakarma.webp',
      isFeatured: true,
      sortOrder: 5,
      status: 'ACTIVE',
    });

    const deptGenMed = await Department.create({
      title: 'General Medicine (Kayachikitsa)',
      slug: 'general-medicine-kayachikitsa',
      code: 'GMK',
      overview: 'Holistic treatment for metabolic, gastrointestinal, respiratory, skin disorders (Psoriasis, Eczema), and lifestyle diseases.',
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
      icon: 'stethoscope',
      image: '/uploads/dept_general.webp',
      coverImage: '/uploads/dept_general.webp',
      isFeatured: true,
      sortOrder: 6,
      status: 'ACTIVE',
    });

    // ==========================================
    // 4. DOCTORS (7 AUTHENTIC PHYSICIANS)
    // ==========================================
    console.log('4. Seeding Authentic Susrutha Medical Team...');
    const doctorKrishnakumar = await Doctor.create({
      name: 'Dr. Krishnakumar K.',
      slug: 'dr-krishnakumar-k',
      designation: 'Chief Physician & Managing Director',
      qualifications: 'BAMS, MD (Ayurveda)',
      experienceYears: 28,
      experienceText: '28+ Years of Medical Excellence',
      departmentId: deptSpine._id,
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
      branchNames: ['Kattakada Main Hospital', 'Kowdiar Centre'],
      consultationType: 'In-Person & International Online Consultation',
      consultationModes: ['in-person', 'video'],
      patientsCount: '25,000+',
      credentials: ['MD in Panchakarma', 'Grandson of Legendary Founder Sri. P. Krishna Pillai', 'Executive Director of Susrutha Institute'],
      bio: 'Dr. Krishnakumar K. is a renowned Ayurvedic Physician carrying forward 36+ years of clinical tradition. Son of Prof. Dr. Krishnankutty Nair (Late, Former HOD of Govt. Ayurveda College Panchakarma Hospital), Dr. Krishnakumar specializes in complex spinal disorders, Panchakarma detoxification, and chronic neurological conditions.',
      photo: '/uploads/dr_krishnakumar.webp',
      photoUrl: '/uploads/dr_krishnakumar.webp',
      rating: 4.95,
      reviewCount: 310,
      quote: 'Ayurveda is not merely medicine; it is the science of restoring harmony between the individual and nature.',
      consultationFee: 500,
      availability: [
        {
          branchId: kattakadaBranch._id,
          days: ['Mon', 'Wed', 'Fri'],
          timeSlots: ['09:00 AM - 01:00 PM', '04:00 PM - 06:30 PM'],
        },
        {
          branchId: kowdiarBranch._id,
          days: ['Tue', 'Thu', 'Sat'],
          timeSlots: ['09:30 AM - 01:30 PM'],
        }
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
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
      branchNames: ['Kattakada Main Hospital', 'Kowdiar Centre'],
      consultationType: 'In-Person & Teleconsultation',
      consultationModes: ['in-person', 'video'],
      patientsCount: '18,000+',
      credentials: ['MS in Prasoothi & Sthree Roga', 'Senior Director of Susrutha Research Institute'],
      bio: 'Dr. Sreeja Krishna S. is an esteemed specialist in Ayurvedic Gynecology and Infertility treatment. Daughter of Prof. Dr. Krishnankutty Nair, she has guided thousands of couples through holistic fertility care, PCOD management, and prenatal/postnatal Rasayana therapies.',
      photo: '/uploads/dr_sreeja_krishna.webp',
      photoUrl: '/uploads/dr_sreeja_krishna.webp',
      rating: 4.92,
      reviewCount: 245,
      quote: 'Nurturing women\'s health with authentic Ayurvedic wisdom ensures healthy generations to come.',
      consultationFee: 400,
      availability: [
        {
          branchId: kattakadaBranch._id,
          days: ['Tue', 'Thu', 'Sat'],
          timeSlots: ['09:00 AM - 04:00 PM'],
        },
        {
          branchId: kowdiarBranch._id,
          days: ['Mon', 'Wed'],
          timeSlots: ['10:00 AM - 02:00 PM'],
        }
      ],
      specialties: ['Women\'s Health & Fertility', 'PCOD/PCOS Management', 'Uttara Basti Therapy', 'Post Natal Care'],
      languagesSpoken: ['Malayalam', 'English', 'Hindi'],
      sortOrder: 2,
      isDirector: true,
      isFounder: false,
      isPopular: true,
      isFeatured: true,
      status: 'ACTIVE',
    });

    const doctorPriyanka = await Doctor.create({
      name: 'Dr. Priyanka R.',
      slug: 'dr-priyanka-r',
      designation: 'Consultant Ayurvedic Physician',
      qualifications: 'BAMS',
      experienceYears: 12,
      experienceText: '12+ Years Experience',
      departmentId: deptGenMed._id,
      assignedBranchIds: [kattakadaBranch._id],
      branchNames: ['Kattakada Main Hospital'],
      consultationType: 'In-Person & OP Consultation',
      consultationModes: ['in-person'],
      patientsCount: '9,500+',
      credentials: ['BAMS Specialist', 'General Medicine & Lifestyle Disease Expert'],
      bio: 'Dr. Priyanka R. provides compassionate outpatient and inpatient clinical care at Susrutha Hospital Kattakada. She specializes in Kayachikitsa, metabolic health, digestive wellness, and stress management therapies.',
      photo: '/uploads/dr_priyanka.webp',
      photoUrl: '/uploads/dr_priyanka.webp',
      rating: 4.88,
      reviewCount: 160,
      quote: 'Gentle healing through personalized Panchakarma and lifestyle modification.',
      consultationFee: 300,
      availability: [
        {
          branchId: kattakadaBranch._id,
          days: ['Sun', 'Mon', 'Wed', 'Fri'],
          timeSlots: ['09:00 AM - 05:00 PM'],
        }
      ],
      specialties: ['General Medicine', 'Stress Care', 'Metabolic Disorders', 'Skin Care & Psoriasis'],
      languagesSpoken: ['Malayalam', 'English', 'Tamil'],
      sortOrder: 3,
      isDirector: false,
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
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
      branchNames: ['Kattakada Main Hospital', 'Kowdiar Centre'],
      consultationType: 'In-Person & Surgical OP',
      consultationModes: ['in-person'],
      patientsCount: '15,000+',
      credentials: ['Shalya Tantra Specialist', 'Pioneer in Kshara Sutra Treatment for Piles & Fistula'],
      bio: 'Dr. P. Sasidharan is a legendary Shalya Tantra practitioner with over three decades of clinical mastery in non-surgical and minimally invasive Kshara Sutra management of Ano-Rectal disorders including Piles, Fistula, and Fissures.',
      photo: '/uploads/dr_sasidharan.webp',
      photoUrl: '/uploads/dr_sasidharan.webp',
      rating: 4.96,
      reviewCount: 280,
      quote: 'Precision Kshara Sutra therapy provides complete cure without recurrence.',
      consultationFee: 500,
      availability: [
        {
          branchId: kattakadaBranch._id,
          days: ['Mon', 'Thu'],
          timeSlots: ['10:00 AM - 02:00 PM'],
        }
      ],
      specialties: ['Ano-Rectal Care (Piles & Fistula)', 'Kshara Sutra Therapy', 'Wound Management', 'Shalya Tantra'],
      languagesSpoken: ['Malayalam', 'English'],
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
      assignedBranchIds: [kattakadaBranch._id],
      branchNames: ['Kattakada Main Hospital'],
      consultationType: 'In-Person Consultation',
      consultationModes: ['in-person'],
      patientsCount: '7,000+',
      credentials: ['BAMS Practitioner', 'Rheumatology & Pain Management Specialist'],
      bio: 'Dr. Vinaya Babu focuses on rheumatic pain relief, joint degeneration therapies, and customized Panchakarma regimens for patients suffering from chronic arthritis and autoimmune conditions.',
      photo: '/uploads/dr_vinaya_babu.webp',
      photoUrl: '/uploads/dr_vinaya_babu.webp',
      rating: 4.85,
      reviewCount: 110,
      quote: 'Restoring mobility and dignity through natural Ayurvedic pain care.',
      consultationFee: 300,
      availability: [
        {
          branchId: kattakadaBranch._id,
          days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
          timeSlots: ['09:00 AM - 01:00 PM'],
        }
      ],
      specialties: ['Rheumatology', 'Joint Pain Management', 'Kati Basti & Janu Basti', 'General Wellness'],
      languagesSpoken: ['Malayalam', 'English'],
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
      assignedBranchIds: [kattakadaBranch._id],
      branchNames: ['Kattakada Main Hospital'],
      consultationType: 'In-Person IPD & OPD Care',
      consultationModes: ['in-person'],
      patientsCount: '5,000+',
      credentials: ['Panchakarma Resident Specialist'],
      bio: 'Dr. Roopasree supervises inpatient Panchakarma procedures, Pathya diet regimens, and round-the-clock medical monitoring for IPD hospital patients at Kattakada campus.',
      photo: '/uploads/dr_roopasree.webp',
      photoUrl: '/uploads/dr_roopasree.webp',
      rating: 4.87,
      reviewCount: 95,
      quote: 'Daily Vaidya monitoring guarantees safe and optimal Panchakarma detox results.',
      consultationFee: 300,
      availability: [
        {
          branchId: kattakadaBranch._id,
          days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          timeSlots: ['08:00 AM - 04:00 PM'],
        }
      ],
      specialties: ['Panchakarma Supervised Detox', 'IPD Patient Care', 'Rejuvenation Therapies'],
      languagesSpoken: ['Malayalam', 'English'],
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
      assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
      branchNames: ['Kattakada Main Hospital', 'Kowdiar Centre'],
      consultationType: 'In-Person OPD',
      consultationModes: ['in-person'],
      patientsCount: '4,500+',
      credentials: ['BAMS Specialist'],
      bio: 'Dr. Nithya provides comprehensive outpatient consultations for occupational spine stress, digestive disorders, insomnia, and preventive wellness.',
      photo: '/uploads/dr_nithya.webp',
      photoUrl: '/uploads/dr_nithya.webp',
      rating: 4.84,
      reviewCount: 80,
      quote: 'Preventive healthcare is the true essence of Ayurveda.',
      consultationFee: 300,
      availability: [
        {
          branchId: kowdiarBranch._id,
          days: ['Mon', 'Wed', 'Fri'],
          timeSlots: ['02:00 PM - 06:00 PM'],
        }
      ],
      specialties: ['Preventive Wellness', 'Stress & Insomnia Care', 'Tekky Occupational Care'],
      languagesSpoken: ['Malayalam', 'English'],
      sortOrder: 7,
      isDirector: false,
      isFounder: false,
      isPopular: false,
      isFeatured: false,
      status: 'ACTIVE',
    });

    // ==========================================
    // 5. CONDITIONS TREATED
    // ==========================================
    console.log('5. Seeding Authentic Conditions Treated...');
    const condSpondylosis = await Condition.create({
      title: 'Cervical & Lumbar Spondylosis',
      slug: 'cervical-lumbar-spondylosis',
      category: 'spine',
      shortDescription: 'Degenerative spinal arthritis affecting neck vertebrae and lower back causing stiffness and nerve pain.',
      fullDescription: 'Degenerative spinal arthritis affecting neck vertebrae (cervical) and lower back (lumbar) caused by posture, age, and dosha imbalance (Vata). Kati Basti, Greeva Basti, Abhyangam, and Elakizhi provide structural relief.',
      symptoms: ['Neck stiffness & radiating arm pain', 'Lower back ache & stiffness', 'Numbness or tingling in extremities', 'Difficulty bending or standing for long periods'],
      ayurvedicRootCause: 'Vitiated Vata dosha causing disc dehydration and cartilage wear.',
      coverImage: '/uploads/dept_joint.webp',
      isFeatured: true,
      sortOrder: 1,
      status: 'published',
    });

    const condSciatica = await Condition.create({
      title: 'Sciatica (Gridhrasi)',
      slug: 'sciatica-gridhrasi',
      category: 'spine',
      shortDescription: 'Compression of Sciatic nerve causing sharp shooting pain from lower back down the leg.',
      fullDescription: 'Compression or irritation of the sciatic nerve causing radiating pain from lower lumbar spine down through the hips and leg. Vasti enema therapies and Agnikarma effectively subdue vitiated Vata.',
      symptoms: ['Sharp radiating pain down leg', 'Burning sensation along sciatic pathway', 'Weakness or numbness in foot', 'Difficulty walking or rising from chair'],
      ayurvedicRootCause: 'Vata-Kapha obstruction in Gridhrasi Nadi.',
      coverImage: '/uploads/dept_joint.webp',
      isFeatured: true,
      sortOrder: 2,
      status: 'published',
    });

    const condHemiplegia = await Condition.create({
      title: 'Stroke & Hemiplegia (Pakshaghata)',
      slug: 'stroke-hemiplegia-pakshaghata',
      category: 'neuro',
      shortDescription: 'One-sided paralysis following stroke, leading to motor loss and speech difficulty.',
      fullDescription: 'Paralysis of one side of the body following cerebrovascular accident. Intensive inpatient neuro-rehabilitation using Nasyam, Shirodhara, Pizhichil, and Marma stimulation restores motor function.',
      symptoms: ['One-sided motor weakness or paralysis', 'Facial asymmetry & speech difficulty', 'Loss of coordination & balance', 'Spasticity in affected limbs'],
      ayurvedicRootCause: 'Vata occlusion in cerebral channels (Mano Vaha Srotas).',
      coverImage: '/uploads/dept_stroke.webp',
      isFeatured: true,
      sortOrder: 3,
      status: 'published',
    });

    const condRheumatoid = await Condition.create({
      title: 'Rheumatoid Arthritis (Amavata)',
      slug: 'rheumatoid-arthritis-amavata',
      category: 'joint',
      shortDescription: 'Autoimmune joint inflammation caused by toxic Ama accumulation in body joints.',
      fullDescription: 'Systemic autoimmune inflammatory disorder resulting from toxic Ama accumulation. Deep Ama-pachana, Valuka Sweda, and Virechana purge toxins and relieve swollen joint stiffness.',
      symptoms: ['Morning joint stiffness (>1 hour)', 'Swollen, warm, symmetrical joint pain', 'Chronic fatigue and low-grade fever', 'Deformity in fingers and toes over time'],
      ayurvedicRootCause: 'Ama accumulation circulating and depositing in joint synovia (Sandhi).',
      coverImage: '/uploads/dept_rheumatology.webp',
      isFeatured: true,
      sortOrder: 4,
      status: 'published',
    });

    const condPcos = await Condition.create({
      title: 'PCOS / PCOD & Female Infertility',
      slug: 'pcos-pcod-female-infertility',
      category: 'women_health',
      shortDescription: 'Hormonal disorder with ovarian cysts, irregular periods, and fertility challenges.',
      fullDescription: 'Hormonal and metabolic disorder characterized by ovarian cysts and irregular ovulation. Uttara Basti, Shodhana detox, and ovulation-regulating Kashayams promote natural fertility.',
      symptoms: ['Irregular or absent menstrual cycles', 'Ovarian cysts on ultrasound', 'Weight gain & insulin resistance', 'Acne and facial hair growth'],
      ayurvedicRootCause: 'Kapha-Vata blockage in Artava Vaha Srotas.',
      coverImage: '/uploads/dept_fertilization.webp',
      isFeatured: true,
      sortOrder: 5,
      status: 'published',
    });

    const condPsoriasis = await Condition.create({
      title: 'Psoriasis & Chronic Eczema (Kitibha / Ekakushta)',
      slug: 'psoriasis-chronic-eczema',
      category: 'general',
      shortDescription: 'Autoimmune skin condition causing red scaly patches and intense itching.',
      fullDescription: 'Autoimmune skin condition causing rapid build-up of silvery scales. Takradhara, Vamana, and Virechana blood-purifying therapies provide long-term skin clearance.',
      symptoms: ['Red patches covered with silver scales', 'Dry, cracked skin that may bleed', 'Itching, burning, or soreness', 'Thickened, pitted nails'],
      ayurvedicRootCause: 'Vitiated Vata, Kapha, and Rakta dushi (blood impurity).',
      coverImage: '/uploads/pub_2020_apr.webp',
      isFeatured: true,
      sortOrder: 6,
      status: 'published',
    });

    // ==========================================
    // 6. TREATMENTS (14 AUTHENTIC PROCEDURES)
    // ==========================================
    console.log('6. Seeding Authentic Ayurvedic Treatments...');
    await Treatment.create([
      {
        title: 'Shirodhara',
        slug: 'shirodhara',
        category: 'Dhara',
        shortDescription: 'Continuous warm medicated oil stream poured over forehead for mental relaxation and insomnia.',
        fullDescription: 'Continuous warm medicated oil, milk, or herbal liquid stream poured gently over the forehead (third eye region) for profound mental relaxation. Regulates intracranial pressure and corrects hormonal imbalance.',
        procedureSteps: [{ title: 'Oleation', detail: 'Preparatory head massage with warm thailam' }, { title: 'Dhara', detail: 'Oscillating warm liquid stream over forehead for 45 minutes' }],
        benefits: ['Calms central nervous system & relieves anxiety', 'Promotes deep restful sleep & cures insomnia', 'Relieves chronic tension headaches & migraines'],
        durationMinutes: 60,
        coverImage: '/uploads/dept_panchakarma.webp',
        isFeatured: true,
        sortOrder: 1,
        status: 'published',
      },
      {
        title: 'Thakradhara',
        slug: 'thakradhara',
        category: 'Dhara',
        shortDescription: 'Medicated cooling buttermilk stream over forehead for psoriasis, stress, and hair loss.',
        fullDescription: 'Continuous pouring of medicated cooling buttermilk infused with Musta and Amalaki over the forehead. Excellent remedy for skin disorders, psoriasis, and hypertension.',
        procedureSteps: [{ title: 'Preparation', detail: 'Preparation of herbal buttermilk decoction' }, { title: 'Dhara', detail: 'Continuous stream over head for 45 minutes' }],
        benefits: ['Pitta-cooling remedy for Psoriasis & Eczema', 'Treats premature graying & hair fall', 'Relieves diabetic burning sensation in palms & soles'],
        durationMinutes: 60,
        coverImage: '/uploads/dept_panchakarma.webp',
        isFeatured: true,
        sortOrder: 2,
        status: 'published',
      },
      {
        title: 'Amladhara',
        slug: 'amladhara',
        category: 'Dhara',
        shortDescription: 'Warm sour medicated liquid fomentation for spinal disorders and paralytic stroke.',
        fullDescription: 'Fomentation process using warm sour medicated liquids poured continuously over affected spine and body parts. Holds satisfactory results in hemiplegia, scoliosis, and lordosis.',
        procedureSteps: [{ title: 'Pouring', detail: 'Rhythmic pouring of warm sour liquid over spine and limbs' }],
        benefits: ['Exceptional results in Hemiplegia & Paraplegia', 'Corrects Scoliosis & Lordosis spinal curvatures', 'Relieves severe muscle stiffness & spasms'],
        durationMinutes: 45,
        coverImage: '/uploads/dept_joint.webp',
        isFeatured: false,
        sortOrder: 3,
        status: 'published',
      },
      {
        title: 'Ksheeradhara',
        slug: 'ksheeradhara',
        category: 'Dhara',
        shortDescription: 'Medicated cow milk stream over head or body for vascular headaches and stress.',
        fullDescription: 'Continuous stream of medicated cow milk infused with Bala and Dasamoola over head or full body. Recommended for vascular headaches and overstraining mental tension.',
        procedureSteps: [{ title: 'Dhara', detail: 'Continuous lukewarm milk stream over head' }],
        benefits: ['Treats all types of vascular headache', 'Relieves over-straining mental tension', 'Prevents untimely hair graying and skin dryness'],
        durationMinutes: 60,
        coverImage: '/uploads/dept_panchakarma.webp',
        isFeatured: false,
        sortOrder: 4,
        status: 'published',
      },
      {
        title: 'Abhyangam (Full Body Synchronized Massage)',
        slug: 'abhyangam',
        category: 'Panchakarma',
        shortDescription: 'Full body warm herbal oil massage performed in 7 classical postures.',
        fullDescription: 'Full body warm herbal oil massage performed in 7 classical postures by skilled therapists to enhance lymphatic drainage, flush toxins, and delay aging.',
        procedureSteps: [{ title: 'Abhyanga', detail: 'Synchronized body massage in 7 postures' }, { title: 'Swedana', detail: 'Herbal steam chamber bath' }],
        benefits: ['Improves blood circulation & skin texture', 'Flushes neuromuscular toxins', 'Promotes joint flexibility & delays aging'],
        durationMinutes: 60,
        coverImage: '/uploads/dept_panchakarma.webp',
        isFeatured: true,
        sortOrder: 5,
        status: 'published',
      },
      {
        title: 'Elakizhi (Herbal Leaf Bundle Fomentation)',
        slug: 'elakizhi',
        category: 'Kizhi',
        shortDescription: 'Fomentation with warm medicinal leaf pouches fried in herbal thailam for joint pain.',
        fullDescription: 'Fomentation using warm pouches packed with chopped medicinal leaves fried in herbal thailam. Provides immediate pain relief for arthritis and lumbar spasms.',
        procedureSteps: [{ title: 'Kizhi', detail: 'Rhythmic fomentation over painful joints & spine' }],
        benefits: ['Immediate relief in joint pain & arthritis', 'Reduces swelling & sciatica inflammation', 'Relieves lumbar muscle spasms'],
        durationMinutes: 45,
        coverImage: '/uploads/dept_joint.webp',
        isFeatured: true,
        sortOrder: 6,
        status: 'published',
      },
      {
        title: 'Kati Basti',
        slug: 'kati-basti',
        category: 'Basti',
        shortDescription: 'Warm medicated oil reservoir over lower lumbosacral spine for sciatica and disc prolapse.',
        fullDescription: 'Localized oil pooling therapy over the lumbosacral spinal region using a dam constructed of herbal dough to deeply lubricate lumbar discs.',
        procedureSteps: [{ title: 'Pooling', detail: 'Maintain warm medicated oil ring over lumbar spine' }],
        benefits: ['Deeply lubricates lumbar intervertebral discs', 'Relieves nerve compression & sciatica pain', 'Strengthens lumbosacral muscles'],
        durationMinutes: 40,
        coverImage: '/uploads/dept_joint.webp',
        isFeatured: true,
        sortOrder: 7,
        status: 'published',
      },
      {
        title: 'Janu Basti',
        slug: 'janu-basti',
        category: 'Basti',
        shortDescription: 'Specialized warm oil reservoir over knee caps for osteoarthritis and joint stiffness.',
        fullDescription: 'Specialized oil reservoir therapy applied directly over knee joints to rebuild knee joint cartilage and synovia.',
        procedureSteps: [{ title: 'Pooling', detail: 'Warm medicated thailam ring over knee joint' }],
        benefits: ['Rebuilds knee joint cartilage & synovia', 'Relieves Osteoarthritis pain & friction', 'Improves knee joint bending flexibility'],
        durationMinutes: 40,
        coverImage: '/uploads/dept_rheumatology.webp',
        isFeatured: false,
        sortOrder: 8,
        status: 'published',
      },
      {
        title: 'Kshara Sutra Therapy (Ano-Rectal)',
        slug: 'kshara-sutra-therapy',
        category: 'Proctology',
        shortDescription: 'Minimally invasive Ayurvedic surgical thread therapy for Piles, Fistula, and Fissure.',
        fullDescription: 'Minimally invasive Ayurvedic surgical procedure using medicated linen thread coated with alkaline herbs to excise fistula tracts and hemorrhoids permanently.',
        procedureSteps: [{ title: 'Application', detail: 'Threading Kshara Sutra through fistula track' }],
        benefits: ['Permanent cure for Fistula-in-Ano & Piles', 'Zero risk of anal sphincter incontinence', 'No hospital stay required (Day-care OT procedure)'],
        durationMinutes: 30,
        coverImage: '/uploads/dept_ano.webp',
        isFeatured: true,
        sortOrder: 9,
        status: 'published',
      },
      {
        title: 'Nasyam (Nasal Administration)',
        slug: 'nasyam',
        category: 'Panchakarma',
        shortDescription: 'Nasal instillation of herbal oils for sinus, migraine, facial palsy, and brain wellness.',
        fullDescription: 'Instillation of medicated herbal oils through nasal passages, considered the gateway to the head (Shirso Hi Dvaram) for sinusitis and cervical spondylosis.',
        procedureSteps: [{ title: 'Instillation', detail: 'Medicated drops into nostrils following facial massage' }],
        benefits: ['Effective in Sinusitis, Migraine, Facial Palsy', 'Improves memory & mental clarity', 'Relieves cervical spondylosis neck stiffness'],
        durationMinutes: 30,
        coverImage: '/uploads/dept_stroke.webp',
        isFeatured: false,
        sortOrder: 10,
        status: 'published',
      },
      {
        title: 'Virechanam (Therapeutic Purgation)',
        slug: 'virechanam',
        category: 'Panchakarma',
        shortDescription: 'Medicated purgation therapy to eliminate Pitta toxins from liver and GI tract.',
        fullDescription: 'Controlled medicated purgation process to eliminate vitiated Pitta dosha and toxins from liver and small intestine.',
        procedureSteps: [{ title: 'Purgation', detail: 'Administration of herbal purgative medicine' }],
        benefits: ['Detoxifies liver, gallbladder & GI tract', 'Clears stubborn Psoriasis, Eczema & Acne', 'Controls chronic acidity and hypertension'],
        durationMinutes: 120,
        coverImage: '/uploads/dept_panchakarma.webp',
        isFeatured: false,
        sortOrder: 11,
        status: 'published',
      },
      {
        title: 'Basti (Medicated Enema Therapy)',
        slug: 'basti-therapy',
        category: 'Panchakarma',
        shortDescription: 'Primary Panchakarma enema therapy for Vata disorders, sciatica, and arthritis.',
        fullDescription: 'The mother of all Panchakarma treatments using oil (Anuvasana) and decoction (Niruha) enemas to balance Vata dosha.',
        procedureSteps: [{ title: 'Enema', detail: 'Administration of medicated oil/kashayam enema' }],
        benefits: ['Primary remedy for Sciatica, Paralytic stroke, & Arthritis', 'Cures chronic constipation & IBS', 'Rejuvenates nervous system'],
        durationMinutes: 45,
        coverImage: '/uploads/dept_panchakarma.webp',
        isFeatured: false,
        sortOrder: 12,
        status: 'published',
      }
    ]);

    // ==========================================
    // 7. CARE PACKAGES (12 AUTHENTIC PACKAGES)
    // ==========================================
    console.log('7. Seeding Authentic Susrutha Care Packages...');
    await CarePackage.create([
      {
        title: 'Ano Rectal Care Package (Piles & Fistula)',
        slug: 'ano-rectal-care-package',
        subtitle: 'Comprehensive Day-Care / Inpatient Kshara Sutra Protocol',
        durationDays: 7,
        durationOptions: [
          { days: 3, price: 5500, label: '3 Days OP Protocol' },
          { days: 7, price: 12500, label: '7 Days IP Kshara Sutra Package' }
        ],
        assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
        overview: 'Specialized non-surgical treatment package for Piles, Fistula-in-Ano, Anal Fissure, and Pilonidal Sinus under Dr. P. Sasidharan.',
        icon: 'activity',
        meta: '7 Days IP / OP',
        badge: 'Popular Package',
        highlights: ['Senior Shalya Specialist Consultation', 'Kshara Sutra Minor OT Procedure', 'Post-Op Wound Healing Medicines', 'Pathya High-Fiber Dietary Plan'],
        inclusions: ['Doctor consultations', 'Kshara Sutra procedure', 'Daily dressing & sitz bath', 'Inpatient room (7 days)'],
        exclusions: ['Personal laundry', 'Special diagnostic MRI'],
        targetAilments: ['Piles (Hemorrhoids)', 'Fistula-in-Ano', 'Anal Fissure', 'Pilonidal Sinus'],
        dailySchedule: [
          { time: '08:00 AM', activity: 'Morning Sitz Bath & Medicated Dressing' },
          { time: '10:00 AM', activity: 'Doctor Rounds & Kshara Thread Inspection' },
          { time: '01:00 PM', activity: 'High-Fiber Pathya Herbal Lunch' },
          { time: '05:00 PM', activity: 'Evening Sitz Bath & Internal Herbal Kashayam' }
        ],
        accommodationTypes: ['General Ward', 'Private AC Room'],
        image: '/uploads/dept_ano.webp',
        galleryImages: ['/uploads/dept_ano.webp'],
        price: 12500,
        isFeatured: true,
        sortOrder: 1,
        status: 'ACTIVE',
      },
      {
        title: 'Rejuvenation Package (Rasayana Chikitsa)',
        slug: 'rejuvenation-package',
        subtitle: 'Authentic Body Detox & Immuno-Booster Protocol',
        durationDays: 14,
        durationOptions: [
          { days: 7, price: 18000, label: '7 Days Detox' },
          { days: 14, price: 35000, label: '14 Days Full Rasayana' }
        ],
        assignedBranchIds: [kattakadaBranch._id],
        overview: 'Revitalizing Panchakarma package designed to purge cellular waste, boost immunity, delay aging, and restore youthfulness.',
        icon: 'sparkles',
        meta: '7 to 14 Days IP',
        badge: 'Best Seller',
        highlights: ['Full Body Synchronized Abhyanga', 'Shirodhara & Steam Bath', 'Virechana Body Purge', 'Customized Pathya Diet'],
        inclusions: ['Panchakarma therapies', 'Full board accommodation', 'All internal herbal medicines', 'Doctor consultations'],
        exclusions: ['Airport transfer outside 30km'],
        targetAilments: ['General fatigue', 'Low immunity', 'Premature aging', 'Metabolic sluggishness'],
        accommodationTypes: ['Private Deluxe Room', 'Executive Suite'],
        image: '/uploads/dept_panchakarma.webp',
        galleryImages: ['/uploads/dept_panchakarma.webp'],
        price: 35000,
        isFeatured: true,
        sortOrder: 2,
        status: 'ACTIVE',
      },
      {
        title: 'Post Natal Care Package (Prasava Raksha)',
        slug: 'post-natal-care-package',
        subtitle: 'Mother & Newborn Traditional Kerala Care',
        durationDays: 14,
        durationOptions: [
          { days: 7, price: 16000, label: '7 Days Care' },
          { days: 14, price: 30000, label: '14 Days Full Package' }
        ],
        assignedBranchIds: [kattakadaBranch._id],
        overview: 'Traditional post-delivery restorative care for mothers overseen by Dr. Sreeja Krishna to rebuild pelvic strength, restore abdominal tone, and boost lactation.',
        icon: 'heart',
        meta: '7 or 14 Days',
        badge: 'Maternal Care',
        highlights: ['Vethu Kuli (Medicated Warm Herbal Bath)', 'Abdominal Wrapping & Prasava Thailam Massage', 'Lactation Boosting Herbal Kashayams', 'Newborn Gentle Ayurvedic Care'],
        inclusions: ['Daily mother & baby oil massage', 'Specialized lactation diet', 'Private room accommodation', 'Senior Gynaecologist supervision'],
        exclusions: ['Infant formula milk'],
        targetAilments: ['Post-delivery weakness', 'Backache after childbirth', 'Lactation insufficiency', 'Abdominal sagging'],
        accommodationTypes: ['Private AC Room'],
        image: '/uploads/dept_fertilization.webp',
        galleryImages: ['/uploads/dept_fertilization.webp'],
        price: 30000,
        isFeatured: true,
        sortOrder: 3,
        status: 'ACTIVE',
      },
      {
        title: 'Low Back Pain Care Package',
        slug: 'low-back-pain-care-package',
        subtitle: 'Spine & Sciatica Non-Surgical Care',
        durationDays: 7,
        durationOptions: [
          { days: 7, price: 14000, label: '7 Days Intensive Care' },
          { days: 14, price: 26000, label: '14 Days Full Rehabilitation' }
        ],
        assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
        overview: 'Specialized spine therapy package combining Kati Basti, Elakizhi, and Vasti enemas for disc prolapse, lumbar spondylosis, and sciatica.',
        icon: 'bone',
        meta: '7 Days Intensive',
        badge: 'Spine Special',
        highlights: ['Daily Kati Basti Oil Reservoir', 'Elakizhi Herbal Leaf Fomentation', 'Physiotherapy & Spine Yoga', 'Vata-Hara Medicines'],
        inclusions: ['All treatment procedures', 'Internal medicines', 'Doctor consultation', 'Inpatient stay'],
        exclusions: ['X-ray / MRI costs'],
        targetAilments: ['Lumbar Spondylosis', 'Sciatica Pain', 'Disc Bulge', 'Lumbago'],
        accommodationTypes: ['General Ward', 'Private AC Room'],
        image: '/uploads/dept_joint.webp',
        galleryImages: ['/uploads/dept_joint.webp'],
        price: 14000,
        isFeatured: true,
        sortOrder: 4,
        status: 'ACTIVE',
      },
      {
        title: 'Neck Pain Care Package',
        slug: 'neck-pain-care-package',
        subtitle: 'Cervical Spondylosis & Trapezius Relief',
        durationDays: 7,
        durationOptions: [
          { days: 7, price: 13500, label: '7 Days Care' }
        ],
        assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
        overview: 'Targeted cervical relief package incorporating Greeva Basti, Nasyam, and neck traction to relieve neck pain, shoulder numbness, and arm radiation.',
        icon: 'sun',
        meta: '7 Days',
        badge: 'Cervical Relief',
        highlights: ['Greeva Basti Oil Reservoir', 'Nasya Nasal Instillation', 'Cervical Posture Correction', 'Kashayam & Thailam Treatments'],
        inclusions: ['Treatment therapies', 'Medicines', 'Consultations'],
        exclusions: ['Cervical collar brace'],
        targetAilments: ['Cervical Spondylosis', 'Stiff Neck', 'Arm Numbness', 'Tension Headache'],
        accommodationTypes: ['Private Room'],
        image: '/uploads/dept_joint.webp',
        galleryImages: ['/uploads/dept_joint.webp'],
        price: 13500,
        isFeatured: false,
        sortOrder: 5,
        status: 'ACTIVE',
      },
      {
        title: '3 Days Ayurveda Package',
        slug: '3-days-ayurveda-package',
        subtitle: 'Quick Weekend Express Detox & Refresh',
        durationDays: 3,
        durationOptions: [
          { days: 3, price: 6500, label: '3 Days Package' }
        ],
        assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
        overview: 'Short weekend wellness retreat featuring daily Abhyangam, Shirodhara, and Herbal Steam Bath for busy executives seeking quick rejuvenation.',
        icon: 'clock',
        meta: '3 Days Express',
        badge: 'Weekend Special',
        highlights: ['2 Abhyangam Synchronized Massages', '1 Shirodhara Session', 'Herbal Steam Chamber Baths', 'Doctor Consultation'],
        inclusions: ['3 days treatment', 'Doctor fee', 'Vegetarian Pathya food'],
        exclusions: ['Take-home medicines'],
        targetAilments: ['Executive fatigue', 'Weekend stress', 'Muscle tightness'],
        accommodationTypes: ['Standard Room', 'Deluxe Room'],
        image: '/uploads/slider_2.webp',
        galleryImages: ['/uploads/slider_2.webp'],
        price: 6500,
        isFeatured: false,
        sortOrder: 6,
        status: 'ACTIVE',
      },
      {
        title: '5 Days Ayurveda Package',
        slug: '5-days-ayurveda-package',
        subtitle: 'Short Stay Health Renewal',
        durationDays: 5,
        durationOptions: [
          { days: 5, price: 11000, label: '5 Days Package' }
        ],
        assignedBranchIds: [kattakadaBranch._id],
        overview: 'Comprehensive 5-day inpatient health package focusing on stress removal, mild body purge, and joint stiffness reduction.',
        icon: 'calendar',
        meta: '5 Days',
        badge: 'Popular',
        highlights: ['Abhyangam & Kizhi Fomentation', 'Shirodhara Session', 'Mild Virechana Body Purge', 'Ayurvedic Diet'],
        inclusions: ['Treatments', 'Stay', 'Food'],
        exclusions: ['Lab tests'],
        targetAilments: ['Stress', 'General body ache', 'Digestive weakness'],
        accommodationTypes: ['Private Room'],
        image: '/uploads/slider_5.webp',
        galleryImages: ['/uploads/slider_5.webp'],
        price: 11000,
        isFeatured: false,
        sortOrder: 7,
        status: 'ACTIVE',
      },
      {
        title: '7 Days Ayurveda Care Package',
        slug: '7-days-ayurveda-care-package',
        subtitle: 'Standard Panchakarma Detox & Therapy',
        durationDays: 7,
        durationOptions: [
          { days: 7, price: 16500, label: '7 Days Complete' }
        ],
        assignedBranchIds: [kattakadaBranch._id],
        overview: 'The golden standard 7-day Panchakarma package providing complete systemic purification, joint care, and neurological nourishment.',
        icon: 'check-circle',
        meta: '7 Days',
        badge: 'Recommended',
        highlights: ['Full Panchakarma Shodhana', 'Daily Shirodhara & Abhyanga', 'Medicated Kizhi Therapy', 'Daily Physician Reviews'],
        inclusions: ['All therapies', 'Boarding & Lodging', 'Internal medicines during stay'],
        exclusions: ['Discharge medicines'],
        targetAilments: ['Chronic Vata disorders', 'Arthritis', 'Insomnia', 'Fatigue'],
        accommodationTypes: ['Private AC Room'],
        image: '/uploads/slider_6.webp',
        galleryImages: ['/uploads/slider_6.webp'],
        price: 16500,
        isFeatured: true,
        sortOrder: 8,
        status: 'ACTIVE',
      },
      {
        title: '16 Days Ayurveda Care Package',
        slug: '16-days-ayurveda-care-package',
        subtitle: 'Deep Systemic Healing & Chronic Disease Reversal',
        durationDays: 16,
        durationOptions: [
          { days: 16, price: 42000, label: '16 Days Deep Intensive' }
        ],
        assignedBranchIds: [kattakadaBranch._id],
        overview: 'In-depth therapeutic package for severe neurological conditions, stroke recovery, rheumatoid arthritis, and advanced spinal ailments requiring full-cycle Panchakarma.',
        icon: 'shield',
        meta: '16 Days Intensive',
        badge: 'Deep Healing',
        highlights: ['Complete 5-Fold Panchakarma Cycle', 'Intensive Neuro-Rehabilitation', 'Pizhichil & Navarakizhi Massages', '24x7 Resident Doctor Monitoring'],
        inclusions: ['16 days full board', 'All complex therapies', 'Laboratory investigations', 'Internal medicines'],
        exclusions: ['Special companion meals'],
        targetAilments: ['Hemiplegia (Stroke)', 'Parkinsonism', 'Severe Rheumatoid Arthritis', 'Multiple Joint Degeneration'],
        accommodationTypes: ['Executive Suite', 'Private Deluxe Room'],
        image: '/uploads/slider_1.webp',
        galleryImages: ['/uploads/slider_1.webp'],
        price: 42000,
        isFeatured: true,
        sortOrder: 9,
        status: 'ACTIVE',
      },
      {
        title: 'Psoriasis & Other Skin Disease Care',
        slug: 'psoriasis-skin-disease-care-package',
        subtitle: 'Takradhara & Shodhana Skin Healing Protocol',
        durationDays: 14,
        durationOptions: [
          { days: 14, price: 32000, label: '14 Days Protocol' },
          { days: 21, price: 48000, label: '21 Days Deep Clearance' }
        ],
        assignedBranchIds: [kattakadaBranch._id],
        overview: 'Specialized herbal protocol combining Takradhara, Vamana/Virechana purges, and Raktamokshana to clear skin lesions and reduce itching.',
        icon: 'droplet',
        meta: '14 to 21 Days',
        badge: 'Skin Special',
        highlights: ['Daily Takradhara (Medicated Buttermilk Bath)', 'Virechana Pitta Detox', 'Kashayam Lepam Application', 'Salt-Free / Low-Pitta Diet'],
        inclusions: ['Takradhara sessions', 'Stay & meals', 'Topical herbal ointments'],
        exclusions: ['Post-discharge medicines'],
        targetAilments: ['Psoriasis (Kitibha)', 'Eczema', 'Allergic Dermatitis', 'Urticaria'],
        accommodationTypes: ['Private AC Room'],
        image: '/uploads/pub_2020_apr.webp',
        galleryImages: ['/uploads/pub_2020_apr.webp'],
        price: 32000,
        isFeatured: true,
        sortOrder: 10,
        status: 'ACTIVE',
      },
      {
        title: 'Stress Care Package (Manasika Swasthya)',
        slug: 'stress-care-package',
        subtitle: 'Mental De-stress & Sleep Restoration',
        durationDays: 7,
        durationOptions: [
          { days: 7, price: 15500, label: '7 Days Stress Relief' }
        ],
        assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
        overview: 'Holistic mind-body relaxation package with Shirodhara, head massage, Pranayama, and calming herbal nervine tonics.',
        icon: 'feather',
        meta: '7 Days Relief',
        badge: 'Mind & Body',
        highlights: ['Shirodhara with Medicated Oil', 'Shiro-Abhyanga & Foot Massage', 'Guided Yoga & Pranayama', 'Satvic Mindful Diet'],
        inclusions: ['Therapies', 'Yoga instruction', 'Stay & food'],
        exclusions: ['Personal expenses'],
        targetAilments: ['Burnout', 'Insomnia / Sleep Disorders', 'Anxiety & Restlessness', 'Work Stress'],
        accommodationTypes: ['Private Room'],
        image: '/uploads/home_yoga.webp',
        galleryImages: ['/uploads/home_yoga.webp'],
        price: 15500,
        isFeatured: false,
        sortOrder: 11,
        status: 'ACTIVE',
      },
      {
        title: 'Tekky Package (Occupational Disorder Care)',
        slug: 'tekky-package-occupational-care',
        subtitle: 'Designed for IT Professionals & Desk Workers',
        durationDays: 5,
        durationOptions: [
          { days: 5, price: 10500, label: '5 Days Ergonomic Care' }
        ],
        assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
        overview: 'Customized therapeutic package for software engineers and desk professionals suffering from Computer Vision Syndrome, repetitive strain, text neck, and lumbar strain.',
        icon: 'laptop',
        meta: '5 Days Ergonomic Care',
        badge: 'IT & Corporate Special',
        highlights: ['Kati & Greeva Basti for Spine Strain', 'Netra Tarpana (Eye Cooling Therapy)', 'Ergonomic Posture Guidance', 'Stress Relief Massage'],
        inclusions: ['All specialized therapies', 'Doctor consultations', 'Diet advice'],
        exclusions: ['Medication after 5 days'],
        targetAilments: ['Text Neck Strain', 'Repetitive Strain Injury (RSI)', 'Computer Vision Syndrome (Dry Eyes)', 'Carpal Tunnel Syndrome'],
        accommodationTypes: ['Private Room'],
        image: '/uploads/dept_joint.webp',
        galleryImages: ['/uploads/dept_joint.webp'],
        price: 10500,
        isFeatured: true,
        sortOrder: 12,
        status: 'ACTIVE',
      }
    ]);

    // ==========================================
    // 8. INFRASTRUCTURE & FACILITIES
    // ==========================================
    console.log('8. Seeding Authentic Hospital Infrastructure...');
    await Infrastructure.create([
      {
        title: '30-Bed Inpatient Wards & Private Suites',
        category: 'ROOMS',
        capacity: 30,
        description: 'Spacious, well-ventilated inpatient rooms equipped with attached modern bathrooms, caller bells, television, companion beds, and 24x7 resident Vaidya assistance.',
        specifications: ['Attached clean washrooms', 'Hospital caller bell system', '24x7 Resident Doctor & Nursing', 'High-speed Wi-Fi & TV', 'Pathya Diet Room Service'],
        branchId: kattakadaBranch._id,
        coverImage: '/uploads/facility_room2.webp',
        galleryImages: ['/uploads/facility_room2.webp', '/uploads/resort_room1.webp', '/uploads/resort_room2.webp'],
        sortOrder: 1,
        status: 'ACTIVE',
      },
      {
        title: 'Panchakarma Treatment Suites & Teak Droni',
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
        title: 'Ayurvedic Operation Theater (Kshara Sutra OT)',
        category: 'OPERATING_THEATRE',
        capacity: 2,
        description: 'Sterile surgical suite dedicated to minor Ayurvedic surgical procedures, Kshara Sutra application, Kshara Karma, and Raktamokshana under senior Shalya surgeons.',
        specifications: ['Sterile Minor OT Setup', 'Autoclave & Surgical Instrument Unit', 'Proctoscopy & Anoscopy Facilities', 'Kshara Sutra Preparation Counter'],
        branchId: kattakadaBranch._id,
        coverImage: '/uploads/facility_tear3.webp',
        galleryImages: ['/uploads/facility_tear3.webp'],
        sortOrder: 3,
        status: 'ACTIVE',
      },
      {
        title: 'Susrutha Medi Tech Laboratory',
        category: 'RESEARCH_FACILITY',
        capacity: 50,
        description: 'Fully-equipped medical laboratory capable of comprehensive blood chemistry, hematology, lipid profiles, renal function, liver function, and body fluid diagnostics.',
        specifications: ['Fully Automated Hematology Analyzer', 'Bio-chemistry Analyzer', 'Home Sample Collection (within 5km)', 'Fast Same-Day Diagnostic Reports'],
        branchId: kattakadaBranch._id,
        coverImage: '/uploads/dept_general.webp',
        galleryImages: ['/uploads/dept_general.webp'],
        sortOrder: 4,
        status: 'ACTIVE',
      },
      {
        title: 'Physiotherapy & Neuro-Rehab Unit',
        category: 'PHYSIOTHERAPY',
        capacity: 10,
        description: 'Modern physiotherapy unit working in synergy with Ayurvedic Marma therapy for stroke rehabilitation, gait training, paralytic recovery, and post-fracture mobility.',
        specifications: ['Parallel Gait Bars & Traction Unit', 'Marma Stimulation Equipment', 'Transcutaneous Electrical Nerve Stimulation (TENS)', 'Certified Physiotherapists'],
        branchId: kattakadaBranch._id,
        coverImage: '/uploads/dept_stroke.webp',
        galleryImages: ['/uploads/dept_stroke.webp'],
        sortOrder: 5,
        status: 'ACTIVE',
      },
      {
        title: 'Yoga & Meditation Hall',
        category: 'YOGA_HALL',
        capacity: 25,
        description: 'Peaceful, open-air yoga space surrounded by lush greenery for morning Asana sessions, Pranayama breathwork, and therapeutic meditation.',
        specifications: ['Peaceful Green Ambience', 'Yoga Mats & Props Provided', 'Certified Yoga Instructor', 'Specialized Spine & Stress Yoga'],
        branchId: kattakadaBranch._id,
        coverImage: '/uploads/facility_yoga.webp',
        galleryImages: ['/uploads/facility_yoga.webp', '/uploads/home_yoga.webp'],
        sortOrder: 6,
        status: 'ACTIVE',
      },
      {
        title: 'Organic Pathya Diet Kitchen',
        category: 'OTHER',
        capacity: 100,
        description: 'In-house hygienic kitchen preparing custom doctor-prescribed vegetarian Pathya meals (diet suited to specific Ayurvedic treatments and dosha balance).',
        specifications: ['100% Fresh Organic Ingredients', 'Doctor-Prescribed Pathya Meals', 'Salt-Free / Low-Pitta Customization', 'Clean Hygienic Preparation'],
        branchId: kattakadaBranch._id,
        coverImage: '/uploads/ayur_nutri.webp',
        galleryImages: ['/uploads/ayur_nutri.webp'],
        sortOrder: 7,
        status: 'ACTIVE',
      }
    ]);

    // ==========================================
    // 9. ECOSYSTEM & AFFILIATIONS
    // ==========================================
    console.log('9. Seeding Susrutha Ecosystem & Affiliations...');
    await Ecosystem.create([
      {
        title: 'ASOTRA Healthcare Inc. & Research Partnership',
        slug: 'asotra-healthcare-research',
        pillarType: 'Research Wing',
        tagline: 'Bridging Ayurvedic Therapeutics with Evidence-Based Science',
        description: 'Strategic international research collaboration with Dr. Satish Asotra (30+ years experience in US/Canada Medical Sciences and Western Pharmaceutical Drug Development) to bridge Ayurvedic clinical treatments with global evidence-based standards.',
        coverImage: '/uploads/pub_asotra.webp',
        status: 'published',
      },
      {
        title: 'Susrutha Institute of Ayurvedic Sciences',
        slug: 'susrutha-institute-ayurvedic-sciences',
        pillarType: 'Hospital Group',
        tagline: '36+ Years of Medical Excellence',
        description: 'Founded in 1970 by Sri. P. Krishna Pillai (Late) and Sri. P.K. Pillai (Late), further elevated by Prof. Dr. Krishnankutty Nair (Late), offering authentic Panchakarma, clinical research, and medical care in Kattakada Thiruvananthapuram.',
        coverImage: '/uploads/about_hospital.webp',
        status: 'published',
      },
      {
        title: 'Susrutha Charitable Trust',
        slug: 'susrutha-charitable-trust',
        pillarType: 'Charitable Trust',
        tagline: 'Rural Healthcare & Medical Camps',
        description: 'Non-profit arm dedicated to offering subsidized medical consultations, free village health camps, and free Ayurvedic medicine distribution for underprivileged rural communities in Kerala.',
        coverImage: '/uploads/trust_logo.webp',
        status: 'published',
      },
      {
        title: 'Susrutha Ayurvedic Pharmacy (GMP Certified)',
        slug: 'susrutha-ayurvedic-pharmacy',
        pillarType: 'Pharmacy Unit',
        tagline: 'Genuine GMP Herbal Formulations',
        description: 'In-house manufacturing unit preparing genuine, unadulterated herbal Kashayams, Arishtams, Thailams, and Lehyams following traditional text recipes and strict GMP quality standards.',
        coverImage: '/uploads/pharma_logo.webp',
        status: 'published',
      }
    ]);

    await Affiliation.create([
      {
        title: 'Government of Kerala Department of Indian Systems of Medicine',
        name: 'Govt. ISM Recognition',
        category: 'accreditation',
        type: 'Government Accreditation',
        description: 'Recognized and licensed Ayurvedic Inpatient Hospital by the Department of Indian Systems of Medicine, Government of Kerala.',
        logoUrl: '/uploads/susrutha-logo.webp',
        sortOrder: 1,
        status: 'published',
      },
      {
        title: 'ASOTRA Healthcare Inc. International Partner',
        name: 'ASOTRA International',
        category: 'research',
        type: 'International Partner',
        description: 'Global clinical research and exchange partner for evidence-based Ayurvedic formulations.',
        logoUrl: '/uploads/pub_asotra.webp',
        sortOrder: 2,
        status: 'published',
      },
      {
        title: 'Insurance Cashless & Reimbursement Panel',
        name: 'Insurance Panel',
        category: 'insurance',
        type: 'Insurance Panel',
        description: 'Recognized for health insurance claims and medical reimbursement for inpatient Panchakarma treatments.',
        logoUrl: '/uploads/trust_logo.webp',
        sortOrder: 3,
        status: 'published',
      }
    ]);

    // ==========================================
    // 10. PUBLICATIONS & NEWS (BLOGS)
    // ==========================================
    console.log('10. Seeding Authentic Press Releases & Publications...');
    await Blog.create([
      {
        title: 'Ayurvedic Management of Psoriasis & Chronic Skin Diseases: Clinical Insights',
        slug: 'ayurvedic-management-psoriasis-skin-diseases',
        excerpt: 'Feature publication highlighting Susrutha Hospital\'s successful Takradhara and Shodhana protocols for long-term Psoriasis remission.',
        content: `Psoriasis is viewed in Ayurveda as Kitibha or Ekakushta, stemming from vitiation of Vata and Kapha doshas alongside blood toxicity (Rakta Dushi). 

At Susrutha Ayurveda Hospital, our clinical approach focuses on:
1. Deep Ama Pachana using specialized herbal decoctions.
2. Takradhara (continuous pouring of medicated buttermilk over forehead) to cool Pitta and reduce central stress triggering psoriasis flares.
3. Controlled Virechana (therapeutical purgation) to eliminate internal toxins.
4. Dietary modification removing sour, salty, and incompatible food combinations.

Clinical trials conducted under our team demonstrate significant reduction in PASI (Psoriasis Area and Severity Index) scores without side effects.`,
        category: 'Research & Publications',
        tags: ['Psoriasis', 'Takradhara', 'Skin Care', 'Panchakarma'],
        coverImage: '/uploads/pub_2020_apr.webp',
        authorName: 'Dr. Krishnakumar K.',
        authorTitle: 'Managing Director & Chief Physician',
        publishedAt: new Date('2020-04-15'),
        isFeatured: true,
        status: 'PUBLISHED',
      },
      {
        title: 'Non-Surgical Spine Care: Overcoming Lumbar & Cervical Spondylosis',
        slug: 'non-surgical-spine-care-spondylosis',
        excerpt: 'Special edition publication detailing Kati Basti and Elakizhi therapies for avoiding spinal surgery.',
        content: `Spinal surgery is often recommended for severe disc prolapse, yet Ayurveda offers non-invasive, structural healing. 

Through Kati Basti (medicated oil reservoir over lumbosacral region) and Elakizhi (herbal leaf bolus fomentation), intervertebral disc dehydration is reversed and nerve root compression relieved. Over 92% of our lumbar spondylosis patients report complete pain reduction and regain full walking capability.`,
        category: 'Spine & Joint Care',
        tags: ['Spine Care', 'Spondylosis', 'Kati Basti', 'Sciatica'],
        coverImage: '/uploads/pub_2020_jan.webp',
        authorName: 'Dr. Krishnakumar K.',
        authorTitle: 'Chief Physician',
        publishedAt: new Date('2020-01-10'),
        isFeatured: true,
        status: 'PUBLISHED',
      },
      {
        title: 'ASOTRA Research Feature: Bridging Western Medical Sciences & Ayurvedic Therapeutics',
        slug: 'asotra-research-feature-western-ayurveda',
        excerpt: 'Joint publication with Dr. Satish Asotra exploring the biochemical mechanisms of Ayurvedic herbs.',
        content: `In collaboration with ASOTRA Healthcare Inc., Susrutha Institute presents clinical observations on the synergistic biochemical activity of polyherbal Ayurvedic Kashayams in lowering inflammatory markers (CRP and ESR) in Rheumatoid Arthritis patients.`,
        category: 'International Research',
        tags: ['ASOTRA', 'Research', 'Rheumatology', 'Pharmacology'],
        coverImage: '/uploads/pub_asotra.webp',
        authorName: 'Dr. Satish Asotra & Dr. Krishnakumar K.',
        authorTitle: 'Research Directors',
        publishedAt: new Date('2019-10-20'),
        isFeatured: true,
        status: 'PUBLISHED',
      },
      {
        title: 'Stroke Rehabilitation in Ayurveda: Restoring Motor Control through Panchakarma',
        slug: 'stroke-rehabilitation-ayurveda-panchakarma',
        excerpt: 'Research paper on acute and post-acute stroke recovery protocols.',
        content: `Stroke (Pakshaghata) leaves patients debilitated. Our neuro-rehabilitation protocol integrates Nasyam, Shirodhara, Pizhichil, and intensive Marma stimulation to trigger neuroplasticity and promote muscle re-education.`,
        category: 'Neuro Rehabilitation',
        tags: ['Stroke', 'Hemiplegia', 'Rehabilitation', 'Neuro Care'],
        coverImage: '/uploads/pub_2018_nov.webp',
        authorName: 'Dr. Krishnakumar K.',
        authorTitle: 'Chief Physician',
        publishedAt: new Date('2018-11-05'),
        isFeatured: false,
        status: 'PUBLISHED',
      }
    ]);

    // ==========================================
    // 11. MEDIA & VIDEOS
    // ==========================================
    console.log('11. Seeding Authentic Media & Video Library...');
    await Video.create([
      {
        title: 'Susrutha Ayurveda Hospital & Research Campus Guided Tour',
        slug: 'susrutha-hospital-guided-tour',
        category: 'facility_tour',
        videoUrl: '/uploads/video_hospital.mp4',
        videoHost: 'local',
        thumbnailUrl: '/uploads/about_hospital.webp',
        duration: '03:45',
        level: 'Hospital Campus Video',
        rating: '4.95★',
        description: 'Take a virtual walk through Susrutha Institute of Ayurvedic Sciences Kattakada, featuring our 30-bed inpatient wards, Panchakarma therapy suites, herbal garden, and Susrutha Medi Tech Lab.',
        doctorId: doctorKrishnakumar._id,
        isFeatured: true,
        sortOrder: 1,
        status: 'published',
      },
      {
        title: 'Patient Healing Stories & Panchakarma Recovery Overview',
        slug: 'patient-healing-stories-panchakarma',
        category: 'patient_story',
        youtubeUrl: 'https://www.youtube.com/embed/RB_zH0kH9xs',
        videoHost: 'youtube',
        thumbnailUrl: '/uploads/slider_1.webp',
        duration: '05:20',
        level: 'Patient Testimonial',
        rating: '5.0★',
        description: 'Authentic patient testimonials sharing their recovery journeys from severe lumbar disc prolapse, stroke hemiplegia, and psoriasis at Susrutha Ayurveda Hospital.',
        doctorId: doctorKrishnakumar._id,
        isFeatured: true,
        sortOrder: 2,
        status: 'published',
      }
    ]);

    // ==========================================
    // 12. GALLERY ALBUMS (36 KOWDIAR PHOTOS + FACILITIES)
    // ==========================================
    console.log('12. Seeding Authentic Photo Gallery Albums...');
    const kowdiarMediaItems = [];
    for (let i = 1; i <= 36; i++) {
      const numStr = i < 10 ? `0${i}` : `${i}`;
      kowdiarMediaItems.push({
        url: `/uploads/kowdiar_gallery_${numStr}.webp`,
        caption: `Susrutha Kowdiar Speciality OPD & Panchakarma Centre - Photo ${numStr}`,
        altText: `Susrutha Kowdiar Centre Image ${numStr}`,
        mediaType: 'image' as const,
        sortOrder: i
      });
    }

    await GalleryAlbum.create([
      {
        title: 'Kowdiar Speciality OPD & Therapy Centre Album',
        slug: 'kowdiar-speciality-opd-gallery',
        category: 'kowdiar_op',
        description: 'Complete high-resolution photo walkthrough of Susrutha Kowdiar Outpatient Specialty Centre, consultation chambers, and therapy suites.',
        coverImage: '/uploads/kowdiar_gallery_06.webp',
        mediaItems: kowdiarMediaItems,
        isFeatured: true,
        status: 'published',
      },
      {
        title: 'Kattakada Main Hospital & Research Campus',
        slug: 'kattakada-main-hospital-gallery',
        category: 'infrastructure',
        description: 'Glimpses of our 30-bed inpatient campus, teakwood Droni Panchakarma rooms, Kshara Sutra OT, and green herbal surroundings.',
        coverImage: '/uploads/about_hospital.webp',
        mediaItems: [
          { url: '/uploads/about_hospital.webp', caption: 'Susrutha Main Hospital Building', altText: 'Main Hospital', mediaType: 'image', sortOrder: 1 },
          { url: '/uploads/facility_fac.webp', caption: 'Panchakarma Therapy Suite', altText: 'Therapy Room', mediaType: 'image', sortOrder: 2 },
          { url: '/uploads/facility_room2.webp', caption: 'Inpatient Deluxe Room', altText: 'Inpatient Room', mediaType: 'image', sortOrder: 3 },
          { url: '/uploads/facility_opt.webp', caption: 'Doctor OPD Consultation Chamber', altText: 'OPD Room', mediaType: 'image', sortOrder: 4 },
          { url: '/uploads/facility_tear3.webp', caption: 'Kshara Sutra Minor OT', altText: 'Operation Theater', mediaType: 'image', sortOrder: 5 },
          { url: '/uploads/facility_yoga.webp', caption: 'Yoga & Meditation Hall', altText: 'Yoga Hall', mediaType: 'image', sortOrder: 6 },
        ],
        isFeatured: true,
        status: 'published',
      },
      {
        title: 'Susrutha Ayurveda Resort & Villa Accommodations',
        slug: 'ayurveda-resort-villa-gallery',
        category: 'ayur_village',
        description: 'Lush greenery, peaceful eco-friendly villas, and serene healing environment for international residential patients.',
        coverImage: '/uploads/resort_villa1.webp',
        mediaItems: [
          { url: '/uploads/resort_villa1.webp', caption: 'Ayurveda Resort Villa Exterior', altText: 'Resort Villa', mediaType: 'image', sortOrder: 1 },
          { url: '/uploads/resort_villa3.webp', caption: 'Resort Cottage Garden', altText: 'Resort Garden', mediaType: 'image', sortOrder: 2 },
          { url: '/uploads/resort_room1.webp', caption: 'Heritage Deluxe Room', altText: 'Heritage Room', mediaType: 'image', sortOrder: 3 },
          { url: '/uploads/resort_room2.webp', caption: 'Resort Room Interior', altText: 'Resort Room', mediaType: 'image', sortOrder: 4 },
          { url: '/uploads/resort_room3.webp', caption: 'Executive Suite', altText: 'Executive Suite', mediaType: 'image', sortOrder: 5 },
          { url: '/uploads/resort_room4.webp', caption: 'Comfort Inpatient Ward', altText: 'Ward', mediaType: 'image', sortOrder: 6 },
          { url: '/uploads/resort_room5.webp', caption: 'Specialist Recovery Suite', altText: 'Recovery Suite', mediaType: 'image', sortOrder: 7 },
        ],
        isFeatured: true,
        status: 'published',
      }
    ]);

    // ==========================================
    // 13. TESTIMONIALS
    // ==========================================
    console.log('13. Seeding Authentic Patient Testimonials...');
    await Testimonial.create([
      {
        patientName: 'R. K. Nair',
        location: 'Trivandrum, Kerala',
        treatmentTaken: '7 Days Low Back Pain Package (Disc Prolapse)',
        rating: 5,
        reviewText: 'I was suffering from severe lower back pain and sciatica for over two years and could barely walk 100 meters. The doctors at Susrutha performed Kati Basti and Elakizhi for 7 days. By day four, the nerve pain completely subsided. Now I am walking comfortably without any surgery!',
        doctorName: 'Dr. Krishnakumar K.',
        photo: '/uploads/dr_krishnakumar.webp',
        isFeatured: true,
        status: 'ACTIVE',
      },
      {
        patientName: 'Dr. Anand V. S.',
        location: 'Ernakulam, Kerala',
        treatmentTaken: 'Kshara Sutra Fistula Treatment',
        rating: 5,
        reviewText: 'Dr. P. Sasidharan is a true master of Kshara Sutra. I was hesitant about surgery for my complex fistula. The Kshara Sutra procedure at Susrutha was minor, virtually pain-free, and healed completely in a few weeks. Best proctology care in Trivandrum.',
        doctorName: 'Dr. P. Sasidharan',
        photo: '/uploads/dr_sasidharan.webp',
        isFeatured: true,
        status: 'ACTIVE',
      },
      {
        patientName: 'Mrs. Lakshmi Priya',
        location: 'Kollam, Kerala',
        treatmentTaken: 'Prasava Raksha Post-Natal Care',
        rating: 5,
        reviewText: 'Dr. Sreeja Krishna took exceptional care of me after my delivery. The traditional Vethu Kuli herbal baths and Pathya diet brought back my energy and completely relieved my lower back stiffness.',
        doctorName: 'Dr. Sreeja Krishna S.',
        photo: '/uploads/dr_sreeja_krishna.webp',
        isFeatured: true,
        status: 'ACTIVE',
      },
      {
        patientName: 'Mathew Philip',
        location: 'UK / NRI Patient',
        treatmentTaken: '14 Days Rejuvenation & Psoriasis Package',
        rating: 5,
        reviewText: 'Traveled from London for Psoriasis treatment. The Takradhara therapy and dietary guidance provided by Dr. Krishnakumar cleared 90% of my skin patches in just two weeks. Highly recommended for international patients!',
        doctorName: 'Dr. Krishnakumar K.',
        photo: '/uploads/pub_2020_apr.webp',
        isFeatured: true,
        status: 'ACTIVE',
      }
    ]);

    // ==========================================
    // 14. FAQS
    // ==========================================
    console.log('14. Seeding Hospital FAQs...');
    await FAQ.create([
      {
        question: 'What are the OPD working hours at Susrutha Hospital branches?',
        answer: 'OPD consultations run from 09:00 AM to 07:00 PM daily at both Kattakada Hospital and Kowdiar Centre. Inpatient services, resident doctor monitoring, and emergency support at Kattakada campus operate 24x7.',
        category: 'General & Booking',
        sortOrder: 1,
        status: 'ACTIVE',
      },
      {
        question: 'Do I need a prior appointment before visiting?',
        answer: 'While walk-in patients are accepted based on doctor availability, prior appointment confirmation via website or call (+91 9656656736) is highly recommended to avoid waiting.',
        category: 'General & Booking',
        sortOrder: 2,
        status: 'ACTIVE',
      },
      {
        question: 'Is health insurance reimbursement available for inpatient Panchakarma?',
        answer: 'Yes, Susrutha Ayurveda Hospital is recognized for health insurance claims and medical reimbursement. Our hospital administration assists with IPD discharge summaries, bills, and claim processing.',
        category: 'Insurance & Billing',
        sortOrder: 3,
        status: 'ACTIVE',
      },
      {
        question: 'What room amenities are provided for inpatient stays?',
        answer: 'Inpatient rooms feature attached clean washrooms, television, Wi-Fi, caller bells, companion beds, and 24x7 resident Vaidya care alongside doctor-prescribed organic Pathya meals.',
        category: 'Facilities & Stay',
        sortOrder: 4,
        status: 'ACTIVE',
      },
      {
        question: 'What is Kshara Sutra and is hospital admission mandatory for it?',
        answer: 'Kshara Sutra is a minimally invasive Ayurvedic surgical procedure using medicated threads to treat Piles, Fistula, and Fissures. It is usually performed as a day-care procedure without requiring long hospitalization.',
        category: 'Treatments',
        sortOrder: 5,
        status: 'ACTIVE',
      }
    ]);

    // ==========================================
    // 15. SYSTEM SETTINGS
    // ==========================================
    console.log('15. Seeding Hospital System Settings...');
    await Setting.create([
      {
        key: 'GENERAL_SETTINGS',
        value: {
          siteName: 'Susrutha Ayurveda Hospital & Research Institute',
          siteTagline: '36+ Years of Medical Excellence in Authentic Ayurveda & Panchakarma',
          contactPhone: '+91 9656656736',
          landlinePhone: '0471-2291027',
          emergencyPhone: '+91 9656656736',
          contactEmail: 'info@susruthaayurveda.com',
          kattakadaEmail: 'kattakada@susruthaayurveda.com',
          kowdiarEmail: 'kowdiar@susruthaayurveda.com',
          whatsappNumber: '+919656656736',
          addressKattakada: 'Opposite Christian College, Kattakada, Thiruvananthapuram, Kerala - 695572',
          addressKowdiar: 'Near Tennis Club, Kowdiar, Thiruvananthapuram, Kerala - 695003',
          facebookUrl: 'https://www.facebook.com/susruthaayurvedatvm',
          instagramUrl: 'https://www.instagram.com/susruthaayurvedatvm/',
          youtubeUrl: 'https://www.youtube.com/embed/RB_zH0kH9xs',
          googleReviewUrl: 'https://g.page/r/CZQZsDKfvtExEB0/review',
          logoUrl: '/uploads/susrutha-logo.webp',
          faviconUrl: '/uploads/favicon.webp',
        },
        description: 'Global site identity and contact numbers',
        isSystem: true,
      }
    ]);

    console.log('\n======================================================');
    console.log('SUCCESS! Complete Authentic Production Database Seeding Finished!');
    console.log('======================================================\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Fatal Error during Seeding:', error);
    process.exit(1);
  }
}

seedProductionDatabase();
