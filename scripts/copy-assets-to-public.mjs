import fs from 'fs';
import path from 'path';

// 1. Copy crystal images from src/assets/crystals to public/images/crystals
const SRC_DIR = path.resolve('./src/assets/crystals');
const DEST_DIR = path.resolve('./public/images/crystals');

if (!fs.existsSync(SRC_DIR)) {
  console.log('⚠️  Source directory not found:', SRC_DIR);
  process.exit(0);
}

if (!fs.existsSync(DEST_DIR)) {
  fs.mkdirSync(DEST_DIR, { recursive: true });
}

const files = fs.readdirSync(SRC_DIR).filter(f => 
  f.toLowerCase().endsWith('.png') || f.toLowerCase().endsWith('.jpg')
);

let copied = 0;
let skipped = 0;

for (const file of files) {
  const srcPath = path.join(SRC_DIR, file);
  const destPath = path.join(DEST_DIR, file);
  
  const srcStat = fs.statSync(srcPath);
  if (fs.existsSync(destPath)) {
    const destStat = fs.statSync(destPath);
    if (destStat.size === srcStat.size && destStat.mtimeMs >= srcStat.mtimeMs) {
      skipped++;
      continue;
    }
  }
  
  fs.copyFileSync(srcPath, destPath);
  copied++;
}

console.log(`✓ Copied ${copied} crystal images, skipped ${skipped} unchanged`);

// 2. Copy logo from src/assets to public/
const LOGO_SRC = path.resolve('./src/assets/logo.png');
const LOGO_DEST = path.resolve('./public/logo.png');

if (fs.existsSync(LOGO_SRC)) {
  fs.copyFileSync(LOGO_SRC, LOGO_DEST);
  console.log('✓ Copied logo.png to public/');
} else {
  console.log('⚠️  Logo not found at', LOGO_SRC);
}

// 3. Generate favicon files from logo
if (fs.existsSync(LOGO_SRC)) {
  const sharp = await import('sharp');
  const sizes = [16, 32, 48, 64, 192, 512];
  
  for (const size of sizes) {
    await sharp.default(LOGO_SRC)
      .resize(size, size, { fit: 'cover', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toFile(`public/favicon-${size}x${size}.png`);
  }
  console.log('✓ Generated favicon PNGs');
  
  await sharp.default(LOGO_SRC)
    .resize(180, 180, { fit: 'cover', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile('public/apple-touch-icon.png');
  console.log('✓ Generated apple-touch-icon.png');
}