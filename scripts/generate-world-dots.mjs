/**
 * Generates the dotted land mask used by the trade-corridor map.
 *
 * Samples a regular longitude/latitude grid over Eurasia, keeps the points that
 * fall on land (Natural Earth 1:110m) and writes them, already projected to SVG
 * units, to src/data/generated/world-dots.json.
 *
 *   npm run generate:map
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { geoContains } from 'd3-geo';
import { feature } from 'topojson-client';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = resolve(ROOT, 'src/data/generated/world-dots.json');

/** Geographic window shown by the map. */
const BOUNDS = { lonMin: -14, lonMax: 148, latMin: 2, latMax: 68 };
/** Grid spacing in degrees. */
const STEP = 1.5;
/** SVG units per degree. */
const SCALE = 10;

const topology = JSON.parse(
  await readFile(resolve(ROOT, 'node_modules/world-atlas/land-110m.json'), 'utf8'),
);
const land = feature(topology, topology.objects.land);

const dots = [];
for (let lat = BOUNDS.latMax - STEP / 2; lat > BOUNDS.latMin; lat -= STEP) {
  for (let lon = BOUNDS.lonMin + STEP / 2; lon < BOUNDS.lonMax; lon += STEP) {
    if (!geoContains(land, [lon, lat])) continue;
    dots.push([
      Math.round((lon - BOUNDS.lonMin) * SCALE),
      Math.round((BOUNDS.latMax - lat) * SCALE),
    ]);
  }
}

const payload = {
  bounds: BOUNDS,
  scale: SCALE,
  step: STEP * SCALE,
  width: (BOUNDS.lonMax - BOUNDS.lonMin) * SCALE,
  height: (BOUNDS.latMax - BOUNDS.latMin) * SCALE,
  dots,
};

await mkdir(dirname(OUTPUT), { recursive: true });
await writeFile(OUTPUT, JSON.stringify(payload));
console.log(`world-dots.json: ${dots.length} land dots → ${OUTPUT}`);
