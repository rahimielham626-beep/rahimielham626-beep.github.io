/**
 * Turns a character into a cloud of points by rasterising it with the brush
 * font and sampling its filled pixels.
 */

const RESOLUTION = 320;
const BRUSH_FONT = "'Ma Shan Zheng'";
const FALLBACK_FONTS = "'Noto Serif SC', 'Kaiti SC', KaiTi, serif";

/**
 * @param {string} char   a single character
 * @param {number} count  number of points to produce
 * @returns {Promise<Float32Array>} xyz triplets; the glyph is centred on the
 *   origin and its larger side spans -0.5…0.5 (y up)
 */
export async function sampleGlyph(char, count) {
  const fontSize = Math.round(RESOLUTION * 0.78);
  try {
    // Loads only the unicode-range slice that contains this character.
    await document.fonts.load(`400 ${fontSize}px ${BRUSH_FONT}`, char);
  } catch {
    /* fall back to whatever serif is available */
  }

  const canvas = document.createElement('canvas');
  canvas.width = RESOLUTION;
  canvas.height = RESOLUTION;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.font = `400 ${fontSize}px ${BRUSH_FONT}, ${FALLBACK_FONTS}`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = '#fff';
  context.fillText(char, RESOLUTION / 2, RESOLUTION / 2);

  const { data } = context.getImageData(0, 0, RESOLUTION, RESOLUTION);
  const filled = [];
  let minX = RESOLUTION;
  let maxX = 0;
  let minY = RESOLUTION;
  let maxY = 0;

  for (let y = 0; y < RESOLUTION; y += 1) {
    for (let x = 0; x < RESOLUTION; x += 1) {
      if (data[(y * RESOLUTION + x) * 4 + 3] < 110) continue;
      filled.push(x, y);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  const points = new Float32Array(count * 3);
  const pixels = filled.length / 2;
  if (pixels === 0) return points;

  const centreX = (minX + maxX) / 2;
  const centreY = (minY + maxY) / 2;
  const extent = Math.max(maxX - minX, maxY - minY) || 1;

  for (let i = 0; i < count; i += 1) {
    const pick = Math.floor(Math.random() * pixels) * 2;
    points[i * 3] = (filled[pick] + Math.random() - centreX) / extent;
    points[i * 3 + 1] = -(filled[pick + 1] + Math.random() - centreY) / extent;
    points[i * 3 + 2] = (Math.random() - 0.5) * 0.07;
  }
  return points;
}
