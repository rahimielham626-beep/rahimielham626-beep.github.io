/** Contact and footer — the closing call to action over the particle ribbon. */
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { profile } from '../data/profile.js';
import { seal } from '../components/seal.js';
import {
  arrowUp,
  arrowUpRight,
  copyIcon,
  downloadIcon,
  linkedinIcon,
} from '../components/icons.js';
import { createRotator } from '../components/rotator.js';
import { isSmallScreen } from '../utils/env.js';
import { qs } from '../utils/dom.js';

/** Ribbon placement behind the contact section, as viewport fractions. */
const RIBBON = {
  wide: { x: 0.1, y: 0.06, tilt: -0.16, amp: 0.13, width: 0.17 },
  narrow: { x: 0, y: 0.1, tilt: -0.45, amp: 0.08, width: 0.13 },
};

export const contact = {
  template() {
    return `
      <section class="section section--open contact" id="contact" data-theme="ink">
        <div class="container contact__inner">
          <p class="eyebrow" data-reveal>
            <span class="eyebrow__num">08</span>
            <span class="eyebrow__line"></span>
            <span data-i18n="contact.eyebrow"></span>
            <span class="eyebrow__cn" lang="zh" aria-hidden="true">联系</span>
          </p>

          <p class="contact__greeting" aria-hidden="true" data-reveal><span data-contact-greeting></span></p>
          <h2 class="contact__title" data-reveal="words" data-i18n-html="contact.title"></h2>
          <p class="contact__text" data-reveal data-i18n="contact.text"></p>

          <div class="contact__email" data-reveal>
            <a class="contact__email-link" href="mailto:${profile.email}" data-magnetic="0.12">
              <span>${profile.email}</span>${arrowUpRight('contact__email-icon')}
            </a>
            <button class="btn btn--ghost btn--sm" type="button" data-copy-email>
              ${copyIcon()}<span data-copy-label data-i18n="contact.copy"></span>
            </button>
          </div>

          <p class="contact__cv" data-reveal>
            <a class="btn btn--primary" download data-magnetic="0.2" data-i18n-attr="href:cv.file">
              ${downloadIcon()}<span data-i18n="cv.download"></span>
            </a>
            <span class="contact__cv-hint" data-i18n="cv.hint"></span>
          </p>

          <dl class="contact__meta" data-reveal>
            <div>
              <dt data-i18n="contact.linkedinLabel"></dt>
              <dd>
                <a class="link" href="${profile.linkedin.url}" target="_blank" rel="noopener me">
                  ${linkedinIcon('contact__meta-icon')}<span>${profile.linkedin.handle}</span>
                </a>
              </dd>
            </div>
            <div>
              <dt data-i18n="contact.locationLabel"></dt>
              <dd data-i18n="contact.location"></dd>
            </div>
            <div>
              <dt data-i18n="contact.availabilityLabel"></dt>
              <dd data-i18n="contact.availability"></dd>
            </div>
          </dl>
        </div>

        <footer class="footer container">
          <a class="brand" href="#top" data-i18n-attr="aria-label:a11y.backToTop">
            ${seal({ size: 'sm', row: true })}
            <span class="brand__name">${profile.name}</span>
          </a>
          <p class="footer__note">
            © ${new Date().getFullYear()} ${profile.name} · <span lang="zh">${profile.chineseName}</span>.
            <span data-i18n="footer.rights"></span> <span data-i18n="footer.made"></span>
          </p>
          <a class="footer__top" href="#top">
            <span data-i18n="footer.top"></span>${arrowUp()}
          </a>
        </footer>
      </section>`;
  },

  init({ i18n, scene, reducedMotion }) {
    const root = qs('.contact');

    const rotator = createRotator(qs('[data-contact-greeting]', root), {
      getItems: () => i18n.get('contact.greetings'),
      interval: 2400,
      reducedMotion,
    });
    i18n.onChange(() => rotator.refresh());

    ScrollTrigger.create({
      trigger: root,
      start: 'top bottom',
      onToggle: (self) => {
        if (self.isActive) rotator.start();
        else rotator.stop();
        if (self.isActive) scene?.setRibbonLayout(isSmallScreen() ? RIBBON.narrow : RIBBON.wide);
      },
    });

    // Copy the address, confirm briefly, then restore the label.
    const button = qs('[data-copy-email]', root);
    const label = qs('[data-copy-label]', root);
    let resetTimer = null;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(profile.email);
      } catch {
        return; // Clipboard unavailable (e.g. insecure context): the mailto link remains.
      }
      label.dataset.i18n = 'contact.copied';
      label.textContent = i18n.t('contact.copied');
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        label.dataset.i18n = 'contact.copy';
        label.textContent = i18n.t('contact.copy');
      }, 2000);
    });
  },
};
