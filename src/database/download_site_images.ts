import fs from 'fs';
import path from 'path';
import https from 'https';
import sharp from 'sharp';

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

const apiUploadsDir = path.join(process.cwd(), 'uploads');
const webPublicUploadsDir = path.resolve(process.cwd(), '../susrutha-web/frontend/public/uploads');

if (!fs.existsSync(apiUploadsDir)) fs.mkdirSync(apiUploadsDir, { recursive: true });
if (!fs.existsSync(webPublicUploadsDir)) fs.mkdirSync(webPublicUploadsDir, { recursive: true });

function downloadBuffer(url: string): Promise<Buffer | null> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode !== 200) return resolve(null);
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
        const webpBuffer = await sharp(buffer)
          .resize(1920, 1920, { fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 80, effort: 4 })
          .toBuffer();

        const webpFilename = `${item.baseName}.webp`;
        const jpgFilename = `${item.baseName}.jpg`;

        // Save WebP version
        fs.writeFileSync(path.join(apiUploadsDir, webpFilename), webpBuffer);
        fs.writeFileSync(path.join(webPublicUploadsDir, webpFilename), webpBuffer);

        // Save JPG fallback version
        fs.writeFileSync(path.join(apiUploadsDir, jpgFilename), buffer);
        fs.writeFileSync(path.join(webPublicUploadsDir, jpgFilename), buffer);

        console.log(`✓ Optimized ${webpFilename} (${Math.round(buffer.length / 1024)}KB -> ${Math.round(webpBuffer.length / 1024)}KB)`);
      } catch (err) {
        console.error(`Failed to optimize ${item.baseName}:`, err);
      }
    }
  }
  console.log('Finished downloading and optimizing images.');
}

run();
