/** Small DOM and maths helpers shared across modules. */

export const qs = (selector, root = document) => root.querySelector(selector);
export const qsa = (selector, root = document) => [...root.querySelectorAll(selector)];

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const lerp = (from, to, amount) => from + (to - from) * amount;

/** True when the string contains CJK ideographs. */
export const hasCJK = (text) => /[㐀-鿿]/.test(text);

/** Resolves once the image has loaded and decoded (never rejects). */
export function imageReady(image) {
  if (!image) return Promise.resolve();
  if (image.complete && image.naturalWidth > 0)
    return image.decode?.().catch(() => {}) ?? Promise.resolve();
  return new Promise((resolve) => {
    image.addEventListener('load', resolve, { once: true });
    image.addEventListener('error', resolve, { once: true });
  });
}

/** Rejects nothing: resolves with `undefined` if `promise` takes longer than `ms`. */
export function withTimeout(promise, ms) {
  return Promise.race([promise, new Promise((resolve) => setTimeout(resolve, ms))]);
}
