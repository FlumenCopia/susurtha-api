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
async function seedSuperAdminOnly() {
    try {
        console.log('Connecting to MongoDB database...');
        await mongoose_1.default.connect(MONGODB_URI);
        console.log('Connected to MongoDB successfully.');
        console.log('Purging all existing collections in database...');
        await User_model_1.User.deleteMany({});
        await Role_model_1.Role.deleteMany({});
        await Branch_model_1.Branch.deleteMany({});
        await Doctor_model_1.Doctor.deleteMany({});
        await Department_model_1.Department.deleteMany({});
        await Appointment_model_1.Appointment.deleteMany({});
        await CarePackage_model_1.CarePackage.deleteMany({});
        await Infrastructure_model_1.Infrastructure.deleteMany({});
        await Blog_model_1.Blog.deleteMany({});
        await Lead_model_1.Lead.deleteMany({});
        await Setting_model_1.Setting.deleteMany({});
        await Condition_model_1.default.deleteMany({});
        await Treatment_model_1.default.deleteMany({});
        await Ecosystem_model_1.default.deleteMany({});
        await NewsEvent_model_1.default.deleteMany({});
        await Video_model_1.default.deleteMany({});
        await GalleryAlbum_model_1.default.deleteMany({});
        await Affiliation_model_1.default.deleteMany({});
        await MediaFile_model_1.default.deleteMany({});
        await AuditLog_model_1.default.deleteMany({});
        await FAQ_model_1.FAQ.deleteMany({});
        await Testimonial_model_1.Testimonial.deleteMany({});
        console.log('Seeding Super Admin Role...');
        const superAdminRole = await Role_model_1.Role.create({
            name: 'SUPER_ADMIN',
            displayName: 'Super Administrator',
            description: 'Unrestricted full access across all hospital branches, CMS content, and system settings.',
            permissions: ['*'],
            isSystem: true,
            status: 'ACTIVE',
        });
        console.log('Seeding Super Admin User...');
        const passwordHash = await bcryptjs_1.default.hash('SusruthaAdmin2026!', 10);
        await User_model_1.User.create({
            name: 'Susrutha Super Admin',
            email: 'admin@susruthaayurveda.com',
            phone: '+91 96566 56736',
            passwordHash,
            roleId: superAdminRole._id,
            branchScope: 'GLOBAL',
            assignedBranchIds: [],
            status: 'ACTIVE',
        });
        console.log('Seeding Default Global Settings...');
        await Setting_model_1.Setting.create([
            {
                key: 'GENERAL_SETTINGS',
                value: {
                    hospitalName: 'SUSRUTHA Ayurvedhik Hospital',
                    tagline: 'Research-backed authentic Kerala Ayurveda hospital campus',
                    foundedYear: 1986,
                    lineageYear: 1970,
                    emergencyHotline: '+91 96566 56736',
                    whatsappNumber: '+91 96566 56736',
                    mainEmail: 'info@susruthaayurveda.com',
                },
                description: 'Hospital name, tagline, hotline, and contact info',
                isSystem: true,
            },
            {
                key: 'ANNOUNCEMENT_BAR',
                value: {
                    text: 'Authentic Kerala Panchakarma Admissions Open',
                    link: '/packages',
                    isEnabled: true,
                },
                description: 'Top header announcement banner text and link',
                isSystem: true,
            },
        ]);
        console.log('=====================================================');
        console.log('DATABASE WIPED AND ONLY SUPER ADMIN DATA SEEDED!');
        console.log('Super Admin Email: admin@susruthaayurveda.com');
        console.log('Super Admin Password: SusruthaAdmin2026!');
        console.log('=====================================================');
        process.exit(0);
    }
    catch (error) {
        console.error('Error seeding super admin database:', error);
        process.exit(1);
    }
}
seedSuperAdminOnly();
