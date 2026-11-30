/**
 * Declarative scroll reveals.
 *
 *   data-reveal            fade + rise (default)
 *   data-reveal="fade"     fade only
 *   data-reveal="words"    masked word-by-word rise (headings)
 *   data-reveal="clip"     image wipe from the bottom
 *   data-reveal="rule"     horizontal rule drawing from the left
 *   data-reveal-delay="s"  extra delay in seconds
 *
 * Text is split lazily, at the moment it is revealed, so a language switch can
 * simply replace the text of anything that has not appeared yet.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { splitWords } from './split-text.js';
import { qsa } from '../utils/dom.js';

const EFFECTS = {
  up: (element, delay) =>
    gsap.fromTo(
      element,
      { opacity: 0, y: 36 },
      { opacity: 1, y: 0, duration: 1.1, delay, ease: 'expo.out', clearProps: 'transform' },
    ),

  fade: (element, delay) =>
    gsap.fromTo(element, { opacity: 0 }, { opacity: 1, duration: 1.2, delay, ease: 'power2.out' }),

  words: (element, delay) => {
    const words = splitWords(element, document.documentElement.lang);
    gsap.set(element, { visibility: 'visible' });
    return gsap.fromTo(
      words,
      { yPercent: 115, rotate: 4 },
      {
        yPercent: 0,
        rotate: 0,
        duration: 1.15,
        delay,
        ease: 'expo.out',
        stagger: { amount: Math.min(0.6, words.length * 0.045) },
      },
    );
  },

  clip: (element, delay) => {
    const image = element.querySelector('img');
    const timeline = gsap.timeline({ delay });
    timeline.fromTo(
      element,
      { opacity: 1, clipPath: 'inset(100% 0% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', clearProps: 'clipPath' },
    );
    if (image) {
      timeline.fromTo(image, { scale: 1.3 }, { scale: 1, duration: 1.9, ease: 'expo.out' }, 0.1);
    }
    return timeline;
  },

  rule: (element, delay) =>
    gsap.fromTo(
      element,
      { opacity: 1, scaleX: 0, transformOrigin: '0 50%' },
      { scaleX: 1, duration: 1.4, delay, ease: 'expo.inOut' },
    ),
};

/** Turns the motion system on; must run before first paint of revealed content. */
export function enableMotionStyles() {
  document.documentElement.classList.add('has-motion');
}

export function initReveals(root = document) {
  qsa('[data-reveal]', root).forEach((element) => {
    const effect = EFFECTS[element.dataset.reveal] ?? EFFECTS.up;
    const delay = Number.parseFloat(element.dataset.revealDelay ?? '0') || 0;
    ScrollTrigger.create({
      trigger: element,
      start: 'top 90%',
      once: true,
      onEnter: () => effect(element, delay),
    });
  });
}
