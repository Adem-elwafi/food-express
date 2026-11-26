const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ARTIFACT_DIR =
  'C:\\Users\\Adem\\.gemini\\antigravity\\brain\\9fd564c3-6680-455f-82d1-7e00c5ccd3f8';
const PUBLIC_IMAGES =
  'C:\\Users\\Adem\\Desktop\\Projects\\FoodExpress\\frontend\\public\\assets\\images';

const HERO_DIR = path.join(PUBLIC_IMAGES, 'hero');
const REST_DIR = path.join(PUBLIC_IMAGES, 'restaurants');
const STORY_DIR = path.join(PUBLIC_IMAGES, 'story');

for (const dir of [HERO_DIR, REST_DIR, STORY_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

function colorDist(r1, g1, b1, r2, g2, b2) {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Corner-sampled BFS flood-fill alpha matting.
 * Only walks from the outer boundary so interior white highlights/plates stay opaque!
 */
async function removeStudioBg(inputFile, outputFile, { maxSize, innerThresh, outerThresh, whiteGuard = false }) {
  const { data, info } = await sharp(inputFile)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const buf = Buffer.from(data);

  // Sample average RGB across 4 12x12 corner squares
  let sr = 0, sg = 0, sb = 0, cnt = 0;
  const corners = [
    [0, 0],
    [width - 12, 0],
    [0, height - 12],
    [width - 12, height - 12],
  ];
  for (const [cx, cy] of corners) {
    for (let y = Math.max(0, cy); y < Math.min(height, cy + 12); y++) {
      for (let x = Math.max(0, cx); x < Math.min(width, cx + 12); x++) {
        const i = (y * width + x) * channels;
        sr += buf[i];
        sg += buf[i + 1];
        sb += buf[i + 2];
        cnt++;
      }
    }
  }
  const bgR = sr / cnt;
  const bgG = sg / cnt;
  const bgB = sb / cnt;

  const total = width * height;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const tryPush = (idx) => {
    if (visited[idx]) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < width; x++) {
    tryPush(x);
    tryPush((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    tryPush(y * width);
    tryPush(y * width + (width - 1));
  }

  while (head < tail) {
    const idx = queue[head++];
    const p = idx * channels;
    const r = buf[p];
    const g = buf[p + 1];
    const b = buf[p + 2];

    const dist = colorDist(r, g, b, bgR, bgG, bgB);
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;

    if (dist <= outerThresh) {
      if (dist <= innerThresh) {
        buf[p + 3] = 0;
      } else {
        const t = (dist - innerThresh) / Math.max(1, outerThresh - innerThresh);
        // White ceramic rim guard keeps subtle warm/cool shaded edges opaque enough
        const alpha = whiteGuard ? Math.round(Math.min(255, t * t * 255)) : Math.round(t * 255);
        buf[p + 3] = Math.min(buf[p + 3], alpha);
      }

      // Only flood further when pixel is close enough to background (or high luma for soft shadow strip)
      if (dist <= innerThresh + 6 || (whiteGuard && luma >= 232 && dist <= outerThresh)) {
        const x = idx % width;
        const y = (idx - x) / width;
        if (x > 0) tryPush(idx - 1);
        if (x < width - 1) tryPush(idx + 1);
        if (y > 0) tryPush(idx - width);
        if (y < height - 1) tryPush(idx + width);
      }
    }
  }

  // Trim transparent outer margins, then fit neatly inside maxSize x maxSize
  const trimmed = await sharp(buf, { raw: { width, height, channels } })
    .trim({ threshold: 10 })
    .png()
    .toBuffer();

  await sharp(trimmed)
    .resize(maxSize, maxSize, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 90, alphaQuality: 95 })
    .toFile(outputFile);
}

async function createStudioComposite(outputFile, { bgHex, glowHex, mainWebp, accents }) {
  const width = 800;
  const height = 600;

  const svgBg = Buffer.from(`
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="g" cx="50%" cy="52%" r="48%">
          <stop offset="0%" stop-color="${glowHex}" stop-opacity="0.28"/>
          <stop offset="65%" stop-color="${glowHex}" stop-opacity="0.06"/>
          <stop offset="100%" stop-color="${bgHex}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="${bgHex}"/>
      <circle cx="400" cy="310" r="280" fill="url(#g)"/>
    </svg>
  `);

  const layers = [];

  for (const acc of accents) {
    const accBuf = await sharp(acc.file)
      .resize(acc.size, acc.size, { fit: 'inside' })
      .rotate(acc.rotate || 0, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .toBuffer();
    layers.push({ input: accBuf, left: acc.left, top: acc.top });
  }

  const mainBuf = await sharp(mainWebp)
    .resize(450, 430, { fit: 'inside' })
    .toBuffer();
  const mainMeta = await sharp(mainBuf).metadata();
  layers.push({
    input: mainBuf,
    left: Math.round((width - (mainMeta.width || 420)) / 2),
    top: Math.round((height - (mainMeta.height || 400)) / 2),
  });

  await sharp(svgBg)
    .composite(layers)
    .webp({ quality: 90 })
    .toFile(outputFile);
}

async function main() {
  console.log('1. Extracting transparent hero cutouts...');
  const heroSpecs = [
    { src: 'hero_burger_1795295705653.jpg', out: 'hero-burger.webp', maxSize: 820, innerThresh: 22, outerThresh: 42, whiteGuard: false },
    { src: 'hero_pizza_v2_1795295758715.jpg', out: 'hero-pizza.webp', maxSize: 820, innerThresh: 22, outerThresh: 42, whiteGuard: false },
    { src: 'hero_tunisian_v2_1795295767617.jpg', out: 'hero-tunisian.webp', maxSize: 820, innerThresh: 14, outerThresh: 28, whiteGuard: true },
    { src: 'hero_tiramisu_1795295733722.jpg', out: 'hero-tiramisu.webp', maxSize: 820, innerThresh: 13, outerThresh: 26, whiteGuard: true },
  ];

  for (const spec of heroSpecs) {
    await removeStudioBg(path.join(ARTIFACT_DIR, spec.src), path.join(HERO_DIR, spec.out), spec);
    console.log('  -> saved', spec.out);
  }

  console.log('2. Extracting transparent floating ingredients...');
  const ingSpecs = [
    { src: 'ing_basil_1795295706357.jpg', out: 'ing-basil.webp', maxSize: 320, innerThresh: 24, outerThresh: 46, whiteGuard: false },
    { src: 'ing_tomato_1795295715157.jpg', out: 'ing-tomato.webp', maxSize: 320, innerThresh: 24, outerThresh: 46, whiteGuard: false },
    { src: 'ing_chili_1795295724249.jpg', out: 'ing-chili.webp', maxSize: 320, innerThresh: 24, outerThresh: 46, whiteGuard: false },
    { src: 'ing_fries_1795295733199.jpg', out: 'ing-fries.webp', maxSize: 320, innerThresh: 22, outerThresh: 42, whiteGuard: false },
  ];

  for (const spec of ingSpecs) {
    await removeStudioBg(path.join(ARTIFACT_DIR, spec.src), path.join(HERO_DIR, spec.out), spec);
    console.log('  -> saved', spec.out);
  }

  console.log('3. Generating 6 distinct restaurant & catalog WebP photos...');
  await sharp(path.join(ARTIFACT_DIR, 'rest_pizza_house_1795295716103.jpg'))
    .resize(800, 600, { fit: 'cover', position: 'center' })
    .webp({ quality: 88 })
    .toFile(path.join(REST_DIR, 'rest-pizza-house.webp'));

  await createStudioComposite(path.join(REST_DIR, 'rest-burger-lab.webp'), {
    bgHex: '#F3F4F8',
    glowHex: '#EE5A28',
    mainWebp: path.join(HERO_DIR, 'hero-burger.webp'),
    accents: [
      { file: path.join(HERO_DIR, 'ing-fries.webp'), size: 220, left: 40, top: 280, rotate: -14 },
      { file: path.join(HERO_DIR, 'ing-tomato.webp'), size: 150, left: 580, top: 80, rotate: 12 },
    ],
  });

  await createStudioComposite(path.join(REST_DIR, 'rest-dar-el-bey.webp'), {
    bgHex: '#FFF4EE',
    glowHex: '#EE5A28',
    mainWebp: path.join(HERO_DIR, 'hero-tunisian.webp'),
    accents: [
      { file: path.join(HERO_DIR, 'ing-chili.webp'), size: 170, left: 560, top: 320, rotate: 18 },
      { file: path.join(HERO_DIR, 'ing-basil.webp'), size: 160, left: 65, top: 75, rotate: -18 },
    ],
  });

  // Crop dynamic detail of burrata pizza & colorful poke bowl from story_discover
  const discoverMeta = await sharp(path.join(ARTIFACT_DIR, 'story_discover_1795295711760.jpg')).metadata();
  const dw = discoverMeta.width || 1200;
  const dh = discoverMeta.height || 900;
  await sharp(path.join(ARTIFACT_DIR, 'story_discover_1795295711760.jpg'))
    .extract({ left: Math.round(dw * 0.2), top: Math.round(dh * 0.25), width: Math.round(dw * 0.65), height: Math.round(dh * 0.65) })
    .resize(800, 600, { fit: 'cover', position: 'center' })
    .webp({ quality: 88 })
    .toFile(path.join(REST_DIR, 'rest-pasta-roma.webp'));

  // Crop dynamic chef plating from story_kitchen
  const kitchenMeta = await sharp(path.join(ARTIFACT_DIR, 'story_kitchen_1795295721702.jpg')).metadata();
  const kw = kitchenMeta.width || 1200;
  const kh = kitchenMeta.height || 900;
  await sharp(path.join(ARTIFACT_DIR, 'story_kitchen_1795295721702.jpg'))
    .extract({ left: Math.round(kw * 0.18), top: Math.round(kh * 0.15), width: Math.round(kw * 0.7), height: Math.round(kh * 0.72) })
    .resize(800, 600, { fit: 'cover', position: 'center' })
    .webp({ quality: 88 })
    .toFile(path.join(REST_DIR, 'rest-crispy-street.webp'));

  await createStudioComposite(path.join(REST_DIR, 'rest-dolce-vita.webp'), {
    bgHex: '#F7F3F1',
    glowHex: '#F59E0B',
    mainWebp: path.join(HERO_DIR, 'hero-tiramisu.webp'),
    accents: [
      { file: path.join(HERO_DIR, 'ing-basil.webp'), size: 150, left: 580, top: 80, rotate: 24 },
      { file: path.join(HERO_DIR, 'ing-tomato.webp'), size: 120, left: 70, top: 360, rotate: -10 },
    ],
  });

  console.log('4. Converting 3 editorial story photos to 960x720 WebP...');
  const storySpecs = [
    ['story_discover_1795295711760.jpg', 'story-discover.webp'],
    ['story_kitchen_1795295721702.jpg', 'story-kitchen.webp'],
    ['story_delivery_1795295731599.jpg', 'story-delivery.webp'],
  ];
  for (const [src, out] of storySpecs) {
    await sharp(path.join(ARTIFACT_DIR, src))
      .resize(960, 720, { fit: 'cover', position: 'center' })
      .webp({ quality: 88 })
      .toFile(path.join(STORY_DIR, out));
  }

  console.log('All FoodExpress WebP assets processed cleanly!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
