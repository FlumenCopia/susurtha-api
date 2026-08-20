import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from './src/models/User.model';
import { Role } from './src/models/Role.model';
import { Branch } from './src/models/Branch.model';
import { Doctor } from './src/models/Doctor.model';
import { Department } from './src/models/Department.model';
import { Appointment } from './src/models/Appointment.model';
import { CarePackage } from './src/models/CarePackage.model';
import { Infrastructure } from './src/models/Infrastructure.model';
import { Blog } from './src/models/Blog.model';
import { Lead } from './src/models/Lead.model';
import { Setting } from './src/models/Setting.model';
import Condition from './src/models/Condition.model';
import Treatment from './src/models/Treatment.model';
import Ecosystem from './src/models/Ecosystem.model';
import NewsEvent from './src/models/NewsEvent.model';
import Video from './src/models/Video.model';
import GalleryAlbum from './src/models/GalleryAlbum.model';
import Affiliation from './src/models/Affiliation.model';
import MediaFile from './src/models/MediaFile.model';
import AuditLog from './src/models/AuditLog.model';
import { FAQ } from './src/models/FAQ.model';
import { Testimonial } from './src/models/Testimonial.model';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/susrutha_db';

async function verifyCounts() {
  await mongoose.connect(MONGODB_URI);
  console.log('\n=== DATABASE COLLECTION COUNTS VERIFICATION ===\n');

  const models = [
    { name: 'Branches', model: Branch },
    { name: 'Departments', model: Department },
    { name: 'Doctors', model: Doctor },
    { name: 'Treatments', model: Treatment },
    { name: 'Conditions', model: Condition },
    { name: 'CarePackages', model: CarePackage },
    { name: 'Infrastructure', model: Infrastructure },
    { name: 'Ecosystem', model: Ecosystem },
    { name: 'Affiliations', model: Affiliation },
    { name: 'Blogs', model: Blog },
    { name: 'FAQs', model: FAQ },
    { name: 'Testimonials', model: Testimonial },
    { name: 'NewsEvents', model: NewsEvent },
    { name: 'Videos', model: Video },
    { name: 'GalleryAlbums', model: GalleryAlbum },
    { name: 'MediaFiles', model: MediaFile },
    { name: 'Settings', model: Setting },
    { name: 'Appointments', model: Appointment },
    { name: 'Leads', model: Lead },
    { name: 'AuditLogs', model: AuditLog },
    { name: 'Users', model: User },
    { name: 'Roles', model: Role },
  ];

  for (const item of models) {
    const count = await item.model.countDocuments({});
    console.log(`${item.name.padEnd(20)} : ${count} items`);
  }

  console.log('\n===============================================\n');
  process.exit(0);
}

verifyCounts();
