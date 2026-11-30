/**
 * Creates the particle scene when the device can run it and keeps it rendering
 * only while a transparent ("open") section is on screen.
 */
import { InkScene } from './ink-scene.js';
import { isCoarsePointer, isSmallScreen, supportsWebGL } from '../utils/env.js';
import { qsa } from '../utils/dom.js';

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ reducedMotion: boolean }} options
 * @returns {InkScene | null} null when WebGL is unavailable or motion is reduced
 */
export function createScene(canvas, { reducedMotion }) {
  if (reducedMotion || !supportsWebGL()) {
    document.documentElement.classList.add('no-webgl');
    canvas.remove();
    return null;
  }

  let scene;
  try {
    const small = isSmallScreen();
    scene = new InkScene(canvas, {
      count: small ? 15000 : 34000,
      maxPixelRatio: small ? 1.5 : 2,
      pointer: !isCoarsePointer(),
    });
  } catch (error) {
    console.warn('Particle scene disabled:', error);
    document.documentElement.classList.add('no-webgl');
    canvas.remove();
    return null;
  }

  const visible = new Set();
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    });
    scene.setRunning(visible.size > 0);
  });
  qsa('.section--open').forEach((section) => observer.observe(section));

  canvas.classList.add('is-ready');
  return scene;
}
