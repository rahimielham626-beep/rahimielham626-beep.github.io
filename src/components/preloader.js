/**
 * Opening sequence: the Chinese name 伊丽 is written stroke by stroke while the
 * first assets load, then the curtain lifts.
 */
import HanziWriter from 'hanzi-writer';
import { gsap } from 'gsap';
import { loadStrokeData, strokeCount } from '../data/hanzi.js';
import { profile } from '../data/profile.js';
import { qs, qsa } from '../utils/dom.js';

export function preloaderTemplate() {
  const glyphs = [...profile.chineseName]
    .map((char) => `<div class="preloader__glyph" data-char="${char}"></div>`)
    .join('');
  return `
    <div class="preloader" role="status">
      <div class="preloader__inner">
        <div class="preloader__glyphs" lang="zh" aria-label="${profile.chineseName}">${glyphs}</div>
        <div class="preloader__meta">
          <p class="preloader__greeting" data-i18n="preloader.greeting"></p>
          <div class="preloader__bar"><span></span></div>
          <span class="preloader__count" aria-hidden="true">0</span>
        </div>
      </div>
    </div>`;
}

/**
 * @param {{ reducedMotion: boolean, assetsReady: Promise<unknown> }} options
 * @returns {Promise<void>} resolves when the curtain starts to lift
 */
export async function runPreloader({ reducedMotion, assetsReady }) {
  const root = qs('.preloader');
  if (!root) return;

  if (reducedMotion) {
    await assetsReady;
    root.remove();
    return;
  }

  document.body.classList.add('is-locked');
  const bar = qs('.preloader__bar span', root);
  const count = qs('.preloader__count', root);
  const progress = { value: 0 };

  const render = () => {
    bar.style.setProperty('--progress', progress.value / 100);
    count.textContent = Math.round(progress.value);
  };
  /** Eases the counter towards `value` (0–100). */
  const advance = (value, duration = 0.45) =>
    gsap.to(progress, { value, duration, ease: 'power2.out', overwrite: true, onUpdate: render });

  // The counter follows the strokes actually written, up to 90%; the rest is
  // held back until fonts and the portrait are ready.
  const writeName = async () => {
    const targets = qsa('.preloader__glyph', root);
    const total = targets.reduce((sum, target) => sum + strokeCount(target.dataset.char), 0);
    let written = 0;

    for (const target of targets) {
      const size = target.clientWidth;
      const writer = HanziWriter.create(target, target.dataset.char, {
        width: size,
        height: size,
        padding: size * 0.06,
        showCharacter: false,
        showOutline: true,
        strokeColor: '#f3ecdd',
        radicalColor: '#e0432a',
        outlineColor: 'rgba(243, 236, 221, 0.07)',
        strokeAnimationSpeed: 3.4,
        charDataLoader: loadStrokeData,
      });
      for (let stroke = 0; stroke < strokeCount(target.dataset.char); stroke += 1) {
        await writer.animateStroke(stroke);
        written += 1;
        advance((written / total) * 90);
      }
    }
  };

  await Promise.all([writeName(), assetsReady]);
  await advance(100, 0.4);

  await new Promise((resolve) => {
    gsap
      .timeline({
        onComplete: () => {
          root.remove();
        },
      })
      .to(qs('.preloader__inner', root), {
        y: -40,
        opacity: 0,
        duration: 0.6,
        ease: 'power3.in',
        delay: 0.25,
      })
      .add(() => {
        document.body.classList.remove('is-locked');
        resolve();
      })
      .to(root, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1, ease: 'expo.inOut' }, '<');
  });
}
