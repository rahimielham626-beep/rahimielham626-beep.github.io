/** About: biography, a still life and four headline figures. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import stillLife from '../assets/images/about-calligraphy.webp';
import { sectionHead } from '../components/section-head.js';
import { seal } from '../components/seal.js';
import { splitWords } from '../motion/split-text.js';
import { qs, qsa } from '../utils/dom.js';

const STATS = ['years', 'languages', 'markets', 'gpa'];

const stat = (id) => `
  <li class="stat" data-reveal>
    <p class="stat__value">
      <span data-count data-i18n="about.stats.${id}.value"></span><span class="stat__suffix" data-i18n="about.stats.${id}.suffix"></span>
    </p>
    <p class="stat__label" data-i18n="about.stats.${id}.label"></p>
  </li>`;

export const about = {
  template() {
    return `
      <section class="section section--solid about" id="about" data-theme="paper">
        <span class="watermark about__watermark" lang="zh" aria-hidden="true">关于</span>
        <div class="container">
          ${sectionHead({ number: '01', i18nKey: 'about', chinese: '关于' })}

          <div class="about__grid">
            <figure class="about__figure">
              <div class="about__image" data-reveal="clip">
                <img src="${stillLife}" alt="" width="1200" height="1500" loading="lazy" decoding="async" data-about-image />
              </div>
              <figcaption class="about__caption" data-reveal data-reveal-delay="0.5">
                ${seal({ size: 'sm' })}
                <span data-i18n="about.caption"></span>
              </figcaption>
            </figure>

            <div class="about__body">
              <p class="about__lead" data-about-lead data-i18n="about.lead"></p>
              <p data-reveal data-i18n="about.p1"></p>
              <p data-reveal data-i18n="about.p2"></p>
            </div>
          </div>

          <ul class="stats">${STATS.map(stat).join('')}</ul>
        </div>
      </section>`;
  },

  init({ i18n, reducedMotion }) {
    if (reducedMotion) return;
    const root = qs('.about');

    // The image drifts inside its frame as the section scrolls past.
    gsap.fromTo(
      qs('[data-about-image]', root),
      { yPercent: -7 },
      {
        yPercent: 7,
        ease: 'none',
        scrollTrigger: {
          trigger: qs('.about__image', root),
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      },
    );

    gsap.to(qs('.about__watermark', root), {
      yPercent: -18,
      ease: 'none',
      scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true },
    });

    // Lead paragraph: words "ink in" as they are scrolled through.
    const lead = qs('[data-about-lead]', root);
    let leadTween = null;
    const buildLead = () => {
      leadTween?.scrollTrigger?.kill();
      leadTween?.kill();
      const words = splitWords(lead, document.documentElement.lang);
      leadTween = gsap.fromTo(
        words,
        { opacity: 0.14 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: { trigger: lead, start: 'top 82%', end: 'bottom 48%', scrub: 0.6 },
        },
      );
    };
    buildLead();
    i18n.onChange(buildLead);

    // Figures count up once.
    qsa('[data-count]', root).forEach((node) => {
      ScrollTrigger.create({
        trigger: node,
        start: 'top 92%',
        once: true,
        onEnter: () => {
          const final = node.textContent;
          const decimals = (final.split('.')[1] ?? '').length;
          const counter = { value: 0 };
          gsap.to(counter, {
            value: Number.parseFloat(final) || 0,
            duration: 2,
            ease: 'expo.out',
            onUpdate: () => (node.textContent = counter.value.toFixed(decimals)),
            // Hand the text back to the locale file (the language may have changed).
            onComplete: () => (node.textContent = i18n.t(node.dataset.i18n)),
          });
        },
      });
    });
  },
};
