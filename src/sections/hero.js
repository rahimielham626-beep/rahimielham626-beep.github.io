/**
 * Hero: name, rotating role, portrait and the opening animation that plays
 * once the preloader lifts.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import portrait from '../assets/images/portrait.webp';
import portraitSmall from '../assets/images/portrait-sm.webp';
import mountains from '../assets/images/hero-ink-landscape.webp';
import { profile } from '../data/profile.js';
import { seal } from '../components/seal.js';
import { arrowUpRight, downloadIcon } from '../components/icons.js';
import { createRotator } from '../components/rotator.js';
import { isSmallScreen } from '../utils/env.js';
import { qs, qsa } from '../utils/dom.js';

/** Ribbon placement behind the hero, as viewport fractions. */
const RIBBON = {
  wide: { x: 0.04, y: -0.2, tilt: 0.2, amp: 0.1, width: 0.15 },
  narrow: { x: 0, y: -0.08, tilt: 0.5, amp: 0.07, width: 0.12 },
};

const letters = (word) =>
  [...word].map((char) => `<span class="hero__char"><span>${char}</span></span>`).join('');

export const hero = {
  template() {
    return `
      <section class="hero section--open" id="top" data-theme="ink">
        <div class="hero__bg" aria-hidden="true">
          <img class="hero__mountains" src="${mountains}" alt="" width="1920" height="1080" decoding="async" />
        </div>

        <div class="container hero__inner">
          <div class="hero__copy">
            <p class="hero__status" data-hero-fade>
              <span class="pulse-dot"></span><span data-i18n="hero.status"></span>
            </p>

            <h1 class="hero__name" lang="en" aria-label="${profile.name}">
              <span class="hero__name-line" aria-hidden="true">${letters(profile.firstName)}</span>
              <span class="hero__name-line hero__name-line--last" aria-hidden="true">
                <em>${letters(profile.lastName)}</em>
                <span class="hero__seal" data-hero-seal>${seal({ size: 'lg' })}</span>
              </span>
            </h1>

            <p class="hero__role" data-hero-fade>
              <span class="hero__role-rule" aria-hidden="true"></span>
              <span data-hero-roles></span>
            </p>

            <p class="hero__lead" data-hero-fade data-i18n="hero.lead"></p>

            <div class="hero__actions" data-hero-fade>
              <a class="btn btn--primary" href="#contact" data-magnetic="0.25">
                <span data-i18n="hero.ctaPrimary"></span>${arrowUpRight()}
              </a>
              <a class="btn btn--ghost" download data-magnetic="0.25" data-i18n-attr="href:cv.file">
                <span data-i18n="cv.download"></span>${downloadIcon()}
              </a>
            </div>
          </div>

          <div class="hero__visual">
            <div class="portrait" data-tilt="6" data-hero-portrait>
              <span class="portrait__sun" aria-hidden="true"></span>
              <span class="portrait__outline" aria-hidden="true"></span>
              <div class="portrait__frame">
                <img class="portrait__image" src="${portrait}"
                  srcset="${portraitSmall} 640w, ${portrait} 1100w"
                  sizes="(max-width: 48rem) 78vw, 34vw"
                  width="1100" height="1100" fetchpriority="high"
                  data-i18n-attr="alt:a11y.portraitAlt" />
              </div>
              <span class="portrait__script" lang="zh" aria-hidden="true">翻译 · 贸易 · 产品</span>
              <div class="portrait__badge" aria-hidden="true">
                <svg class="portrait__ring" viewBox="0 0 200 200">
                  <defs>
                    <path id="portrait-ring-path" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
                  </defs>
                  <text><textPath href="#portrait-ring-path" textLength="496" data-i18n="hero.ring"></textPath></text>
                </svg>
                <span class="portrait__badge-core" lang="zh">译</span>
              </div>
            </div>
          </div>
        </div>

        <div class="container hero__foot" data-hero-fade>
          <a class="hero__scroll" href="#about">
            <span class="hero__scroll-line" aria-hidden="true"></span>
            <span data-i18n="hero.scroll"></span>
          </a>
          <ul class="chip-list hero__chips">
            <li class="chip" data-i18n="hero.chipLanguages"></li>
            <li class="chip" data-i18n="hero.chipCorridor"></li>
          </ul>
        </div>
      </section>`;
  },

  init({ i18n, scene, reducedMotion }) {
    const root = qs('.hero');

    this.rotator = createRotator(qs('[data-hero-roles]', root), {
      getItems: () => i18n.get('hero.roles'),
      reducedMotion,
    });
    i18n.onChange(() => this.rotator.refresh());

    const ribbonLayout = () => (isSmallScreen() ? RIBBON.narrow : RIBBON.wide);
    if (scene) {
      scene.setRibbonLayout(ribbonLayout(), { immediate: true });
      ScrollTrigger.create({
        trigger: root,
        start: 'top bottom',
        end: 'bottom top',
        onEnter: () => scene.setRibbonLayout(ribbonLayout()),
        onEnterBack: () => scene.setRibbonLayout(ribbonLayout()),
      });
    }

    if (reducedMotion) return;

    // Depth on scroll: the landscape and the portrait drift at different speeds.
    gsap.to(qs('.hero__mountains', root), {
      yPercent: 14,
      ease: 'none',
      scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
    });
    gsap.to(qs('.hero__visual', root), {
      yPercent: -9,
      ease: 'none',
      scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
    });

    // Hidden until the intro plays.
    gsap.set(qsa('.hero__char > span', root), { yPercent: 118 });
    gsap.set(qsa('[data-hero-fade]', root), { opacity: 0, y: 28 });
    gsap.set(qs('[data-hero-seal]', root), { opacity: 0, scale: 2.2, rotate: -24 });
    gsap.set(qs('[data-hero-portrait]', root), { opacity: 0, y: 60 });
    gsap.set(qs('.portrait__frame', root), {
      clipPath: 'inset(100% 0% 0% 0% round 999px 999px 1.5rem 1.5rem)',
    });
    gsap.set(qs('.portrait__image', root), { scale: 1.35 });
    gsap.set(qsa('.portrait__badge, .portrait__script, .portrait__outline, .portrait__sun', root), {
      opacity: 0,
    });
    gsap.set(qs('.hero__mountains', root), { opacity: 0, scale: 1.12 });
  },

  /** Opening animation — call when the preloader starts to lift. */
  intro({ reducedMotion }) {
    this.rotator.start();
    if (reducedMotion) return;
    const root = qs('.hero');

    gsap
      .timeline({ defaults: { ease: 'expo.out' }, delay: 0.25 })
      .to(
        qs('.hero__mountains', root),
        { opacity: 1, scale: 1, duration: 2.6, ease: 'power2.out' },
        0,
      )
      .to(qsa('.hero__char > span', root), { yPercent: 0, duration: 1.5, stagger: 0.045 }, 0.1)
      .to(qs('[data-hero-portrait]', root), { opacity: 1, y: 0, duration: 1.6 }, 0.3)
      .to(
        qs('.portrait__frame', root),
        {
          clipPath: 'inset(0% 0% 0% 0% round 999px 999px 1.5rem 1.5rem)',
          duration: 1.7,
          ease: 'expo.inOut',
        },
        0.3,
      )
      .to(qs('.portrait__image', root), { scale: 1, duration: 2.2 }, 0.45)
      .to(
        qsa('.portrait__outline, .portrait__sun', root),
        { opacity: 1, duration: 1.4, stagger: 0.15 },
        1.0,
      )
      .to(
        qs('[data-hero-seal]', root),
        { opacity: 1, scale: 1, rotate: -7, duration: 0.55, ease: 'back.out(2.2)' },
        1.15,
      )
      .to(qsa('[data-hero-fade]', root), { opacity: 1, y: 0, duration: 1.2, stagger: 0.09 }, 0.75)
      .to(
        qsa('.portrait__badge, .portrait__script', root),
        { opacity: 1, duration: 1.2, stagger: 0.15 },
        1.4,
      );
  },
};
