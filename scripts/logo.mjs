// Logo z oryginału (czarne na białym, JPG) robi wersje z przezroczystym tłem: granatową i białą.
// Użycie: node scripts/logo.mjs
import sharp from 'sharp';
const src = 'src/assets/brand/logo-oryginal.jpg';
const { data, info } = await sharp(src).trim({ threshold: 20 }).greyscale().raw().toBuffer({ resolveWithObject: true });
for (const [plik, kolor] of [['logo.png', [12, 42, 77]], ['logo-biale.png', [255, 255, 255]]]) {
  const out = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < info.width * info.height; i++) {
    const a = Math.max(0, Math.min(255, (255 - data[i]) * 1.15));
    out.set([...kolor, a], i * 4);
  }
  await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).resize({ width: 900 }).png({ compressionLevel: 9 }).toFile(`src/assets/brand/${plik}`);
}
console.log('logo:', info.width, 'x', info.height);
