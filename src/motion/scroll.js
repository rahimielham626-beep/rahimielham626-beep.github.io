/**
 * Smooth scrolling (Lenis) wired into GSAP's ticker and ScrollTrigger, plus
 * in-page anchor navigation. With reduced motion the browser's native
 * scrolling is used instead.
 */
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function createScroll({ reducedMotion }) {
  const lenis = reducedMotion ? null : new Lenis({ lerp: 0.105, wheelMultiplier: 1 });

  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  function scrollTo(target, { immediate = false } = {}) {
    if (lenis) {
      lenis.scrollTo(target, { immediate, duration: 1.5 });
      return;
    }
    const element = typeof target === 'string' ? document.querySelector(target) : target;
    if (typeof target === 'number') window.scrollTo({ top: target });
    else element?.scrollIntoView({ block: 'start' });
  }

  /** Routes clicks on same-page links through the smooth scroller. */
  function bindAnchors(root = document) {
    root.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      const target = hash === '#top' ? 0 : document.querySelector(hash);
      if (target === null) return;
      event.preventDefault();
      scrollTo(target);
      if (hash !== '#top') window.history.replaceState(null, '', hash);
    });
  }

  return {
    lenis,
    scrollTo,
    bindAnchors,
    stop: () => lenis?.stop(),
    start: () => lenis?.start(),
    refresh: () => ScrollTrigger.refresh(),
  };
}
