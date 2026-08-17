"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const https_1 = __importDefault(require("https"));
const sharp_1 = __importDefault(require("sharp"));
const imagesToDownload = [
    { url: 'https://susruthaayurveda.com/images/logo.png', baseName: 'susrutha-logo' },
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
const apiUploadsDir = path_1.default.join(process.cwd(), 'uploads');
const webPublicUploadsDir = path_1.default.resolve(process.cwd(), '../susrutha-web/frontend/public/uploads');
if (!fs_1.default.existsSync(apiUploadsDir))
    fs_1.default.mkdirSync(apiUploadsDir, { recursive: true });
if (!fs_1.default.existsSync(webPublicUploadsDir))
    fs_1.default.mkdirSync(webPublicUploadsDir, { recursive: true });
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
    console.log('Downloading and optimizing authentic website images with Sharp WebP...');
    for (const item of imagesToDownload) {
        console.log(`Downloading & optimizing ${item.baseName}...`);
        const buffer = await downloadBuffer(item.url);
        if (buffer) {
            try {
                const webpBuffer = await (0, sharp_1.default)(buffer)
                    .resize(1920, 1920, { fit: 'inside', withoutEnlargement: true })
                    .webp({ quality: 80, effort: 4 })
                    .toBuffer();
                const webpFilename = `${item.baseName}.webp`;
                const jpgFilename = `${item.baseName}.jpg`;
                // Save WebP version
                fs_1.default.writeFileSync(path_1.default.join(apiUploadsDir, webpFilename), webpBuffer);
                fs_1.default.writeFileSync(path_1.default.join(webPublicUploadsDir, webpFilename), webpBuffer);
                // Save JPG fallback version
                fs_1.default.writeFileSync(path_1.default.join(apiUploadsDir, jpgFilename), buffer);
                fs_1.default.writeFileSync(path_1.default.join(webPublicUploadsDir, jpgFilename), buffer);
                console.log(`✓ Optimized ${webpFilename} (${Math.round(buffer.length / 1024)}KB -> ${Math.round(webpBuffer.length / 1024)}KB)`);
            }
            catch (err) {
                console.error(`Failed to optimize ${item.baseName}:`, err);
            }
        }
    }
    console.log('Finished downloading and optimizing images.');
}
run();
