/**
 * Trade-corridor map: places and routes, in geographic coordinates. They are
 * projected with the same bounds as the generated land dots (see
 * scripts/generate-world-dots.mjs).
 */
import world from './generated/world-dots.json';

const { bounds, scale } = world;

/** Projects [longitude, latitude] to the map's SVG coordinate space. */
export function project([lon, lat]) {
  return [(lon - bounds.lonMin) * scale, (bounds.latMax - lat) * scale];
}

export const worldDots = world;

export const places = [
  {
    id: 'china',
    coords: [121.47, 31.23],
    labelKey: 'trade.map.china',
    anchor: 'start',
    primary: true,
  },
  { id: 'south-china', coords: [114.06, 22.54] },
  {
    id: 'iran',
    coords: [51.39, 35.69],
    labelKey: 'trade.map.iran',
    anchor: 'middle',
    primary: true,
  },
  {
    id: 'europe',
    coords: [9.99, 53.55],
    labelKey: 'trade.map.europe',
    anchor: 'end',
    primary: true,
  },
];

/**
 * `bend` controls how far a route arcs away from a straight line, as a fraction
 * of its length: positive bows north on this map, negative bows south.
 */
export const routes = [
  { id: 'china-europe', from: 'china', to: 'europe', bend: 0.2 },
  { id: 'china-iran', from: 'china', to: 'iran', bend: 0.12 },
  { id: 'south-china-iran', from: 'south-china', to: 'iran', bend: -0.22 },
];

export const tradeSteps = [
  { id: 'source', glyph: '源' },
  { id: 'negotiate', glyph: '谈' },
  { id: 'import', glyph: '进' },
  { id: 'deliver', glyph: '达' },
];

export const INDUSTRY_COUNT = 6;
