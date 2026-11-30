/**
 * Floating header: brand seal, primary navigation, language switch and the
 * full-screen menu used on small screens.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LOCALES } from '../i18n/index.js';
import { profile } from '../data/profile.js';
import { seal } from '../components/seal.js';
import { arrowUpRight, downloadIcon } from '../components/icons.js';
import { qs, qsa } from '../utils/dom.js';

const NAV_ITEMS = ['about', 'expertise', 'trade', 'experience', 'venture', 'languages', 'contact'];

/** Greeting shown on the curtain while the language changes. */
const GREETINGS = { en: 'Hello', zh: '你好', de: 'Hallo' };

const languageSwitch = () => `
  <div class="lang" role="group" data-lang-switch data-i18n-attr="aria-label:a11y.language">
    <span class="lang__thumb" aria-hidden="true"></span>
    ${LOCALES.map(
      (locale) =>
        `<button class="lang__btn" type="button" data-locale="${locale.code}" lang="${locale.htmlLang}" title="${locale.name}">${locale.label}</button>`,
    ).join('')}
  </div>`;

export const header = {
  template() {
    return `
      <div class="scroll-progress" aria-hidden="true"></div>
      <header class="header" data-header>
        <div class="header__inner container">
          <a class="brand" href="#top" aria-label="${profile.name}">
            ${seal({ size: 'sm', row: true })}
            <span class="brand__name">${profile.name}</span>
          </a>
          <nav class="nav" data-i18n-attr="aria-label:a11y.primaryNav">
            <ul class="nav__list">
              ${NAV_ITEMS.slice(0, -1)
                .map(
                  (id) =>
                    `<li><a class="nav__link" href="#${id}" data-nav="${id}" data-i18n="nav.${id}"></a></li>`,
                )
                .join('')}
            </ul>
          </nav>
          <div class="header__tools">
            ${languageSwitch()}
            <a class="btn btn--primary btn--sm header__cta" href="#contact">
              <span data-i18n="nav.cta"></span>${arrowUpRight()}
            </a>
            <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="menu"
              data-i18n-attr="aria-label:a11y.menuOpen">
              <span></span><span></span>
            </button>
          </div>
        </div>
      </header>
      <div class="menu" id="menu">
        <ul class="menu__list">
          ${NAV_ITEMS.map(
            (id, index) =>
              `<li><a class="menu__link" href="#${id}" style="--i:${index}" data-i18n="nav.${id}"></a></li>`,
          ).join('')}
        </ul>
        <div class="menu__foot">
          <a class="link" href="mailto:${profile.email}">${profile.email}</a>
          <a class="link" download data-i18n-attr="href:cv.file">
            ${downloadIcon('menu__icon')}<span data-i18n="cv.download"></span>
          </a>
        </div>
      </div>
      <div class="lang-wipe" aria-hidden="true"><span class="lang-wipe__text"></span></div>`;
  },

  init({ i18n, scroll, reducedMotion }) {
    const element = qs('[data-header]');
    const progress = qs('.scroll-progress');

    // Scroll state: glass background after the first screen, hide on the way down.
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const y = self.scroll();
        progress.style.setProperty('--progress', self.progress.toFixed(4));
        element.classList.toggle('is-scrolled', y > 40);
        element.classList.toggle('is-hidden', self.direction === 1 && y > window.innerHeight * 0.6);
      },
    });

    // Highlight the link of the section currently in view.
    const links = qsa('[data-nav]');
    links.forEach((link) => {
      const section = qs(`#${link.dataset.nav}`);
      if (!section) return;
      ScrollTrigger.create({
        trigger: section,
        start: 'top 45%',
        end: 'bottom 45%',
        onToggle: (self) => link.classList.toggle('is-active', self.isActive),
      });
    });

    initLanguageSwitch({ i18n, scroll, reducedMotion });
    initMenu({ i18n, scroll });
  },
};

function initLanguageSwitch({ i18n, scroll, reducedMotion }) {
  const group = qs('[data-lang-switch]');
  const buttons = qsa('.lang__btn', group);
  const wipe = qs('.lang-wipe');
  const wipeText = qs('.lang-wipe__text');
  let busy = false;

  const sync = () => {
    const index = LOCALES.findIndex((locale) => locale.code === i18n.locale);
    group.style.setProperty('--lang-index', index);
    buttons.forEach((button) =>
      button.setAttribute('aria-pressed', String(button.dataset.locale === i18n.locale)),
    );
  };

  const change = (code) => {
    i18n.setLocale(code);
    sync();
    scroll.refresh();
  };

  group.addEventListener('click', (event) => {
    const button = event.target.closest('.lang__btn');
    if (!button || busy || button.dataset.locale === i18n.locale) return;
    const code = button.dataset.locale;

    if (reducedMotion) {
      change(code);
      return;
    }

    // An ink curtain sweeps across, the language changes behind it, it sweeps away.
    busy = true;
    wipeText.textContent = GREETINGS[code] ?? '';
    wipeText.lang = LOCALES.find((locale) => locale.code === code).htmlLang;
    gsap
      .timeline({ onComplete: () => (busy = false) })
      .set(wipe, { visibility: 'visible', clipPath: 'inset(0% 100% 0% 0%)' })
      .to(wipe, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'expo.inOut' })
      .fromTo(
        wipeText,
        { yPercent: 60, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.5, ease: 'expo.out' },
        '-=0.25',
      )
      .add(() => change(code))
      .to(wipeText, { yPercent: -60, opacity: 0, duration: 0.35, ease: 'power2.in' }, '+=0.2')
      .to(wipe, { clipPath: 'inset(0% 0% 0% 100%)', duration: 0.7, ease: 'expo.inOut' }, '-=0.1')
      .set(wipe, { visibility: 'hidden' });
  });

  sync();
}

function initMenu({ i18n, scroll }) {
  const toggle = qs('.menu-toggle');
  const menu = qs('.menu');

  const setOpen = (open) => {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', i18n.t(open ? 'a11y.menuClose' : 'a11y.menuOpen'));
    document.body.classList.toggle('is-locked', open);
    if (open) scroll.stop();
    else scroll.start();
  };

  toggle.addEventListener('click', () => setOpen(!menu.classList.contains('is-open')));
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('is-open')) setOpen(false);
  });
  // Leaving the small-screen layout closes the menu.
  window.matchMedia('(min-width: 62rem)').addEventListener('change', (event) => {
    if (event.matches) setOpen(false);
  });
}
