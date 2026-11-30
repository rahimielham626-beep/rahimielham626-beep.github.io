/**
 * Cycles through a list of short phrases with a masked slide transition.
 * The list is read through `getItems()` on every tick, so it follows the
 * active language automatically.
 *
 * @param {HTMLElement} element
 * @param {{ getItems: () => string[], interval?: number, reducedMotion?: boolean }} options
 */
import { gsap } from 'gsap';

export function createRotator(element, { getItems, interval = 2600, reducedMotion = false }) {
  let index = 0;
  let timer = null;

  element.classList.add('rotator');
  element.innerHTML = '<span class="rotator__item"></span>';
  const item = element.firstElementChild;

  const render = () => {
    const items = getItems();
    const text = items[index % items.length] ?? '';
    item.textContent = text;
    // Right-to-left phrases (Persian) keep their own direction.
    item.dir = /[؀-ۿ]/.test(text) ? 'rtl' : 'ltr';
  };

  const next = () => {
    index += 1;
    if (reducedMotion) {
      render();
      return;
    }
    gsap
      .timeline()
      .to(item, { yPercent: -110, duration: 0.55, ease: 'power3.in' })
      .add(render)
      .fromTo(item, { yPercent: 110 }, { yPercent: 0, duration: 0.8, ease: 'expo.out' });
  };

  const start = () => {
    stop();
    timer = window.setInterval(next, interval);
  };

  const stop = () => {
    if (timer !== null) window.clearInterval(timer);
    timer = null;
  };

  render();

  return {
    start,
    stop,
    /** Re-reads the items, e.g. after a language change. */
    refresh() {
      index = 0;
      render();
    },
  };
}
