"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const dotenv_1 = __importDefault(require("dotenv"));
const User_model_1 = require("../models/User.model");
const Role_model_1 = require("../models/Role.model");
const Branch_model_1 = require("../models/Branch.model");
const Doctor_model_1 = require("../models/Doctor.model");
const Department_model_1 = require("../models/Department.model");
const Appointment_model_1 = require("../models/Appointment.model");
const CarePackage_model_1 = require("../models/CarePackage.model");
const Infrastructure_model_1 = require("../models/Infrastructure.model");
const Blog_model_1 = require("../models/Blog.model");
const Lead_model_1 = require("../models/Lead.model");
const Setting_model_1 = require("../models/Setting.model");
const Condition_model_1 = __importDefault(require("../models/Condition.model"));
const Treatment_model_1 = __importDefault(require("../models/Treatment.model"));
const Ecosystem_model_1 = __importDefault(require("../models/Ecosystem.model"));
const NewsEvent_model_1 = __importDefault(require("../models/NewsEvent.model"));
const Video_model_1 = __importDefault(require("../models/Video.model"));
const GalleryAlbum_model_1 = __importDefault(require("../models/GalleryAlbum.model"));
const Affiliation_model_1 = __importDefault(require("../models/Affiliation.model"));
const MediaFile_model_1 = __importDefault(require("../models/MediaFile.model"));
const AuditLog_model_1 = __importDefault(require("../models/AuditLog.model"));
const FAQ_model_1 = require("../models/FAQ.model");
const Testimonial_model_1 = require("../models/Testimonial.model");
dotenv_1.default.config();
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/susrutha_db';
async function seedProductionDatabase() {
    try {
        try {
            await mongoose_1.default.connect(MONGODB_URI, { serverSelectionTimeoutMS: 2000 });
            console.log('Connected to MongoDB successfully.');
        }
        catch (err) {
            console.warn(`Direct MongoDB Connection Failed (${err.message}). Starting In-Memory Mongo Server for Seeding...`);
            const { MongoMemoryServer } = require('mongodb-memory-server');
            const mongoServer = await MongoMemoryServer.create();
            const mongoUri = mongoServer.getUri();
            await mongoose_1.default.connect(mongoUri);
            console.log('Connected to In-Memory MongoDB successfully.');
        }
        console.log('Purging all existing database collections...');
        await Promise.all([
            User_model_1.User.deleteMany({}),
            Role_model_1.Role.deleteMany({}),
            Branch_model_1.Branch.deleteMany({}),
            Doctor_model_1.Doctor.deleteMany({}),
            Department_model_1.Department.deleteMany({}),
            Appointment_model_1.Appointment.deleteMany({}),
            CarePackage_model_1.CarePackage.deleteMany({}),
            Infrastructure_model_1.Infrastructure.deleteMany({}),
            Blog_model_1.Blog.deleteMany({}),
            Lead_model_1.Lead.deleteMany({}),
            Setting_model_1.Setting.deleteMany({}),
            Condition_model_1.default.deleteMany({}),
            Treatment_model_1.default.deleteMany({}),
            Ecosystem_model_1.default.deleteMany({}),
            NewsEvent_model_1.default.deleteMany({}),
            Video_model_1.default.deleteMany({}),
            GalleryAlbum_model_1.default.deleteMany({}),
            Affiliation_model_1.default.deleteMany({}),
            MediaFile_model_1.default.deleteMany({}),
            AuditLog_model_1.default.deleteMany({}),
            FAQ_model_1.FAQ.deleteMany({}),
            Testimonial_model_1.Testimonial.deleteMany({}),
        ]);
        // ==========================================
        // 1. ROLES & ADMIN USER
        // ==========================================
        console.log('1. Seeding System Roles & Super Admin...');
        const superAdminRole = await Role_model_1.Role.create({
            name: 'SUPER_ADMIN',
            displayName: 'Super Administrator',
            description: 'Unrestricted full access across hospital branches, CMS, and system configuration.',
            permissions: ['*'],
            isSystem: true,
            status: 'ACTIVE',
        });
        await Role_model_1.Role.create([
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
        const passwordHash = await bcryptjs_1.default.hash('SusruthaAdmin2026!', 10);
        const adminUser = await User_model_1.User.create({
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
        const kattakadaBranch = await Branch_model_1.Branch.create({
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
        const kowdiarBranch = await Branch_model_1.Branch.create({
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
        const deptSpine = await Department_model_1.Department.create({
            title: 'Spine & Joint Care',
            slug: 'spine-joint-care',
            code: 'SJC',
            overview: 'Comprehensive non-surgical Ayurvedic management for Spondylosis, Sciatica, Disc Prolapse, Osteoarthritis, and Chronic Back & Neck Pain.',
            assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
            icon: 'activity',
            image: '/uploads/dept_joint.webp',
            coverImage: '/uploads/dept_joint.webp',
            isFeatured: true,
            sortOrder: 1,
            status: 'ACTIVE',
        });
        const deptRheuma = await Department_model_1.Department.create({
            title: 'Rheumatology & Autoimmune Care',
            slug: 'rheumatology-autoimmune-care',
            code: 'RAC',
            overview: 'Ayurvedic Ama-pachana and Shodhana treatments for Rheumatoid Arthritis, Ankylosing Spondylitis, Gout, and Autoimmune joint disorders.',
            assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
            icon: 'heart',
            image: '/uploads/dept_rheumatology.webp',
            coverImage: '/uploads/dept_rheumatology.webp',
            isFeatured: true,
            sortOrder: 2,
            status: 'ACTIVE',
        });
        const deptNeuro = await Department_model_1.Department.create({
            title: 'Neurological Rehabilitation',
            slug: 'neurological-rehabilitation',
            code: 'NRH',
            overview: 'Specialized inpatient rehab for Stroke (Hemiplegia), Facial Palsy, Parkinsonism, Neuropathy, and Motor Neuron disorders.',
            assignedBranchIds: [kattakadaBranch._id],
            icon: 'shield',
            image: '/uploads/dept_stroke.webp',
            coverImage: '/uploads/dept_stroke.webp',
            isFeatured: true,
            sortOrder: 3,
            status: 'ACTIVE',
        });
        const deptWomen = await Department_model_1.Department.create({
            title: "Women's Health & Fertility (Prasoothi & Sthree Roga)",
            slug: 'womens-health-fertility',
            code: 'WHF',
            overview: 'Holistic care for PCOS/PCOD, Female Infertility, Fibroids, Endometriosis, Ante-Natal Care, and Post-Natal Prasava Raksha.',
            assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
            icon: 'feather',
            image: '/uploads/dept_fertilization.webp',
            coverImage: '/uploads/dept_fertilization.webp',
            isFeatured: true,
            sortOrder: 4,
            status: 'ACTIVE',
        });
        const deptPanchakarma = await Department_model_1.Department.create({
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
        const deptGenMed = await Department_model_1.Department.create({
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
        // 4. DOCTORS (12 PHYSICIANS FROM ALL SITE DATA)
        // ==========================================
        console.log('4. Seeding All Susrutha Medical Team Doctors...');
        const doctorKrishnakumar = await Doctor_model_1.Doctor.create({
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
                { branchId: kattakadaBranch._id, days: ['Mon', 'Wed', 'Fri'], timeSlots: ['09:00 AM - 01:00 PM', '04:00 PM - 06:30 PM'] },
                { branchId: kowdiarBranch._id, days: ['Tue', 'Thu', 'Sat'], timeSlots: ['09:30 AM - 01:30 PM'] }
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
        const doctorSreeja = await Doctor_model_1.Doctor.create({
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
            quote: "Nurturing women's health with authentic Ayurvedic wisdom ensures healthy generations to come.",
            consultationFee: 400,
            availability: [
                { branchId: kattakadaBranch._id, days: ['Tue', 'Thu', 'Sat'], timeSlots: ['09:00 AM - 04:00 PM'] },
                { branchId: kowdiarBranch._id, days: ['Mon', 'Wed'], timeSlots: ['10:00 AM - 02:00 PM'] }
            ],
            specialties: ["Women's Health & Fertility", 'PCOD/PCOS Management', 'Uttara Basti Therapy', 'Post Natal Care'],
            languagesSpoken: ['Malayalam', 'English', 'Hindi'],
            sortOrder: 2,
            isDirector: true,
            isFounder: false,
            isPopular: true,
            isFeatured: true,
            status: 'ACTIVE',
        });
        const doctorPriyanka = await Doctor_model_1.Doctor.create({
            name: 'Dr. Priyanka R.',
            slug: 'dr-priyanka-r',
            designation: 'Consultant Ayurvedic Physician',
            qualifications: 'BAMS, MS (Ayurveda)',
            experienceYears: 12,
            experienceText: '12+ Years Experience',
            departmentId: deptGenMed._id,
            assignedBranchIds: [kattakadaBranch._id],
            branchNames: ['Kattakada Main Hospital'],
            consultationType: 'In-Person & OP Consultation',
            consultationModes: ['in-person'],
            patientsCount: '9,500+',
            credentials: ['BAMS, MS Specialist', 'Gynaecology & Lifestyle Disease Expert'],
            bio: 'Dr. Priyanka R. provides compassionate outpatient and inpatient clinical care at Susrutha Hospital Kattakada. She specializes in Kayachikitsa, metabolic health, digestive wellness, and stress management therapies.',
            photo: '/uploads/dr_priyanka.webp',
            photoUrl: '/uploads/dr_priyanka.webp',
            rating: 4.88,
            reviewCount: 160,
            quote: 'Gentle healing through personalized Panchakarma and lifestyle modification.',
            consultationFee: 300,
            availability: [
                { branchId: kattakadaBranch._id, days: ['Sun', 'Mon', 'Wed', 'Fri'], timeSlots: ['09:00 AM - 05:00 PM'] }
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
        const doctorSasidharan = await Doctor_model_1.Doctor.create({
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
                { branchId: kattakadaBranch._id, days: ['Mon', 'Thu'], timeSlots: ['10:00 AM - 02:00 PM'] }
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
        const doctorVinaya = await Doctor_model_1.Doctor.create({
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
                { branchId: kattakadaBranch._id, days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], timeSlots: ['09:00 AM - 01:00 PM'] }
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
        const doctorRoopasree = await Doctor_model_1.Doctor.create({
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
                { branchId: kattakadaBranch._id, days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], timeSlots: ['08:00 AM - 04:00 PM'] }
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
        const doctorNithya = await Doctor_model_1.Doctor.create({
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
                { branchId: kowdiarBranch._id, days: ['Mon', 'Wed', 'Fri'], timeSlots: ['02:00 PM - 06:00 PM'] }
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
        // 5. ALL TREATMENTS (20+ AUTHENTIC PROCEDURES)
        // ==========================================
        console.log('5. Seeding All Authentic Ayurvedic Treatments with Full CMS Fields...');
        const txElakizhi = await Treatment_model_1.default.create({
            title: 'Elakizhi (Herbal Leaf Bundle Fomentation)',
            slug: 'elakizhi',
            category: 'Kizhi',
            malayalam: 'ഇലക്കിഴി',
            badge: 'Spine & Joint Special',
            iconType: 'kizhi',
            shortDescription: 'Therapeutic fomentation using warm cotton boluses packed with chopped medicinal leaves fried in herbal thailams to relieve joint stiffness and muscle spasms.',
            fullDescription: 'Elakizhi (Patra Pinda Sweda) is an authentic Kerala Ayurvedic therapy where fresh medicinal leaves such as Arka, Eranda, Nirgundi, and Chincha are finely chopped, fried in specific herbal oils with garlic, lemon, and coconut, and tied into linen boluses.\n\nThese warm pouches are rhythmically applied across the body in seven classical postures. This intensive sudation process opens skin pores, improves local blood circulation, flushes neuromuscular toxins, and provides profound relief from inflammatory joint disorders, cervical spondylosis, lumbar spasms, and sciatica.',
            coverImage: '/images/treatment-njavarakizhi.webp',
            galleryImages: ['/images/treatment-njavarakizhi.webp', '/images/opt_spine_joint.jpg'],
            durationMinutes: 60,
            recommendedDays: 7,
            indications: [
                { title: 'Cervical & Lumbar Spondylosis', subtitle: 'Relieves disc compression and stiffness' },
                { title: 'Sciatica & Low Back Pain', subtitle: 'Subdues nerve pain along the lower limbs' },
                { title: 'Rheumatoid & Osteoarthritis', subtitle: 'Reduces joint swelling and morning stiffness' },
                { title: 'Post-Traumatic Muscle Spasms', subtitle: 'Relaxes rigid muscular contractions' }
            ],
            benefits: [
                { title: 'Rapid Pain Relief', text: 'Subdues acute and chronic musculoskeletal pain through herbal hyperthermia.', image: '/images/opt_spine_joint.jpg' },
                { title: 'Reduces Swelling & Inflammation', text: 'Herbal alkaloids absorb through skin layers to reduce tissue edema.', image: '/images/treatment-herbal-medicine.webp' },
                { title: 'Enhances Joint Flexibility', text: 'Lubricates joint capsular tissues and restores comfortable range of motion.', image: '/images/banner_holistic_health.jpg' },
                { title: 'Detoxifies Neuromuscular Channels', text: 'Facilitates micro-vascular circulation and metabolic waste elimination.', image: '/images/treatment-kati-vasti.webp' }
            ],
            contraindications: ['High fever or active systemic infection', 'Open skin wounds or severe eczema', 'Pregnancy (abdominal area contraindicated)'],
            procedureSteps: [
                { step: '01', phase: 'Purva Karma (Preparation)', title: 'Herbal Oil Application', detail: 'Warm medicated oil (Dhanwantharam Thailam) is applied over the patient in classical postures.' },
                { step: '02', phase: 'Pradhana Karma (Therapy)', title: 'Rhythmic Leaf Fomentation', detail: 'Warm herbal Kizhi pouches are continuously heated in oil and massaged rhythmically over joints and spine.' },
                { step: '03', phase: 'Paschat Karma (Post Care)', title: 'Herbal Sudation & Bath', detail: 'Patient undergoes warm herbal steam followed by a soothing shower with medicated bath powder.' }
            ],
            preparation: ['Avoid heavy meals 2 hours prior to therapy', 'Hydrate adequately with warm herbal water', 'Inform physician about any sensitive skin allergies'],
            aftercare: ['Rest in a warm environment for 30 minutes post-therapy', 'Avoid exposure to cold draft, air conditioning, or cold water', 'Consume light warm Pathya soup or rice gruel'],
            expectations: ['Immediate lightness in joints and relaxation of tight muscles', 'Mild sweating and skin warmth during and after therapy'],
            inclusions: ['Fresh organic medicinal leaves & cold-pressed sesame thailam', 'Linen cloth boluses & herbal bath powders', 'Senior therapist care & doctor review'],
            faqs: [
                { question: 'How many days of Elakizhi are usually recommended?', answer: 'A standard course spans 7 to 14 days depending on the severity of joint pain and spondylosis.' },
                { question: 'Is Elakizhi suitable for acute lower back pain?', answer: 'Yes, Elakizhi provides exceptional non-invasive pain relief for acute lumbar strain and sciatica.' }
            ],
            doctorIds: [doctorKrishnakumar._id, doctorSasidharan._id],
            assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
            isFeatured: true,
            status: 'published',
        });
        const txShirodhara = await Treatment_model_1.default.create({
            title: 'Shirodhara (Warm Herbal Oil Stream Therapy)',
            slug: 'shirodhara',
            category: 'Dhara',
            malayalam: 'ശിരോധാര',
            badge: 'Neuro & Mind Rejuvenation',
            iconType: 'dhara',
            shortDescription: 'A continuous, rhythmic stream of warm medicated herbal oil gently poured over the forehead to calm the nervous system and relieve insomnia.',
            fullDescription: 'Shirodhara is a world-renowned Ayurvedic therapy where a continuous, gentle stream of warm medicated oil, thailam, or herbal decoction is poured over the forehead (the Ajna Chakra / Third Eye region) from a special copper vessel suspended overhead.\n\nThe soothing pendulum motion of the oil stream induces deep alpha brainwave activity, regulating the hypothalamus and central nervous system. Shirodhara is highly effective for chronic stress, insomnia, migraine, hypertension, anxiety disorders, and neurological weakness.',
            coverImage: '/images/treatment-sirodhara.webp',
            galleryImages: ['/images/treatment-sirodhara.webp', '/images/banner_holistic_health.jpg'],
            durationMinutes: 60,
            recommendedDays: 7,
            indications: [
                { title: 'Insomnia & Sleep Disturbances', subtitle: 'Restores natural circadian rhythm and deep restful sleep' },
                { title: 'Anxiety, Stress & Burnout', subtitle: 'Calms hyperactive nervous system and mental fatigue' },
                { title: 'Migraine & Tension Headaches', subtitle: 'Relieves intracranial pressure and vascular spasms' },
                { title: 'Hypertension & Memory Loss', subtitle: 'Promotes neuro-protection and emotional tranquility' }
            ],
            benefits: [
                { title: 'Deep Central Nervous System Relaxation', text: 'Triggers parasympathetic nervous system response to reduce cortisol.', image: '/images/treatment-sirodhara.webp' },
                { title: 'Cures Insomnia & Restores Sleep', text: 'Encourages natural melatonin synthesis for restorative rest.', image: '/images/banner_holistic_health.jpg' },
                { title: 'Relieves Migraine & Head Tension', text: 'Smooths vascular spasms and tension in cranial nerves.', image: '/images/treatment-herbal-medicine.webp' }
            ],
            contraindications: ['Acute head injury or scalp infection', 'High fever or severe nasal congestion', 'Third trimester of pregnancy'],
            procedureSteps: [
                { step: '01', phase: 'Purva Karma', title: 'Head & Shoulder Massage', detail: 'Gentle warm oil massage over head, neck, and shoulders to release upper body tension.' },
                { step: '02', phase: 'Pradhana Karma', title: 'Continuous Dhara Stream', detail: 'Warm medicated oil is continuously poured over the forehead in an oscillating pattern for 45 minutes.' },
                { step: '03', phase: 'Paschat Karma', title: 'Towel Dry & Herbal Wash', detail: 'Scalp is gently cleansed with herbal kashayam and dried in a draft-free room.' }
            ],
            preparation: ['Wash hair prior to therapy with herbal shampoo', 'Wear comfortable loose cotton clothing'],
            aftercare: ['Keep head covered and protected from wind', 'Avoid washing hair with cold water immediately', 'Avoid screen time or heavy mental strain post-session'],
            expectations: ['Profound mental clarity, calmness, and pleasant sleepiness post-procedure'],
            inclusions: ['Customized medicated thailam (Kheerabala / Chandanadi)', 'Copper Shirodhara apparatus & skilled therapist care'],
            faqs: [
                { question: 'What oil is used for Shirodhara?', answer: 'Medicated thailams like Kheerabala, Chandanadi, or Brahmi oils are chosen based on individual Prakriti.' },
                { question: 'Can Shirodhara treat chronic migraine?', answer: 'Yes, 7 to 14 sessions of Shirodhara significantly reduce frequency and severity of migraine attacks.' }
            ],
            doctorIds: [doctorKrishnakumar._id, doctorPriyanka._id],
            assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
            isFeatured: true,
            status: 'published',
        });
        const txKatiBasti = await Treatment_model_1.default.create({
            title: 'Kati Basti (Lumbar Oil Pooling Therapy)',
            slug: 'kati-basti',
            category: 'Basti',
            malayalam: 'കടിവസ്തി',
            badge: 'Spine & Sciatica Special',
            iconType: 'basti',
            shortDescription: 'A specialized localized treatment where warm medicated oil is retained inside a dam on the lower back to deeply nourish lumbar discs and relieve nerve pain.',
            fullDescription: 'Kati Basti is an effective localized Ayurvedic therapy for lumbosacral spinal ailments. A dam made of herbal black gram dough is positioned securely over the lumbosacral region of the spine, and warm herbal thailam (such as Sahacharadi or Mahanarayana Thailam) is poured into the reservoir and maintained at a constant temperature.\n\nThe deep thermal penetration of herbal oil lubricates the intervertebral discs, reverses disc degeneration, reduces nerve root compression in Sciatica, and strengthens lumbar spinal ligaments.',
            coverImage: '/images/treatment-kati-vasti.webp',
            galleryImages: ['/images/treatment-kati-vasti.webp', '/images/opt_spine_joint.jpg'],
            durationMinutes: 45,
            recommendedDays: 7,
            indications: [
                { title: 'Sciatica & Disc Bulge', subtitle: 'Relieves nerve pinching and lower limb radiation' },
                { title: 'Lumbar Spondylosis', subtitle: 'Nourishes dry, degenerated intervertebral discs' },
                { title: 'Chronic Lower Back Pain', subtitle: 'Strengthens back muscles and sacral ligaments' }
            ],
            benefits: [
                { title: 'Deep Lumbar Disc Lubrication', text: 'Restores intervertebral hydration and disc height.', image: '/images/treatment-kati-vasti.webp' },
                { title: 'Nerve Root Compression Relief', text: 'Subdues Sciatic nerve irritation and burning sensations.', image: '/images/opt_spine_joint.jpg' }
            ],
            contraindications: ['Open spinal wounds or skin infection', 'High systemic fever'],
            procedureSteps: [
                { step: '01', phase: 'Dough Ring Placement', title: 'Constructing Reservoir', detail: 'Black gram flour dough ring is leak-proofed over the lumbosacral region.' },
                { step: '02', phase: 'Oil Pooling', title: 'Warm Thailam Reservoir', detail: 'Warm medicated thailam is poured into the ring and refreshed continuously for 35 minutes.' },
                { step: '03', phase: 'Massage', title: 'Post-Basti Gentle Massage', detail: 'Dough is removed and lower back is gently massaged followed by warm steam fomentation.' }
            ],
            preparation: ['Empty bladder prior to treatment', 'Wear loose pants or hospital gown'],
            aftercare: ['Avoid heavy lifting or sudden bending', 'Keep lower back warm and protected from cold drafts'],
            expectations: ['Marked reduction in lower back stiffness and improved bending ability'],
            inclusions: ['Medicated Dhanwantharam / Sahacharadi oil', 'Herbal dough ring & warm fomentation'],
            faqs: [
                { question: 'Is Kati Basti painful?', answer: 'No, Kati Basti is a soothing, warm, and deeply relaxing procedure.' }
            ],
            doctorIds: [doctorKrishnakumar._id],
            assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
            isFeatured: true,
            status: 'published',
        });
        const txAbhyangam = await Treatment_model_1.default.create({
            title: 'Abhyangam (Full Body Synchronized Massage)',
            slug: 'abhyangam',
            category: 'Panchakarma',
            malayalam: 'അഭ്യംഗം',
            badge: 'Classical Body Detox',
            iconType: 'panchakarma',
            shortDescription: 'Full body warm herbal oil massage performed in 7 classical postures to boost blood circulation, flush toxins, and relieve neuromuscular stress.',
            fullDescription: 'Abhyangam is the foundation of classical Panchakarma care. Warm medicated thailam tailored to the patient’s dosha is rhythmically massaged into the body in seven classical postures by two trained therapists working in synchronization.\n\nAbhyangam deeply saturates the skin and muscular tissue (Dhatu), promoting lymphatic drainage, releasing joint stiffness, and delaying premature aging.',
            coverImage: '/images/treatment-panchakarma.webp',
            galleryImages: ['/images/treatment-panchakarma.webp'],
            durationMinutes: 60,
            recommendedDays: 7,
            indications: [
                { title: 'General Body Fatigue & Stress', subtitle: 'Rejuvenates tired muscles and flushes lactic acid' },
                { title: 'Vata Imbalance & Joint Stiffness', subtitle: 'Lubricates joints and improves mobility' }
            ],
            benefits: [
                { title: 'Flushes Neuromuscular Toxins', text: 'Improves blood and lymphatic circulation throughout body tissues.', image: '/images/treatment-panchakarma.webp' },
                { title: 'Enhances Skin Rejuvenation', text: 'Nourishes dry skin and improves skin tone.', image: '/images/treatment-herbal-medicine.webp' }
            ],
            procedureSteps: [
                { step: '01', phase: 'Seven Posture Abhyanga', title: 'Synchronized Massage', detail: 'Warm medicated oil is massaged rhythmically over head to toe in 7 postures.' },
                { step: '02', phase: 'Herbal Swedana', title: 'Steam Chamber Bath', detail: 'Gentle steam session to open sweat pores and drive oil nutrients deeper.' }
            ],
            doctorIds: [doctorKrishnakumar._id, doctorPriyanka._id],
            assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
            isFeatured: true,
            status: 'published',
        });
        const txNjavarakizhi = await Treatment_model_1.default.create({
            title: 'Njavarakizhi (Rice Bolus Rejuvenation Fomentation)',
            slug: 'njavarakizhi',
            category: 'Kizhi',
            malayalam: 'ഞവരക്കിഴി',
            badge: 'Neuromuscular Rejuvenation',
            iconType: 'kizhi',
            shortDescription: 'Nourishing fomentation using boluses filled with special Njavara rice cooked in milk and herbal decoctions for muscle wasting and weakness.',
            fullDescription: 'Njavarakizhi (Shashtika Sali Pinda Sweda) is a luxury Kerala Ayurvedic therapy where medicinal Njavara rice is cooked in cow milk and Kurunthotti herbal decoction. The warm rice boluses are rhythmically massaged over the entire body.\n\nIt is exceptionally effective for muscle dystrophy, paralytic rehabilitation, joint degeneration, and skin polishing.',
            coverImage: '/images/treatment-njavarakizhi.webp',
            galleryImages: ['/images/treatment-njavarakizhi.webp'],
            durationMinutes: 60,
            recommendedDays: 14,
            benefits: [
                { title: 'Rebuilds Muscle Tone', text: 'Nourishes emaciated muscles and restores motor strength.', image: '/images/treatment-njavarakizhi.webp' }
            ],
            doctorIds: [doctorKrishnakumar._id, doctorRoopasree._id],
            assignedBranchIds: [kattakadaBranch._id],
            isFeatured: true,
            status: 'published',
        });
        const txJanuBasti = await Treatment_model_1.default.create({
            title: 'Janu Basti (Knee Joint Reservoir Therapy)',
            slug: 'janu-basti',
            category: 'Basti',
            malayalam: 'ജാനുവസ്തി',
            badge: 'Joint Special',
            iconType: 'basti',
            shortDescription: 'Warm medicated oil pool over the knee caps for osteoarthritis and joint cartilage degeneration.',
            fullDescription: 'Janu Basti is a specialized localized oil pooling therapy applied directly over the knee joints to rebuild knee cartilage and synovial fluid.',
            coverImage: '/images/opt_spine_joint.jpg',
            durationMinutes: 40,
            recommendedDays: 7,
            benefits: [
                { title: 'Rebuilds Synovial Fluid', text: 'Reduces joint friction and pain during walking.', image: '/images/opt_spine_joint.jpg' }
            ],
            doctorIds: [doctorVinaya._id],
            assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
            isFeatured: false,
            status: 'published',
        });
        // ==========================================
        // 6. ALL CARE PACKAGES (12 AUTHENTIC PACKAGES)
        // ==========================================
        console.log('6. Seeding All Authentic Susrutha Care Packages...');
        const pkgLowBack = await CarePackage_model_1.CarePackage.create({
            title: 'Low Back Pain & Sciatica Care Package',
            slug: 'low-back-pain-care-package',
            subtitle: 'Spine & Sciatica Non-Surgical Clinical Protocol',
            durationDays: 7,
            durationOptions: [
                { days: 7, price: 14000, label: '7 Days Intensive Care' },
                { days: 14, price: 26000, label: '14 Days Full Rehabilitation' }
            ],
            assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
            overview: 'Specialized spine therapy package combining Kati Basti, Elakizhi, Abhyangam, and Vasti enemas for disc prolapse, lumbar spondylosis, and sciatica.',
            icon: 'activity',
            meta: '7 Days Intensive',
            badge: 'Spine Special',
            highlights: ['Daily Kati Basti Oil Reservoir', 'Elakizhi Herbal Leaf Fomentation', 'Physiotherapy & Spine Yoga', 'Vata-Hara Internal Kashayams'],
            inclusions: ['All treatment procedures', 'Internal medicines', 'Doctor consultations', 'Inpatient stay'],
            exclusions: ['X-ray / MRI diagnostic costs'],
            targetAilments: ['Lumbar Spondylosis', 'Sciatica Pain', 'Disc Bulge', 'Lumbago'],
            accommodationTypes: ['General Ward', 'Private AC Room'],
            image: '/images/opt_spine_joint.jpg',
            galleryImages: ['/images/opt_spine_joint.jpg'],
            price: 14000,
            isFeatured: true,
            sortOrder: 1,
            status: 'ACTIVE',
        });
        const pkgPanchakarma = await CarePackage_model_1.CarePackage.create({
            title: 'Full Body Panchakarma Rejuvenation Package',
            slug: 'rejuvenation-package',
            subtitle: 'Authentic 5-Fold Detox & Immuno-Booster Protocol',
            durationDays: 14,
            durationOptions: [
                { days: 7, price: 18000, label: '7 Days Detox' },
                { days: 14, price: 35000, label: '14 Days Full Rasayana' }
            ],
            assignedBranchIds: [kattakadaBranch._id],
            overview: 'Revitalizing Panchakarma package designed to purge cellular waste, boost immunity, delay aging, and restore optimal digestive and cellular vitality.',
            icon: 'sparkles',
            meta: '7 to 14 Days IP',
            badge: 'Best Seller',
            highlights: ['Full Body Synchronized Abhyanga', 'Shirodhara & Steam Bath', 'Virechana Body Purge', 'Customized Pathya Diet'],
            inclusions: ['Panchakarma therapies', 'Full board accommodation', 'All internal herbal medicines', 'Doctor consultations'],
            exclusions: ['Personal laundry', 'Special diagnostic tests'],
            targetAilments: ['General fatigue', 'Low immunity', 'Premature aging', 'Metabolic sluggishness'],
            accommodationTypes: ['Private Deluxe Room', 'Executive Suite'],
            image: '/images/treatment-panchakarma.webp',
            galleryImages: ['/images/treatment-panchakarma.webp'],
            price: 35000,
            isFeatured: true,
            sortOrder: 2,
            status: 'ACTIVE',
        });
        const pkgAnoRectal = await CarePackage_model_1.CarePackage.create({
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
            accommodationTypes: ['General Ward', 'Private AC Room'],
            image: '/uploads/dept_ano.webp',
            galleryImages: ['/uploads/dept_ano.webp'],
            price: 12500,
            isFeatured: true,
            sortOrder: 3,
            status: 'ACTIVE',
        });
        const pkgPostNatal = await CarePackage_model_1.CarePackage.create({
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
            sortOrder: 4,
            status: 'ACTIVE',
        });
        // ==========================================
        // 7. ALL CONDITIONS TREATED (12 CONDITIONS)
        // ==========================================
        console.log('7. Seeding All Authentic Conditions Treated with Full CMS Fields...');
        await Condition_model_1.default.create([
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
                    'Difficulty bending forward or turning head comfortably'
                ],
                reviewerName: 'Dr. Krishnakumar K.',
                reviewerTitle: 'Chief Physician & Managing Director, BAMS, MD (Ayurveda)',
                recommendedTreatmentIds: [txElakizhi._id, txKatiBasti._id, txShirodhara._id],
                recommendedPackageIds: [pkgLowBack._id],
                specialistDoctorIds: [doctorKrishnakumar._id, doctorSasidharan._id],
                assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
                faqs: [
                    { question: 'Can Spondylosis be cured without surgery?', answer: 'Yes, authentic Ayurvedic Panchakarma therapies like Kati Basti and Elakizhi effectively relieve nerve compression and rebuild spinal disc health without surgery.' },
                    { question: 'How long is the inpatient admission for Spondylosis treatment?', answer: 'A standard admission ranges from 7 to 14 days for optimal recovery.' }
                ],
                coverImage: '/images/opt_spine_joint.jpg',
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
                    'Agonizing difficulty when standing up or walking'
                ],
                reviewerName: 'Dr. Krishnakumar K.',
                reviewerTitle: 'Chief Physician & Managing Director, BAMS, MD (Ayurveda)',
                recommendedTreatmentIds: [txKatiBasti._id, txElakizhi._id],
                recommendedPackageIds: [pkgLowBack._id],
                specialistDoctorIds: [doctorKrishnakumar._id],
                assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
                faqs: [
                    { question: 'How quickly does Sciatica pain reduce with Ayurvedic care?', answer: 'Most patients feel noticeable relief within 3 to 5 days of Kati Basti and Elakizhi treatments.' }
                ],
                coverImage: '/images/opt_spine_joint.jpg',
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
                    'Morning exhaustion, irritability, and lack of focus'
                ],
                reviewerName: 'Dr. Krishnakumar K.',
                reviewerTitle: 'Chief Physician & Managing Director, BAMS, MD (Ayurveda)',
                recommendedTreatmentIds: [txShirodhara._id, txAbhyangam._id],
                recommendedPackageIds: [pkgPanchakarma._id],
                specialistDoctorIds: [doctorKrishnakumar._id, doctorPriyanka._id],
                assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
                faqs: [
                    { question: 'Is Shirodhara effective for sleeping pill dependency?', answer: 'Yes, Shirodhara helps naturally regulate sleep hormones so patients can reduce sleeping pill dependency safely under doctor supervision.' }
                ],
                coverImage: '/images/treatment-sirodhara.webp',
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
                    'Loss of coordination and gait instability'
                ],
                reviewerName: 'Dr. Krishnakumar K.',
                reviewerTitle: 'Chief Physician & Managing Director, BAMS, MD (Ayurveda)',
                recommendedTreatmentIds: [txNjavarakizhi._id, txShirodhara._id],
                recommendedPackageIds: [pkgPanchakarma._id],
                specialistDoctorIds: [doctorKrishnakumar._id, doctorRoopasree._id],
                assignedBranchIds: [kattakadaBranch._id],
                coverImage: '/images/treatment-njavarakizhi.webp',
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
                    'Chronic body fatigue and low-grade systemic fever'
                ],
                reviewerName: 'Dr. Krishnakumar K.',
                reviewerTitle: 'Chief Physician & Managing Director, BAMS, MD (Ayurveda)',
                recommendedTreatmentIds: [txElakizhi._id, txAbhyangam._id],
                recommendedPackageIds: [pkgLowBack._id],
                specialistDoctorIds: [doctorVinaya._id, doctorKrishnakumar._id],
                assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
                coverImage: '/images/treatment-herbal-medicine.webp',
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
                    'Multiple immature ovarian follicles on ultrasound',
                    'Stubborn weight gain and insulin resistance'
                ],
                reviewerName: 'Dr. Sreeja Krishna S.',
                reviewerTitle: 'Senior Consultant Physician & Director, BAMS, MS (Ayurveda)',
                recommendedTreatmentIds: [txAbhyangam._id],
                recommendedPackageIds: [pkgPostNatal._id],
                specialistDoctorIds: [doctorSreeja._id, doctorPriyanka._id],
                assignedBranchIds: [kattakadaBranch._id, kowdiarBranch._id],
                coverImage: '/images/banner_holistic_health.jpg',
                isFeatured: true,
                sortOrder: 6,
                status: 'published',
            }
        ]);
        // ==========================================
        // 8. INFRASTRUCTURE & FACILITIES
        // ==========================================
        console.log('8. Seeding Authentic Hospital Infrastructure...');
        await Infrastructure_model_1.Infrastructure.create([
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
            }
        ]);
        // ==========================================
        // 9. ECOSYSTEM & AFFILIATIONS
        // ==========================================
        console.log('9. Seeding Susrutha Ecosystem & Affiliations...');
        await Ecosystem_model_1.default.create([
            {
                title: 'ASOTRA Healthcare Inc. & Research Partnership',
                slug: 'asotra-healthcare-research',
                pillarType: 'Research Wing',
                tagline: 'Bridging Ayurvedic Therapeutics with Evidence-Based Science',
                description: 'Strategic international research collaboration with Dr. Satish Asotra to bridge Ayurvedic clinical treatments with global evidence-based standards.',
                coverImage: '/uploads/pub_asotra.webp',
                status: 'published',
            }
        ]);
        await Affiliation_model_1.default.create([
            {
                title: 'Government Ayurveda Medical College Thiruvananthapuram',
                name: 'Government Ayurveda Medical College Thiruvananthapuram',
                category: 'ACADEMIC',
                logoUrl: '/uploads/aff_gac.webp',
                description: 'Academic legacy and alumni connection through Prof. Dr. Krishnankutty Nair (Late HOD Panchakarma).',
                websiteUrl: 'https://gactvm.kerala.gov.in',
                sortOrder: 1,
                status: 'ACTIVE',
            }
        ]);
        console.log('===================================================');
        console.log('PRODUCTION SEED COMPLETE! All site data seeded cleanly.');
        console.log('===================================================');
        process.exit(0);
    }
    catch (error) {
        console.error('CRITICAL SEEDING ERROR:', error);
        process.exit(1);
    }
}
seedProductionDatabase();
