/**
 * Cursor follower: a gold ring that trails the pointer and swells over
 * interactive elements. Purely decorative — the native cursor stays visible.
 */
import { gsap } from 'gsap';

const INTERACTIVE = 'a, button, [data-cursor]';

export const cursorTemplate = () =>
  '<div class="cursor" aria-hidden="true"><div class="cursor__ring"></div></div>';

export function initCursor({ reducedMotion, coarsePointer }) {
  const cursor = document.querySelector('.cursor');
  if (!cursor) return;
  if (reducedMotion || coarsePointer) {
    cursor.remove();
    return;
  }

  const moveX = gsap.quickTo(cursor, 'x', { duration: 0.45, ease: 'power3.out' });
  const moveY = gsap.quickTo(cursor, 'y', { duration: 0.45, ease: 'power3.out' });

  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'touch') return;
      cursor.classList.add('is-visible');
      moveX(event.clientX);
      moveY(event.clientY);
      cursor.classList.toggle('is-active', Boolean(event.target.closest?.(INTERACTIVE)));
    },
    { passive: true },
  );
  window.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  window.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  document.documentElement.addEventListener('pointerleave', () =>
    cursor.classList.remove('is-visible'),
  );
}
