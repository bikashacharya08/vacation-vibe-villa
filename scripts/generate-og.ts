import sharp from "sharp";
import path from "path";
import fs from "fs";

const width = 1200;
const height = 630;
const src = path.join("public/images/aroundsauraha/IMG_3900.JPG");
const out = path.join("public/images/og-cover.jpg");

const svg = Buffer.from(`
<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#000" stop-opacity="0.35"/>
      <stop offset="55%" stop-color="#000" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#000" stop-opacity="0.65"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <text x="600" y="280" text-anchor="middle" font-family="Georgia, serif" font-size="64" fill="#ffffff">Vacation Vibe Villa</text>
  <text x="600" y="340" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" fill="#E8C547" letter-spacing="4">SAURAHA · CHITWAN · NEPAL</text>
  <text x="600" y="400" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#ffffff" opacity="0.9">Private Villa and Homestay near Chitwan National Park</text>
</svg>
`);

async function main() {
  const bg = await sharp(src)
    .rotate()
    .resize(width, height, { fit: "cover", position: "centre" })
    .jpeg({ quality: 88 })
    .toBuffer();

  await sharp(bg)
    .composite([{ input: svg, top: 0, left: 0 }])
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(out);

  const meta = await sharp(out).metadata();
  console.log(`Wrote ${out} ${meta.width}x${meta.height} (${fs.statSync(out).size} bytes)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
