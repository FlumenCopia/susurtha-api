"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const https_1 = __importDefault(require("https"));
const sharp_1 = __importDefault(require("sharp"));
const imagesToHarvest = [
    { url: 'https://susruthaayurveda.com/images/logo.png', baseName: 'susrutha-logo' },
    { url: 'https://susruthaayurveda.com/images/favicon.png', baseName: 'favicon' },
    { url: 'https://susruthaayurveda.com/images/slider/slider_1.jpg', baseName: 'slider_1' },
    { url: 'https://susruthaayurveda.com/images/slider/slider_2.jpg', baseName: 'slider_2' },
    { url: 'https://susruthaayurveda.com/images/slider/slider_5.jpg', baseName: 'slider_5' },
    { url: 'https://susruthaayurveda.com/images/slider/slider_6.jpg', baseName: 'slider_6' },
    { url: 'https://susruthaayurveda.com/images/department/joint.jpg', baseName: 'dept_joint' },
    { url: 'https://susruthaayurveda.com/images/department/stroke.jpg', baseName: 'dept_stroke' },
    { url: 'https://susruthaayurveda.com/images/department/rheumatology.jpg', baseName: 'dept_rheumatology' },
    { url: 'https://susruthaayurveda.com/images/department/fertilization.jpg', baseName: 'dept_fertilization' },
    { url: 'https://susruthaayurveda.com/images/about/doctor-avathar.jpg', baseName: 'dr_sasidharan' },
    { url: 'https://susruthaayurveda.com/images/about/dr-vinaya-babu.jpg', baseName: 'dr_vinaya_babu' },
    { url: 'https://susruthaayurveda.com/images/about/dr-sreejakrishna.jpg', baseName: 'dr_sreeja_krishna' },
    { url: 'https://susruthaayurveda.com/images/about/dr-priyanka.jpg', baseName: 'dr_priyanka' },
    { url: 'https://susruthaayurveda.com/images/about/dr-nithya.jpg', baseName: 'dr_nithya' },
    { url: 'https://susruthaayurveda.com/images/about/dr-krishnakumar.jpg', baseName: 'dr_krishnakumar' },
    { url: 'https://susruthaayurveda.com/images/about/dr-roopasree.jpg', baseName: 'dr_roopasree' },
];
// Add 32 Kowdiar Gallery Photos
for (let i = 1; i <= 32; i++) {
    const numStr = i < 10 ? `0${i}` : `${i}`;
    imagesToHarvest.push({
        url: `https://susruthaayurveda.com/images/kowdiar/${numStr}-large.jpg`,
        baseName: `kowdiar_gallery_${numStr}`,
    });
}
const apiUploadsDir = path_1.default.join(process.cwd(), 'uploads');
const webPublicUploadsDir = path_1.default.resolve(process.cwd(), '../susrutha-web/frontend/public/uploads');
const adminPublicUploadsDir = path_1.default.resolve(process.cwd(), '../susrutha-admin-ui/public/uploads');
if (!fs_1.default.existsSync(apiUploadsDir))
    fs_1.default.mkdirSync(apiUploadsDir, { recursive: true });
if (!fs_1.default.existsSync(webPublicUploadsDir))
    fs_1.default.mkdirSync(webPublicUploadsDir, { recursive: true });
if (!fs_1.default.existsSync(adminPublicUploadsDir))
    fs_1.default.mkdirSync(adminPublicUploadsDir, { recursive: true });
function downloadBuffer(url) {
    return new Promise((resolve) => {
        const chunks = [];
        https_1.default.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
            if (res.statusCode !== 200)
                return resolve(null);
            res.on('data', (chunk) => chunks.push(chunk));
            res.on('end', () => resolve(Buffer.concat(chunks)));
        }).on('error', () => resolve(null));
    });
}
async function run() {
    console.log(`Harvesting ${imagesToHarvest.length} authentic site assets & converting to Sharp WebP...`);
    for (const item of imagesToHarvest) {
        const buffer = await downloadBuffer(item.url);
        if (buffer) {
            try {
                const webpBuffer = await (0, sharp_1.default)(buffer)
                    .resize(1920, 1920, { fit: 'inside', withoutEnlargement: true })
                    .webp({ quality: 82, effort: 4 })
                    .toBuffer();
                const webpFilename = `${item.baseName}.webp`;
                fs_1.default.writeFileSync(path_1.default.join(apiUploadsDir, webpFilename), webpBuffer);
                fs_1.default.writeFileSync(path_1.default.join(webPublicUploadsDir, webpFilename), webpBuffer);
                fs_1.default.writeFileSync(path_1.default.join(adminPublicUploadsDir, webpFilename), webpBuffer);
                console.log(`✓ Harvested & WebP Compressed ${webpFilename} (${Math.round(buffer.length / 1024)}KB -> ${Math.round(webpBuffer.length / 1024)}KB)`);
            }
            catch (err) {
                console.error(`Failed to optimize ${item.baseName}:`, err);
            }
        }
    }
    // Purge any unoptimized non-WebP raw files (.jpg, .jpeg, .png) from uploads directories
    console.log('Purging unoptimized raw (.jpg, .png) files from uploads directories...');
    for (const dir of [apiUploadsDir, webPublicUploadsDir, adminPublicUploadsDir]) {
        const files = fs_1.default.readdirSync(dir);
        for (const f of files) {
            if (/\.(jpg|jpeg|png)$/i.test(f)) {
                fs_1.default.unlinkSync(path_1.default.join(dir, f));
            }
        }
    }
    console.log('Harvesting and WebP optimization complete! Only optimized .webp files remain.');
}
run();
