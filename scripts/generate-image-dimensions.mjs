// public/assets altındaki görsellerin gerçek boyutlarını data/image-dimensions.json dosyasına yazar.
// SmartImage bu tabloyu, görsel yüklenmeden önce doğru en-boy oranında yer ayırmak için kullanır;
// böylece görsel geldiğinde sayfa kaymaz. Yeni görsel eklendiğinde çalıştırın:
//   node scripts/generate-image-dimensions.mjs
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
// İçeriği panelden veya çeviri dosyalarından gelen, boyutu kodda tahminle yazılan klasörler
const FOLDERS = ['assets/strapi', 'assets/new'];
const EXTENSIONS = new Set(['.webp', '.png', '.jpg', '.jpeg', '.avif', '.gif', '.svg']);
const OUT = path.join(ROOT, 'data', 'image-dimensions.json');

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (EXTENSIONS.has(path.extname(entry.name).toLowerCase())) files.push(full);
  }
  return files;
}

const result = {};
let skipped = 0;
for (const folder of FOLDERS) {
  for (const file of walk(path.join(PUBLIC_DIR, folder))) {
    try {
      const { width, height } = await sharp(file).metadata();
      if (!width || !height) throw new Error('boyut okunamadı');
      const key = path.relative(PUBLIC_DIR, file).split(path.sep).join('/').normalize('NFC');
      result[key] = [width, height];
    } catch (error) {
      skipped += 1;
      console.warn('atlandı:', path.relative(ROOT, file), '-', error.message);
    }
  }
}

const sorted = Object.fromEntries(Object.keys(result).sort().map((key) => [key, result[key]]));
const lines = Object.entries(sorted).map(([key, value]) => `  ${JSON.stringify(key)}: [${value[0]}, ${value[1]}]`);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, `{\n${lines.join(',\n')}\n}\n`);
console.log(`${lines.length} görsel yazıldı, ${skipped} atlandı → ${path.relative(ROOT, OUT)}`);
