/**
 * Stroke data for the characters that are drawn stroke by stroke (the Chinese
 * name 伊丽). Bundled locally so Hanzi Writer never has to call a CDN.
 */
import yi from 'hanzi-writer-data/伊.json';
import li from 'hanzi-writer-data/丽.json';

const STROKE_DATA = { 伊: yi, 丽: li };

/** Number of strokes in a bundled character. */
export const strokeCount = (char) => STROKE_DATA[char]?.strokes.length ?? 0;

/** `charDataLoader` implementation for Hanzi Writer. */
export function loadStrokeData(char, onLoad) {
  onLoad(STROKE_DATA[char]);
}
