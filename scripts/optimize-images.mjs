/**
 * Converts the raw source images into optimised web assets.
 *
 * Reads from source-material/ (kept out of git) and writes WebP files to
 * src/assets/images/. Re-run after replacing the portrait or the venture logo:
 *
 *   npm run generate:images
 */
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import sharp from 'sharp';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = resolve(ROOT, 'source-material');
const OUTPUT = resolve(ROOT, 'src/assets/images');

/** @type {{ input: string, output: string, width: number, height?: number, quality: number }[]} */
const JOBS = [
  { input: 'IMG_9181.PNG', output: 'portrait.webp', width: 1100, quality: 84 },
  { input: 'IMG_9181.PNG', output: 'portrait-sm.webp', width: 640, quality: 80 },
  {
    input: 'turquoise-jackal-logo.png',
    output: 'turquoise-jackal-logo.webp',
    width: 512,
    quality: 90,
  },
];

await mkdir(OUTPUT, { recursive: true });

for (const job of JOBS) {
  const input = resolve(SOURCE, job.input);
  if (!existsSync(input)) {
    console.warn(`skip ${job.input} (not found in source-material/)`);
    continue;
  }
  const info = await sharp(input)
    .resize({ width: job.width, height: job.height, fit: 'cover', withoutEnlargement: true })
    .webp({ quality: job.quality, alphaQuality: 95 })
    .toFile(resolve(OUTPUT, job.output));
  console.log(`${job.output}: ${info.width}×${info.height}, ${(info.size / 1024).toFixed(0)} kB`);
}
