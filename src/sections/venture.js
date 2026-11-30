/** Venture: Turquoise Jackal, co-founded and product-managed by Elham. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import logo from '../assets/images/turquoise-jackal-logo.webp';
import { profile } from '../data/profile.js';
import { arrowUpRight } from '../components/icons.js';
import { qs, qsa } from '../utils/dom.js';

const FEATURES = ['studio', 'board', 'docs', 'ai'];

/** LaTeX source shown in the editor mock-up (purely illustrative). */
const SOURCE_LINES = [
  ['\\documentclass', '{article}'],
  ['\\usepackage', '{tikz}'],
  ['\\title', '{A Clear Result}'],
  ['\\begin', '{document}'],
  ['\\maketitle', ''],
  ['\\section', '{Method}'],
  ['\\begin', '{equation}'],
  ['', '  y = \\sigma(Wx + b)'],
  ['\\end', '{equation}'],
  ['\\end', '{document}'],
];

const sourceLine = ([command, rest], index) => `
  <span class="mock__line" style="--i:${index}"><span class="mock__ln">${index + 1}</span><span><b>${command}</b>${rest}</span></span>`;

const editorMock = () => `
  <div class="mock" aria-hidden="true" data-venture-mock>
    <div class="mock__bar">
      <span class="mock__dots"><i></i><i></i><i></i></span>
      <span class="mock__tab" data-i18n="venture.mock.source"></span>
      <span class="mock__tab mock__tab--muted" data-i18n="venture.mock.preview"></span>
    </div>
    <div class="mock__body">
      <code class="mock__code">${SOURCE_LINES.map(sourceLine).join('')}</code>
      <div class="mock__page">
        <span class="mock__page-title">A Clear Result</span>
        <span class="mock__page-rule"></span>
        <span class="mock__page-heading">1&nbsp;&nbsp;Method</span>
        <span class="mock__page-line"></span>
        <span class="mock__page-line mock__page-line--short"></span>
        <span class="mock__page-equation"><i>y</i> = σ(<i>Wx</i> + <i>b</i>)</span>
        <svg class="mock__diagram" viewBox="0 0 160 56" fill="none">
          <path class="mock__edge" d="M34 28h28M98 28h28" />
          <circle cx="20" cy="28" r="13" /><rect x="62" y="14" width="36" height="28" rx="6" /><circle cx="140" cy="28" r="13" />
        </svg>
        <span class="mock__page-line"></span>
        <span class="mock__page-line mock__page-line--short"></span>
      </div>
    </div>
  </div>`;

const feature = (id, index) => `
  <li class="venture-feature" data-reveal data-reveal-delay="${index * 0.1}" data-spotlight>
    <span class="venture-feature__number">0${index + 1}</span>
    <h3 class="venture-feature__title" data-i18n="venture.features.${id}.title"></h3>
    <p class="venture-feature__text" data-i18n="venture.features.${id}.text"></p>
  </li>`;

export const venture = {
  template() {
    return `
      <section class="section section--solid venture" id="venture" data-theme="jade">
        <div class="venture__aura" aria-hidden="true"></div>
        <div class="container">
          <div class="venture__grid">
            <div class="venture__copy">
              <p class="eyebrow" data-reveal>
                <span class="eyebrow__num">05</span>
                <span class="eyebrow__line"></span>
                <span data-i18n="venture.eyebrow"></span>
                <span class="eyebrow__cn" lang="zh" aria-hidden="true">创业</span>
              </p>
              <p class="venture__role" data-reveal data-i18n="venture.role"></p>
              <h2 class="venture__title" lang="en" data-reveal="words">${profile.venture.name}</h2>
              <p class="venture__tagline" data-reveal data-i18n-html="venture.tagline"></p>
              <p class="venture__text" data-reveal data-i18n="venture.text"></p>
              <p data-reveal>
                <a class="btn btn--primary" href="${profile.venture.url}" target="_blank" rel="noopener" data-magnetic="0.25">
                  <span data-i18n="venture.cta"></span>${arrowUpRight()}
                </a>
              </p>
            </div>

            <div class="venture__visual" data-reveal="fade">
              ${editorMock()}
              <div class="venture__logo" data-venture-logo>
                <span class="venture__logo-ring" aria-hidden="true"></span>
                <img src="${logo}" width="512" height="512" loading="lazy" decoding="async" data-i18n-attr="alt:venture.logoAlt" />
              </div>
            </div>
          </div>

          <ul class="venture-features">${FEATURES.map(feature).join('')}</ul>
        </div>
      </section>`;
  },

  init({ reducedMotion }) {
    const root = qs('.venture');
    const mock = qs('[data-venture-mock]', root);

    // The editor "types" its source and renders the page once it scrolls into view.
    ScrollTrigger.create({
      trigger: mock,
      start: 'top 78%',
      once: true,
      onEnter: () => mock.classList.add('is-live'),
    });

    if (reducedMotion) return;

    gsap.to(qs('[data-venture-logo]', root), {
      yPercent: -28,
      ease: 'none',
      scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true },
    });
    gsap.to(qsa('.venture__aura', root), {
      yPercent: 22,
      ease: 'none',
      scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  },
};
