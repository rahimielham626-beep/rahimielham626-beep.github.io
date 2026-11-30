/**
 * Expertise — "Six characters. One professional."
 *
 * A pinned stage: as the visitor scrolls, the particle scene condenses into one
 * Chinese character after another while the matching capability is described
 * beside it. Without WebGL the characters are shown as brush-script text.
 */
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { expertise as items, EXPERTISE_POINTS } from '../data/expertise.js';
import { sectionHead } from '../components/section-head.js';
import { isSmallScreen } from '../utils/env.js';
import { qs, qsa } from '../utils/dom.js';

/** Where the particle glyph sits on the stage, as viewport fractions. */
const GLYPH_LAYOUT = {
  wide: { x: -0.24, y: -0.01, scale: 0.6 },
  narrow: { x: 0, y: 0.25, scale: 0.5 },
};

const pad = (number) => String(number).padStart(2, '0');

const panel = (item, index) => {
  const key = `expertise.items.${item.id}`;
  const points = Array.from(
    { length: EXPERTISE_POINTS },
    (_, i) => `<li data-i18n="${key}.points.${i}"></li>`,
  ).join('');

  return `
    <article class="glyph-panel" data-step="${index}">
      <p class="glyph-panel__index">${pad(index + 1)}<span> / ${pad(items.length)}</span></p>
      <p class="glyph-panel__glyph">
        <span class="glyph-panel__char" lang="zh">${item.glyph}</span>
        <span class="glyph-panel__reading">
          <span class="glyph-panel__pinyin">${item.pinyin}</span>
          <span class="glyph-panel__meaning" data-i18n="${key}.meaning"></span>
        </span>
      </p>
      <h3 class="glyph-panel__title" data-i18n="${key}.title"></h3>
      <p class="glyph-panel__text" data-i18n="${key}.text"></p>
      <ul class="glyph-panel__points">${points}</ul>
    </article>`;
};

export const expertise = {
  template() {
    return `
      <section class="section section--open glyphs" id="expertise" data-theme="ink">
        <div class="container">
          ${sectionHead({ number: '02', i18nKey: 'expertise', chinese: '专长', lede: true })}
        </div>

        <div class="glyphs__track" style="--steps:${items.length}">
          <div class="glyphs__stage">
            <div class="container glyphs__layout">
              <div class="glyphs__figure" aria-hidden="true">
                <span class="glyphs__fallback" lang="zh">${items[0].glyph}</span>
              </div>
              <div class="glyphs__panels">${items.map(panel).join('')}</div>
            </div>

            <ol class="glyphs__rail container" aria-hidden="true">
              ${items
                .map(
                  (item, index) =>
                    `<li class="glyphs__tick" data-tick="${index}"><span lang="zh">${item.glyph}</span></li>`,
                )
                .join('')}
            </ol>
          </div>
        </div>
      </section>`;
  },

  init({ scene, scroll }) {
    const root = qs('.glyphs');
    const track = qs('.glyphs__track', root);
    const panels = qsa('.glyph-panel', root);
    const ticks = qsa('.glyphs__tick', root);
    const fallback = qs('.glyphs__fallback', root);

    let step = -1;
    let onStage = false;

    const glyphLayout = () => (isSmallScreen() ? GLYPH_LAYOUT.narrow : GLYPH_LAYOUT.wide);

    const setStep = (next) => {
      if (next === step) return;
      step = next;
      panels.forEach((node, index) => {
        node.classList.toggle('is-active', index === step);
        node.classList.toggle('is-past', index < step);
        node.toggleAttribute('inert', index !== step);
      });
      ticks.forEach((node, index) => {
        node.classList.toggle('is-active', index === step);
        node.classList.toggle('is-done', index < step);
      });
      fallback.textContent = items[step].glyph;
      if (onStage) scene?.showGlyph(items[step].glyph);
    };

    setStep(0);

    // Which capability is showing, driven by progress through the pinned track.
    ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) =>
        setStep(Math.min(items.length - 1, Math.floor(self.progress * items.length))),
    });

    // Clicking a tick jumps to that character.
    ticks.forEach((tick, index) => {
      tick.addEventListener('click', () => {
        const start = track.getBoundingClientRect().top + window.scrollY;
        const distance = track.offsetHeight - window.innerHeight;
        scroll.scrollTo(start + (distance * (index + 0.5)) / items.length);
      });
    });

    if (!scene) return;

    scene.setGlyphLayout(glyphLayout(), { immediate: true });
    scene.prepareGlyphs(items.map((item) => item.glyph));
    window.addEventListener('resize', () =>
      scene.setGlyphLayout(glyphLayout(), { immediate: true }),
    );

    // Particles gather into characters only while the stage is in view.
    ScrollTrigger.create({
      trigger: track,
      start: 'top 18%',
      end: 'bottom 70%',
      onToggle: (self) => {
        onStage = self.isActive;
        root.classList.toggle('is-on-stage', onStage);
        if (onStage) scene.showGlyph(items[Math.max(0, step)].glyph);
        else scene.showRibbon();
      },
    });
  },
};
