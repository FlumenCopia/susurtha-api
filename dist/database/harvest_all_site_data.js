"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const https_1 = __importDefault(require("https"));
const sharp_1 = __importDefault(require("sharp"));
const assetsToHarvest = [
    // Logos & Favicons
    { url: 'https://susruthaayurveda.com/images/logo.png', baseName: 'susrutha-logo' },
    { url: 'https://susruthaayurveda.com/images/favicon.png', baseName: 'favicon' },
    { url: 'https://susruthaayurveda.com/images/trust-logo.png', baseName: 'trust_logo' },
    { url: 'https://susruthaayurveda.com/images/pharma-logo.png', baseName: 'pharma_logo' },
    // Banners & Sliders
    { url: 'https://susruthaayurveda.com/images/slider/slider_1.jpg', baseName: 'slider_1' },
    { url: 'https://susruthaayurveda.com/images/slider/slider_2.jpg', baseName: 'slider_2' },
    { url: 'https://susruthaayurveda.com/images/slider/slider_5.jpg', baseName: 'slider_5' },
    { url: 'https://susruthaayurveda.com/images/slider/slider_6.jpg', baseName: 'slider_6' },
    { url: 'https://susruthaayurveda.com/images/home/slider_nursing.jpg', baseName: 'slider_nursing' },
    { url: 'https://susruthaayurveda.com/images/home/ayur_nutri.jpg', baseName: 'ayur_nutri' },
    { url: 'https://susruthaayurveda.com/images/home/yoga.jpg', baseName: 'home_yoga' },
    { url: 'https://susruthaayurveda.com/images/banner-1.jpg', baseName: 'banner_welcome' },
    { url: 'https://susruthaayurveda.com/images/slider/inner-banner01.jpg', baseName: 'inner_banner01' },
    // Departments & Specialties
    { url: 'https://susruthaayurveda.com/images/department/joint.jpg', baseName: 'dept_joint' },
    { url: 'https://susruthaayurveda.com/images/department/stroke.jpg', baseName: 'dept_stroke' },
    { url: 'https://susruthaayurveda.com/images/department/rheumatology.jpg', baseName: 'dept_rheumatology' },
    { url: 'https://susruthaayurveda.com/images/department/fertilization.jpg', baseName: 'dept_fertilization' },
    { url: 'https://susruthaayurveda.com/images/department/pancakaram.jpg', baseName: 'dept_panchakarma' },
    { url: 'https://susruthaayurveda.com/images/department/general.jpg', baseName: 'dept_general' },
    { url: 'https://susruthaayurveda.com/images/department/kaya.jpg', baseName: 'dept_kaya' },
    { url: 'https://susruthaayurveda.com/images/department/pra.jpg', baseName: 'dept_pra' },
    { url: 'https://susruthaayurveda.com/images/department/ano.jpg', baseName: 'dept_ano' },
    // Doctor Profiles
    { url: 'https://susruthaayurveda.com/images/about/dr-krishnakumar.jpg', baseName: 'dr_krishnakumar' },
    { url: 'https://susruthaayurveda.com/images/about/dr-sreejakrishna.jpg', baseName: 'dr_sreeja_krishna' },
    { url: 'https://susruthaayurveda.com/images/about/dr-priyanka.jpg', baseName: 'dr_priyanka' },
    { url: 'https://susruthaayurveda.com/images/about/doctor-avathar.jpg', baseName: 'dr_sasidharan' },
    { url: 'https://susruthaayurveda.com/images/about/dr-vinaya-babu.jpg', baseName: 'dr_vinaya_babu' },
    { url: 'https://susruthaayurveda.com/images/about/dr-roopasree.jpg', baseName: 'dr_roopasree' },
    { url: 'https://susruthaayurveda.com/images/about/dr-k-kaveri.jpg', baseName: 'dr_kaveri' },
    { url: 'https://susruthaayurveda.com/images/about/dr-nithya.jpg', baseName: 'dr_nithya' },
    { url: 'https://susruthaayurveda.com/images/about/team.jpg', baseName: 'doctors_team' },
    // Facilities & Hospital Photos
    { url: 'https://susruthaayurveda.com/images/gallery/room2.jpg', baseName: 'facility_room2' },
    { url: 'https://susruthaayurveda.com/images/gallery/fac.jpg', baseName: 'facility_fac' },
    { url: 'https://susruthaayurveda.com/images/gallery/opt.jpg', baseName: 'facility_opt' },
    { url: 'https://susruthaayurveda.com/images/gallery/tear3.jpg', baseName: 'facility_tear3' },
    { url: 'https://susruthaayurveda.com/images/gallery/yoga.jpg', baseName: 'facility_yoga' },
    { url: 'https://susruthaayurveda.com/images/about/about.jpg', baseName: 'about_hospital' },
    { url: 'https://susruthaayurveda.com/images/about/health.jpg', baseName: 'about_health1' },
    { url: 'https://susruthaayurveda.com/images/about/health2.jpg', baseName: 'about_health2' },
    // Resort & Villa Photos
    { url: 'https://susruthaayurveda.com/images/ayurvilla/room1.jpg', baseName: 'resort_room1' },
    { url: 'https://susruthaayurveda.com/images/ayurvilla/room2.jpg', baseName: 'resort_room2' },
    { url: 'https://susruthaayurveda.com/images/ayurvilla/room3.jpg', baseName: 'resort_room3' },
    { url: 'https://susruthaayurveda.com/images/ayurvilla/room4.jpg', baseName: 'resort_room4' },
    { url: 'https://susruthaayurveda.com/images/ayurvilla/room5.jpg', baseName: 'resort_room5' },
    { url: 'https://susruthaayurveda.com/images/ayurvilla/room-s1.jpg', baseName: 'resort_room_s1' },
    { url: 'https://susruthaayurveda.com/images/ayurvilla/room-s2.jpg', baseName: 'resort_room_s2' },
    { url: 'https://susruthaayurveda.com/images/ayurvilla/room-s3.jpg', baseName: 'resort_room_s3' },
    { url: 'https://susruthaayurveda.com/images/ayurvilla/room-s4.jpg', baseName: 'resort_room_s4' },
    { url: 'https://susruthaayurveda.com/images/ayurvilla/room-s5.jpg', baseName: 'resort_room_s5' },
    { url: 'https://susruthaayurveda.com/images/ayurvilla/villa1.jpg', baseName: 'resort_villa1' },
    { url: 'https://susruthaayurveda.com/images/ayurvilla/villa3.jpg', baseName: 'resort_villa3' },
    // Publications & Press Clips
    { url: 'https://susruthaayurveda.com/images/publications/2020-apr.jpg', baseName: 'pub_2020_apr' },
    { url: 'https://susruthaayurveda.com/images/publications/2020-jan.jpg', baseName: 'pub_2020_jan' },
    { url: 'https://susruthaayurveda.com/images/publications/2019-oct.jpg', baseName: 'pub_2019_oct' },
    { url: 'https://susruthaayurveda.com/images/publications/2018-nov.jpg', baseName: 'pub_2018_nov' },
    { url: 'https://susruthaayurveda.com/images/asotra.jpg', baseName: 'pub_asotra' },
    // Direct MP4 Video
    { url: 'https://susruthaayurveda.com/video/video.mp4', baseName: 'video_hospital', isRawFile: true }
];
// Kowdiar Gallery Photos 01 through 36
for (let i = 1; i <= 36; i++) {
    const numStr = i < 10 ? `0${i}` : `${i}`;
    assetsToHarvest.push({
        url: `https://susruthaayurveda.com/images/kowdiar/${numStr}-large.jpg`,
        baseName: `kowdiar_gallery_${numStr}`
    });
}
const apiUploadsDir = path_1.default.join(process.cwd(), 'uploads');
const webPublicUploadsDir = path_1.default.resolve(process.cwd(), '../susrutha-web/frontend/public/uploads');
const adminPublicUploadsDir = path_1.default.resolve(process.cwd(), '../susrutha-admin-ui/public/uploads');
for (const dir of [apiUploadsDir, webPublicUploadsDir, adminPublicUploadsDir]) {
    if (!fs_1.default.existsSync(dir))
        fs_1.default.mkdirSync(dir, { recursive: true });
}
function downloadBuffer(url) {
    return new Promise((resolve) => {
        https_1.default.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
            if (res.statusCode !== 200)
                return resolve(null);
            const chunks = [];
            res.on('data', (chunk) => chunks.push(chunk));
            res.on('end', () => resolve(Buffer.concat(chunks)));
        }).on('error', (err) => {
            console.error(`Error fetching ${url}:`, err.message);
            resolve(null);
        });
    });
}
async function harvestAll() {
    console.log(`Starting harvest of ${assetsToHarvest.length} authentic assets from susruthaayurveda.com...`);
    let countSuccess = 0;
    for (const item of assetsToHarvest) {
        process.stdout.write(`Fetching ${item.baseName}... `);
        const buffer = await downloadBuffer(item.url);
        if (!buffer || buffer.length === 0) {
            console.log(`❌ Failed or empty.`);
            continue;
        }
        if (item.isRawFile || item.url.endsWith('.mp4')) {
            const videoFilename = `${item.baseName}.mp4`;
            fs_1.default.writeFileSync(path_1.default.join(apiUploadsDir, videoFilename), buffer);
            fs_1.default.writeFileSync(path_1.default.join(webPublicUploadsDir, videoFilename), buffer);
            fs_1.default.writeFileSync(path_1.default.join(adminPublicUploadsDir, videoFilename), buffer);
            console.log(`✓ Saved MP4 (${Math.round(buffer.length / 1024 / 1024 * 10) / 10} MB)`);
            countSuccess++;
        }
        else {
            try {
                const webpBuffer = await (0, sharp_1.default)(buffer)
                    .resize(1920, 1920, { fit: 'inside', withoutEnlargement: true })
                    .webp({ quality: 82, effort: 4 })
                    .toBuffer();
                const webpFilename = `${item.baseName}.webp`;
                fs_1.default.writeFileSync(path_1.default.join(apiUploadsDir, webpFilename), webpBuffer);
                fs_1.default.writeFileSync(path_1.default.join(webPublicUploadsDir, webpFilename), webpBuffer);
                fs_1.default.writeFileSync(path_1.default.join(adminPublicUploadsDir, webpFilename), webpBuffer);
                console.log(`✓ WebP Compressed (${Math.round(buffer.length / 1024)}KB -> ${Math.round(webpBuffer.length / 1024)}KB)`);
                countSuccess++;
            }
            catch (err) {
                console.error(`Failed sharp conversion for ${item.baseName}:`, err.message);
            }
        }
    }
    console.log(`\nHarvesting completed! Successfully saved ${countSuccess}/${assetsToHarvest.length} assets.`);
}
harvestAll();
