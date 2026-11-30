/**
 * Application shell: renders every section, wires the shared services
 * (i18n, smooth scroll, particle scene) and runs the opening sequence.
 */
import { i18n } from './i18n/index.js';
import { createScroll } from './motion/scroll.js';
import { enableMotionStyles, initReveals } from './motion/reveals.js';
import { createScene } from './webgl/scene-director.js';
import { cursorTemplate, initCursor } from './components/cursor.js';
import { initPointerEffects } from './components/pointer-effects.js';
import { preloaderTemplate, runPreloader } from './components/preloader.js';
import { isCoarsePointer, prefersReducedMotion } from './utils/env.js';
import { imageReady, qs, withTimeout } from './utils/dom.js';

import { header } from './sections/header.js';
import { hero } from './sections/hero.js';
import { marquee } from './sections/marquee.js';
import { about } from './sections/about.js';
import { expertise } from './sections/expertise.js';
import { trade } from './sections/trade.js';
import { experience } from './sections/experience.js';
import { venture } from './sections/venture.js';
import { languages } from './sections/languages.js';
import { education } from './sections/education.js';
import { contact } from './sections/contact.js';

/** Page order. Each section exposes `template(context)` and optionally `init(context)`. */
const SECTIONS = [
  hero,
  marquee,
  about,
  expertise,
  trade,
  experience,
  venture,
  languages,
  education,
  contact,
];

/** Longest the preloader waits for fonts and the portrait before giving up. */
const ASSET_TIMEOUT = 4000;

/**
 * Fonts the first screen cannot do without: [CSS font shorthand, sample text].
 * Everything else (notably the many CJK slices) keeps loading in the background.
 */
const CRITICAL_FONTS = [
  ['400 1em "Fraunces Variable"', 'Elham'],
  ['italic 400 1em "Fraunces Variable"', 'Rahimi'],
  ['500 1em "Manrope Variable"', 'Elham'],
  ['400 1em "Ma Shan Zheng"', '伊丽译'],
];

const loadFont = ([font, text]) => document.fonts.load(font, text).catch(() => {});

export async function createApp(root) {
  const reducedMotion = prefersReducedMotion();
  const coarsePointer = isCoarsePointer();
  if (!reducedMotion) enableMotionStyles();

  i18n.applyDocumentMeta();

  const renderContext = { i18n };
  root.innerHTML = `
    ${preloaderTemplate()}
    <canvas class="scene" aria-hidden="true"></canvas>
    <div class="grain" aria-hidden="true"></div>
    ${header.template(renderContext)}
    <main id="main">${SECTIONS.map((section) => section.template(renderContext)).join('')}</main>
    ${cursorTemplate()}`;
  i18n.apply(root);

  const scroll = createScroll({ reducedMotion });
  const scene = createScene(qs('.scene', root), { reducedMotion });
  const context = { i18n, scroll, scene, reducedMotion, coarsePointer };

  scroll.bindAnchors(root);
  header.init(context);
  SECTIONS.forEach((section) => section.init?.(context));
  initCursor(context);
  initPointerEffects(context, root);

  // Start at the top so the opening sequence is always seen in full.
  window.history.scrollRestoration = 'manual';
  if (!window.location.hash) scroll.scrollTo(0, { immediate: true });

  const assetsReady = withTimeout(
    Promise.all([...CRITICAL_FONTS.map(loadFont), imageReady(qs('.portrait__image', root))]),
    ASSET_TIMEOUT,
  );
  scroll.stop();
  await runPreloader({ reducedMotion, assetsReady });
  scroll.start();

  hero.intro(context);
  if (!reducedMotion) initReveals(root);

  // Late-loading fonts and images change section heights.
  scroll.refresh();
  document.fonts.ready.then(() => scroll.refresh());
  window.addEventListener('load', () => scroll.refresh());

  if (window.location.hash) {
    const target = document.querySelector(window.location.hash);
    if (target) scroll.scrollTo(target, { immediate: true });
  }
}
