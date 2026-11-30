/**
 * Languages: proficiency per language, plus an interactive card where the
 * Chinese name 伊丽 is written stroke by stroke — and can be practised.
 */
import HanziWriter from 'hanzi-writer';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { languages as items, SKILLS } from '../data/languages.js';
import { loadStrokeData } from '../data/hanzi.js';
import { profile } from '../data/profile.js';
import { sectionHead } from '../components/section-head.js';
import { brushIcon, replayIcon } from '../components/icons.js';
import { qs, qsa } from '../utils/dom.js';

const MAX_LEVEL = 5;
const TOOL_COUNT = 5;

const meter = (level) =>
  `<span class="meter" role="img" aria-label="${level} / ${MAX_LEVEL}">${Array.from(
    { length: MAX_LEVEL },
    (_, index) => `<i class="${index < level ? 'is-on' : ''}" style="--n:${index}"></i>`,
  ).join('')}</span>`;

const card = (language, index) => `
  <li class="lang-card" data-reveal data-reveal-delay="${index * 0.12}" data-lang-card>
    <p class="lang-card__native lang-card__native--${language.script}"
      lang="${language.id}"${language.script === 'fa' ? ' dir="rtl"' : ''} aria-hidden="true">${language.native}</p>
    <h3 class="lang-card__name" data-i18n="languages.items.${language.id}.name"></h3>
    <p class="lang-card__level" data-i18n="languages.items.${language.id}.level"></p>
    <ul class="lang-card__skills">
      ${SKILLS.map(
        (skill) => `
          <li>
            <span data-i18n="languages.skills.${skill}"></span>
            ${meter(language.levels[skill])}
          </li>`,
      ).join('')}
    </ul>
  </li>`;

export const languages = {
  template() {
    const tools = Array.from(
      { length: TOOL_COUNT },
      (_, index) => `<li class="chip" data-i18n="languages.toolkit.${index}"></li>`,
    ).join('');

    return `
      <section class="section section--solid languages" id="languages" data-theme="ink">
        <div class="container">
          ${sectionHead({ number: '06', i18nKey: 'languages', chinese: '语言', lede: true })}

          <ul class="lang-cards">${items.map(card).join('')}</ul>

          <div class="name-card" data-reveal>
            <div class="name-card__copy">
              <p class="eyebrow"><span class="eyebrow__line"></span><span data-i18n="languages.name.label"></span></p>
              <h3 class="name-card__title" lang="zh" data-i18n="languages.name.title"></h3>
              <p class="name-card__text" data-i18n="languages.name.text"></p>
              <div class="name-card__actions">
                <button class="btn btn--ghost btn--sm" type="button" data-name-replay>
                  ${replayIcon()}<span data-i18n="languages.name.replay"></span>
                </button>
                <button class="btn btn--primary btn--sm" type="button" data-name-practice>
                  ${brushIcon()}<span data-i18n="languages.name.practice"></span>
                </button>
              </div>
              <p class="name-card__hint" role="status" data-name-hint></p>
            </div>
            <div class="name-card__grid" data-lenis-prevent>
              ${[...profile.chineseName]
                .map(
                  (char) =>
                    `<div class="name-card__cell" data-name-char="${char}" aria-label="${char}" role="img"></div>`,
                )
                .join('')}
            </div>
          </div>

          <div class="toolkit" data-reveal>
            <p class="eyebrow"><span class="eyebrow__line"></span><span data-i18n="languages.toolkitLabel"></span></p>
            <ul class="chip-list">${tools}</ul>
          </div>
        </div>
      </section>`;
  },

  init({ i18n, reducedMotion }) {
    const root = qs('.languages');

    // Meters fill when their card scrolls into view.
    qsa('[data-lang-card]', root).forEach((element) => {
      ScrollTrigger.create({
        trigger: element,
        start: 'top 85%',
        once: true,
        onEnter: () => element.classList.add('is-visible'),
      });
    });

    initNameCard(root, { i18n, reducedMotion });
  },
};

function initNameCard(root, { i18n, reducedMotion }) {
  const cells = qsa('[data-name-char]', root);
  const hint = qs('[data-name-hint]', root);
  let writers = [];
  /** Bumped whenever a new sequence starts, so a stale one stops quietly. */
  let run = 0;

  const createWriters = () => {
    writers = cells.map((cell) => {
      cell.replaceChildren();
      const size = cell.clientWidth;
      return HanziWriter.create(cell, cell.dataset.nameChar, {
        width: size,
        height: size,
        padding: size * 0.1,
        showCharacter: reducedMotion,
        showOutline: true,
        strokeColor: '#f3ecdd',
        radicalColor: '#e0432a',
        outlineColor: 'rgba(243, 236, 221, 0.1)',
        drawingColor: '#d9b36a',
        highlightColor: '#d9b36a',
        drawingWidth: Math.max(8, size * 0.05),
        strokeAnimationSpeed: 1.1,
        delayBetweenStrokes: 140,
        charDataLoader: loadStrokeData,
      });
    });
  };

  const setHint = (key) => {
    hint.dataset.key = key ?? '';
    hint.textContent = key ? i18n.t(key) : '';
  };

  const animate = async () => {
    const current = (run += 1);
    setHint(null);
    writers.forEach((writer) => {
      writer.cancelQuiz();
      writer.hideCharacter({ duration: 0 });
    });
    for (const writer of writers) {
      if (current !== run) return;
      await writer.animateCharacter();
    }
  };

  const practise = async () => {
    const current = (run += 1);
    setHint('languages.name.hint');
    writers.forEach((writer) => {
      writer.cancelQuiz();
      writer.hideCharacter({ duration: 0 });
    });
    for (const writer of writers) {
      if (current !== run) return;
      await new Promise((resolve) => {
        writer.quiz({ showHintAfterMisses: 2, onComplete: resolve });
      });
    }
    if (current === run) setHint('languages.name.done');
  };

  createWriters();

  ScrollTrigger.create({
    trigger: qs('.name-card', root),
    start: 'top 70%',
    once: true,
    onEnter: () => {
      if (!reducedMotion) animate();
    },
  });

  qs('[data-name-replay]', root).addEventListener('click', animate);
  qs('[data-name-practice]', root).addEventListener('click', practise);
  i18n.onChange(() => setHint(hint.dataset.key || null));

  // The writers are sized in pixels: rebuild them if the cells change size.
  let width = cells[0].clientWidth;
  window.addEventListener('resize', () => {
    if (cells[0].clientWidth === width) return;
    width = cells[0].clientWidth;
    run += 1;
    setHint(null);
    createWriters();
    writers.forEach((writer) => writer.showCharacter({ duration: 0 }));
  });
}
