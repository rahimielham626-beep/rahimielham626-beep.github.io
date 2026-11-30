/**
 * Renders the CV to PDF, one file per language, into public/cv/.
 *
 *   npm run generate:cv
 *
 * The CV is built from the same locale files and data modules as the website
 * (see scripts/cv/template.mjs), then printed with headless Chromium.
 *
 * Chromium is located through Playwright. Either install its build once with
 * `npx playwright-core install chromium`, or point CHROME_PATH at any
 * Chromium/Chrome executable.
 */
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { renderCv } from './cv/template.mjs';
import en from '../src/i18n/locales/en.js';
import zh from '../src/i18n/locales/zh.js';
import de from '../src/i18n/locales/de.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = resolve(ROOT, 'public/cv');
const WORK = resolve(ROOT, 'node_modules/.cache/cv');

const LOCALES = [
  { code: 'en', htmlLang: 'en', dictionary: en },
  { code: 'zh', htmlLang: 'zh-CN', dictionary: zh },
  { code: 'de', htmlLang: 'de', dictionary: de },
];

/** The file name comes from the locale file, so the site's links always match. */
const outputName = (dictionary) => dictionary.cv.file.split('/').pop();

await mkdir(OUTPUT, { recursive: true });
await mkdir(WORK, { recursive: true });

// A JPEG sized for print (≈300 dpi at its 37 mm width) is embedded as is and
// keeps each PDF small; a WebP would be stored uncompressed.
const portrait = resolve(WORK, 'portrait.jpg');
await sharp(resolve(ROOT, 'src/assets/images/portrait.webp'))
  .resize({ width: 560 })
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile(portrait);

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--no-sandbox'],
});

let failed = false;
try {
  for (const locale of LOCALES) {
    const htmlPath = resolve(WORK, `cv-${locale.code}.html`);
    await writeFile(
      htmlPath,
      renderCv({ locale, dictionary: locale.dictionary, fallback: en, root: ROOT, portrait }),
    );

    const page = await browser.newPage();
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    // Each page is a fixed A4 sheet: refuse to ship a CV whose text is cut off.
    const overflowing = await page.evaluate(() =>
      [...document.querySelectorAll('.page')].flatMap((sheet, index) => {
        const footer = sheet.querySelector('.footer').getBoundingClientRect();
        const columns = [...sheet.querySelectorAll('.main, .side')];
        const lowest = Math.max(
          ...columns.map((column) => column.lastElementChild.getBoundingClientRect().bottom),
        );
        return lowest > footer.top - 4
          ? [`page ${index + 1} by ${Math.round(lowest - footer.top + 4)}px`]
          : [];
      }),
    );
    if (overflowing.length > 0) {
      failed = true;
      console.error(`✗ ${locale.code}: content overflows ${overflowing.join(', ')}`);
    }

    const target = resolve(OUTPUT, outputName(locale.dictionary));
    await page.pdf({ path: target, format: 'A4', printBackground: true, preferCSSPageSize: true });
    await page.close();
    console.log(`✓ ${locale.code} → ${target}`);
  }
} finally {
  await browser.close();
  await rm(WORK, { recursive: true, force: true });
}

if (failed) process.exitCode = 1;
