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
async function seedCleanDatabase() {
    try {
        console.log('Connecting to MongoDB database at:', MONGODB_URI);
        await mongoose_1.default.connect(MONGODB_URI);
        console.log('Connected to MongoDB successfully.\n');
        // ==========================================
        // 1. DELETE EVERY MODEL'S DATA (COMPLETE WIPE)
        // ==========================================
        console.log('--- PURGING ALL COLLECTIONS ---');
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
        console.log('✓ All 22 collections wiped clean.\n');
        // ==========================================
        // 2. SEED SYSTEM ROLES
        // ==========================================
        console.log('--- SEEDING SYSTEM ROLES ---');
        const superAdminRole = await Role_model_1.Role.create({
            name: 'SUPER_ADMIN',
            displayName: 'Super Administrator',
            description: 'Unrestricted full access across all hospital branches, CMS content, and system settings.',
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
        console.log('✓ System roles created (SUPER_ADMIN, BRANCH_ADMIN, DOCTOR, CONTENT_MANAGER).\n');
        // ==========================================
        // 3. SEED SUPER ADMIN USER
        // ==========================================
        console.log('--- SEEDING SUPER ADMIN USER ---');
        const passwordHash = await bcryptjs_1.default.hash('SusruthaAdmin2026!', 10);
        const superAdmin = await User_model_1.User.create({
            name: 'Susrutha Super Admin',
            email: 'admin@susruthaayurveda.com',
            phone: '+91 9656656736',
            passwordHash,
            roleId: superAdminRole._id,
            assignedBranchIds: [],
            status: 'ACTIVE',
        });
        console.log(`✓ Super Admin created: ${superAdmin.email}\n`);
        // ==========================================
        // 4. SEED BASIC GENERAL SETTINGS
        // ==========================================
        console.log('--- SEEDING GENERAL SETTINGS ---');
        await Setting_model_1.Setting.create([
            {
                key: 'GENERAL_SETTINGS',
                value: {
                    hospitalName: 'SUSRUTHA Ayurvedic Hospital',
                    tagline: 'Research-backed authentic Kerala Ayurveda hospital campus',
                    foundedYear: 1986,
                    emergencyHotline: '+91 96566 56736',
                    whatsappNumber: '+91 96566 56736',
                    mainEmail: 'info@susruthaayurveda.com',
                },
                description: 'Hospital name, hotline, and contact info',
                isSystem: true,
            },
            {
                key: 'ANNOUNCEMENT_BAR',
                value: {
                    text: 'Authentic Kerala Panchakarma Admissions Open',
                    link: '/appointment',
                    isEnabled: true,
                },
                description: 'Top header announcement banner',
                isSystem: true,
            },
        ]);
        console.log('✓ Essential system settings initialized.\n');
        console.log('=====================================================');
        console.log('DATABASE READY: ALL DUMMY DATA DELETED.');
        console.log('ONLY SUPER ADMIN AND SYSTEM ROLES EXIST.');
        console.log('Email   : admin@susruthaayurveda.com');
        console.log('Password: SusruthaAdmin2026!');
        console.log('=====================================================');
        await mongoose_1.default.disconnect();
        process.exit(0);
    }
    catch (error) {
        console.error('Error during database reset and seeding:', error.message);
        process.exit(1);
    }
}
seedCleanDatabase();
