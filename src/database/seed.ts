import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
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

async function seedCleanDatabase() {
  try {
    console.log('Connecting to MongoDB database at:', MONGODB_URI);
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB successfully.\n');

    // ==========================================
    // 1. DELETE EVERY MODEL'S DATA (COMPLETE WIPE)
    // ==========================================
    console.log('--- PURGING ALL COLLECTIONS ---');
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
    console.log('✓ All 22 collections wiped clean.\n');

    // ==========================================
    // 2. SEED SYSTEM ROLES
    // ==========================================
    console.log('--- SEEDING SYSTEM ROLES ---');
    const superAdminRole = await Role.create({
      name: 'SUPER_ADMIN',
      displayName: 'Super Administrator',
      description: 'Unrestricted full access across all hospital branches, CMS content, and system settings.',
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
    console.log('✓ System roles created (SUPER_ADMIN, BRANCH_ADMIN, DOCTOR, CONTENT_MANAGER).\n');

    // ==========================================
    // 3. SEED SUPER ADMIN USER
    // ==========================================
    console.log('--- SEEDING SUPER ADMIN USER ---');
    const passwordHash = await bcrypt.hash('SusruthaAdmin2026!', 10);
    const superAdmin = await User.create({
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
    await Setting.create([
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

    await mongoose.disconnect();
    process.exit(0);
  } catch (error: any) {
    console.error('Error during database reset and seeding:', error.message);
    process.exit(1);
  }
}

seedCleanDatabase();
