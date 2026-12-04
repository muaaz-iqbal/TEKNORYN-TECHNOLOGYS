#!/usr/bin/env node
/**
 * Builds and optimizes TEKNORYN brand icons, wordmarks, social previews,
 * hero/craft decorative art, and the 10-pair Possibility Studio banner suite.
 */
import sharp from "sharp";
import { existsSync, mkdirSync, statSync } from "node:fs";
import path from "node:path";

mkdirSync("public/brand", { recursive: true });
mkdirSync("public/art/banners", { recursive: true });

const uploadsDir = "/tmp/arena-coding-uploads";
const hasUploads = existsSync(path.join(uploadsDir, "image-5.png"));

async function buildBrandAssets() {
  if (!hasUploads) {
    console.log("Uploads directory not present; keeping existing brand files.");
    return;
  }

  // 1. Standalone 3D Teknoryn T mark (pure transparent alpha from image-10.png left emblem)
  const rawLeftEmblem = await sharp(path.join(uploadsDir, "image-10.png"))
    .extract({ left: 0, top: 0, width: 504, height: 337 })
    .png()
    .toBuffer();
  const tMarkBuffer = await sharp(rawLeftEmblem).trim().png().toBuffer();

  await sharp(tMarkBuffer)
    .resize({ width: 340, withoutEnlargement: true })
    .webp({ quality: 92, alphaQuality: 100 })
    .toFile("public/brand/t-mark.webp");

  // 2. Dark & Light rounded-square app icons
  await sharp(path.join(uploadsDir, "image-2.png"))
    .resize(512, 512, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .sharpen()
    .png({ compressionLevel: 9 })
    .toFile("public/brand/app-icon.png");

  await sharp(path.join(uploadsDir, "image-2.png"))
    .resize(512, 512, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .sharpen()
    .png({ compressionLevel: 9 })
    .toFile("public/brand/icon-512.png");

  await sharp(path.join(uploadsDir, "image-2.png"))
    .resize(192, 192, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .sharpen()
    .png({ compressionLevel: 9 })
    .toFile("public/brand/icon-192.png");

  await sharp(path.join(uploadsDir, "image-1.png"))
    .resize(512, 512, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .sharpen()
    .png({ compressionLevel: 9 })
    .toFile("public/brand/app-icon-light.png");

  await sharp(path.join(uploadsDir, "image-3.png"))
    .webp({ quality: 92, alphaQuality: 100 })
    .toFile("public/brand/t-icon.webp");

  // 3. Maskable 512x512 Android adaptive icon & 180x180 Apple touch icon & 64x64 favicon
  const centeredMark300 = await sharp(tMarkBuffer)
    .resize(300, 300, { fit: "inside" })
    .toBuffer();

  const maskableBgSvg = Buffer.from(`
    <svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="g" cx="50%" cy="35%" r="70%">
          <stop offset="0%" stop-color="#0D2B5E"/>
          <stop offset="60%" stop-color="#071735"/>
          <stop offset="100%" stop-color="#040B1A"/>
        </radialGradient>
      </defs>
      <rect width="512" height="512" fill="url(#g)"/>
    </svg>
  `);

  const fullBleed512 = await sharp(maskableBgSvg)
    .composite([{ input: centeredMark300, gravity: "center" }])
    .png({ compressionLevel: 9 })
    .toBuffer();

  await sharp(fullBleed512).toFile("public/brand/icon-maskable-512.png");
  await sharp(fullBleed512)
    .resize(180, 180)
    .png({ compressionLevel: 9 })
    .toFile("public/brand/apple-touch-icon.png");

  await sharp(tMarkBuffer)
    .resize(64, 64, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png({ compressionLevel: 9 })
    .toFile("src/app/icon.png");

  // 4. Transparent horizontal wordmark & showcase banner card & 1200x630 OpenGraph card
  await sharp(path.join(uploadsDir, "image-10.png"))
    .resize({ width: 940, withoutEnlargement: true })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile("public/brand/wordmark.webp");

  await sharp(path.join(uploadsDir, "image-6.png"))
    .resize({ width: 1400, withoutEnlargement: true })
    .webp({ quality: 86, alphaQuality: 95 })
    .toFile("public/brand/banner-showcase.webp");

  await sharp(path.join(uploadsDir, "image-4.png"))
    .resize(1200, 630, { fit: "cover", position: "center" })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile("public/brand/social.jpg");

  console.log(
    "Built brand icons, transparent T mark, wordmark, maskable PWA icons, and social.jpg.",
  );
}

async function buildProcedurallyEnhancedBanner(id, svgMarkup) {
  const buf = Buffer.from(svgMarkup);
  await sharp(buf)
    .resize(1440, 617, { fit: "cover" })
    .webp({ quality: 78 })
    .toFile(`public/art/banners/${id}.webp`);
  await sharp(buf)
    .resize(720, 309, { fit: "cover" })
    .webp({ quality: 74 })
    .toFile(`public/art/banners/${id}-small.webp`);
}

async function buildArtAssets() {
  // Hero & Craft decorative art
  if (existsSync("assets/generated/vision-ribbon.png")) {
    await sharp("assets/generated/vision-ribbon.png")
      .resize(1600, 900, { fit: "cover" })
      .webp({ quality: 80 })
      .toFile("public/art/vision-ribbon.webp");
    await sharp("assets/generated/vision-ribbon.png")
      .resize(800, 450, { fit: "cover" })
      .webp({ quality: 75 })
      .toFile("public/art/vision-ribbon-small.webp");
  }

  if (existsSync("assets/generated/precision-layers.png")) {
    await sharp("assets/generated/precision-layers.png")
      .resize(1440, 900, { fit: "cover" })
      .webp({ quality: 80 })
      .toFile("public/art/precision-layers.webp");
    await sharp("assets/generated/precision-layers.png")
      .resize(720, 450, { fit: "cover" })
      .webp({ quality: 75 })
      .toFile("public/art/precision-layers-small.webp");
  }

  // Generated AI studio banners
  const generatedIds = [
    "web",
    "apps",
    "intelligence",
    "automation",
    "commerce",
    "systems",
    "conversation",
    "design",
    "data",
    "cloud",
  ];
  for (const id of generatedIds) {
    const src = `assets/generated/banner-${id}.png`;
    if (!existsSync(src)) continue;
    await sharp(src)
      .resize(1440, 617, { fit: "cover", position: "center" })
      .webp({ quality: 72 })
      .toFile(`public/art/banners/${id}.webp`);
    await sharp(src)
      .resize(720, 309, { fit: "cover", position: "center" })
      .webp({ quality: 68 })
      .toFile(`public/art/banners/${id}-small.webp`);
  }

  // Fallback procedural art if data or cloud PNG is absent
  const dataSvg = `
  <svg width="1440" height="617" viewBox="0 0 1440 617" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#040A17"/>
        <stop offset="55%" stop-color="#07142B"/>
        <stop offset="100%" stop-color="#091D3E"/>
      </linearGradient>
      <radialGradient id="glow1" cx="74%" cy="52%" r="42%">
        <stop offset="0%" stop-color="#00D4FF" stop-opacity="0.34"/>
        <stop offset="50%" stop-color="#007BFF" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#050D1C" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="bar" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#5CF0FF" stop-opacity="0.92"/>
        <stop offset="45%" stop-color="#0095FF" stop-opacity="0.58"/>
        <stop offset="100%" stop-color="#0A2550" stop-opacity="0.14"/>
      </linearGradient>
      <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#7EE8FF" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#0C2448" stop-opacity="0.12"/>
      </linearGradient>
    </defs>
    <rect width="1440" height="617" fill="url(#bg)"/>
    <rect width="1440" height="617" fill="url(#glow1)"/>
    <g opacity="0.22" stroke="#2D6CB5" stroke-width="1">
      <path d="M620 490 L1390 490 M660 430 L1390 430 M700 370 L1390 370 M740 310 L1390 310"/>
      <path d="M740 540 L860 260 M880 540 L980 260 M1020 540 L1100 260 M1160 540 L1220 260 M1300 540 L1340 260"/>
    </g>
    <rect x="745" y="135" width="560" height="355" rx="26" fill="url(#glass)" stroke="#38BDF8" stroke-opacity="0.35" stroke-width="1.5"/>
    <rect x="780" y="170" width="490" height="285" rx="18" fill="#07152C" fill-opacity="0.72" stroke="#1E4B85" stroke-width="1"/>
    <g>
      <rect x="825" y="325" width="46" height="105" rx="10" fill="url(#bar)"/>
      <rect x="895" y="280" width="46" height="150" rx="10" fill="url(#bar)"/>
      <rect x="965" y="235" width="46" height="195" rx="10" fill="url(#bar)"/>
      <rect x="1035" y="260" width="46" height="170" rx="10" fill="url(#bar)"/>
      <rect x="1105" y="195" width="46" height="235" rx="10" fill="url(#bar)"/>
      <rect x="1175" y="165" width="46" height="265" rx="10" fill="url(#bar)"/>
    </g>
    <path d="M790 370 C 875 355, 930 250, 1015 268 S 1145 180, 1245 155" fill="none" stroke="#00D4FF" stroke-width="4" stroke-linecap="round"/>
    <circle cx="1015" cy="268" r="7" fill="#A5F3FC"/>
    <circle cx="1128" cy="204" r="7" fill="#00D4FF"/>
    <circle cx="1245" cy="155" r="9" fill="#FFFFFF"/>
  </svg>`;

  const cloudSvg = `
  <svg width="1440" height="617" viewBox="0 0 1440 617" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="cbg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#040A17"/>
        <stop offset="55%" stop-color="#07152D"/>
        <stop offset="100%" stop-color="#0A2146"/>
      </linearGradient>
      <radialGradient id="cglow" cx="73%" cy="50%" r="44%">
        <stop offset="0%" stop-color="#00D4FF" stop-opacity="0.36"/>
        <stop offset="48%" stop-color="#007BFF" stop-opacity="0.16"/>
        <stop offset="100%" stop-color="#040A17" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#00D4FF" stop-opacity="0.85"/>
        <stop offset="50%" stop-color="#3B82F6" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#8B5CF6" stop-opacity="0.65"/>
      </linearGradient>
      <linearGradient id="node" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#67E8F9"/>
        <stop offset="100%" stop-color="#0066FF"/>
      </linearGradient>
    </defs>
    <rect width="1440" height="617" fill="url(#cbg)"/>
    <rect width="1440" height="617" fill="url(#cglow)"/>
    <g transform="translate(1045, 308)">
      <ellipse rx="295" ry="118" transform="rotate(-18)" fill="none" stroke="url(#ring)" stroke-width="2.2"/>
      <ellipse rx="235" ry="175" transform="rotate(24)" fill="none" stroke="#38BDF8" stroke-opacity="0.35" stroke-width="1.5"/>
      <ellipse rx="155" ry="155" fill="#0B2246" fill-opacity="0.52" stroke="#60A5FA" stroke-opacity="0.4" stroke-width="1.5"/>
      <circle r="76" fill="url(#node)" fill-opacity="0.28" stroke="#7DD3FC" stroke-width="2"/>
      <circle r="34" fill="url(#node)"/>
      <line x1="-210" y1="-55" x2="0" y2="0" stroke="#38BDF8" stroke-opacity="0.6" stroke-width="2"/>
      <line x1="195" y1="-88" x2="0" y2="0" stroke="#38BDF8" stroke-opacity="0.6" stroke-width="2"/>
      <line x1="168" y1="112" x2="0" y2="0" stroke="#38BDF8" stroke-opacity="0.6" stroke-width="2"/>
      <line x1="-165" y1="118" x2="0" y2="0" stroke="#38BDF8" stroke-opacity="0.6" stroke-width="2"/>
      <rect x="-242" y="-82" width="64" height="54" rx="14" fill="#0D2850" stroke="#00D4FF" stroke-width="1.8"/>
      <rect x="168" y="-116" width="64" height="54" rx="14" fill="#0D2850" stroke="#00D4FF" stroke-width="1.8"/>
      <rect x="142" y="88" width="64" height="54" rx="14" fill="#0D2850" stroke="#60A5FA" stroke-width="1.8"/>
      <rect x="-198" y="92" width="64" height="54" rx="14" fill="#0D2850" stroke="#60A5FA" stroke-width="1.8"/>
    </g>
  </svg>`;

  if (!existsSync("public/art/banners/data.webp")) {
    await buildProcedurallyEnhancedBanner("data", dataSvg);
  }
  if (!existsSync("public/art/banners/cloud.webp")) {
    await buildProcedurallyEnhancedBanner("cloud", cloudSvg);
  }

  // Verify 20-file banner budget (< 1 MiB)
  const allIds = [...new Set([...generatedIds, "data", "cloud"])];
  let totalBytes = 0;
  for (const id of allIds) {
    for (const suffix of ["", "-small"]) {
      totalBytes += statSync(`public/art/banners/${id}${suffix}.webp`).size;
    }
  }
  console.log(
    `Built all 20 banner WebPs — total size ${(totalBytes / 1024).toFixed(1)} KiB (limit: 1024 KiB).`,
  );
  if (totalBytes >= 1024 * 1024) {
    throw new Error(`Banner budget exceeded: ${totalBytes} bytes`);
  }
}

await buildBrandAssets();
await buildArtAssets();
