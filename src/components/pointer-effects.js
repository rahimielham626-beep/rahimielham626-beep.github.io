/**
 * Pointer-driven micro-interactions, enabled with data attributes:
 *
 *   data-magnetic       element is gently pulled towards the pointer
 *   data-tilt           element tilts in 3D following the pointer
 *   data-spotlight      exposes --spot-x / --spot-y for a CSS radial highlight
 */
import { gsap } from 'gsap';
import { qsa } from '../utils/dom.js';

function initMagnetic(element) {
  const strength = Number.parseFloat(element.dataset.magnetic) || 0.3;
  const moveX = gsap.quickTo(element, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.45)' });
  const moveY = gsap.quickTo(element, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.45)' });

  element.addEventListener('pointermove', (event) => {
    const box = element.getBoundingClientRect();
    moveX((event.clientX - box.left - box.width / 2) * strength);
    moveY((event.clientY - box.top - box.height / 2) * strength);
  });
  element.addEventListener('pointerleave', () => {
    moveX(0);
    moveY(0);
  });
}

function initTilt(element) {
  const max = Number.parseFloat(element.dataset.tilt) || 7;
  gsap.set(element, { transformPerspective: 1100, transformStyle: 'preserve-3d' });
  const rotateX = gsap.quickTo(element, 'rotationX', { duration: 0.9, ease: 'power3.out' });
  const rotateY = gsap.quickTo(element, 'rotationY', { duration: 0.9, ease: 'power3.out' });

  element.addEventListener('pointermove', (event) => {
    const box = element.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    rotateX(-y * max);
    rotateY(x * max);
  });
  element.addEventListener('pointerleave', () => {
    rotateX(0);
    rotateY(0);
  });
}

function initSpotlight(element) {
  element.addEventListener('pointermove', (event) => {
    const box = element.getBoundingClientRect();
    element.style.setProperty('--spot-x', `${event.clientX - box.left}px`);
    element.style.setProperty('--spot-y', `${event.clientY - box.top}px`);
  });
}

export function initPointerEffects({ reducedMotion, coarsePointer }, root = document) {
  // The spotlight is a plain CSS highlight, safe for everyone with a mouse.
  if (!coarsePointer) qsa('[data-spotlight]', root).forEach(initSpotlight);
  if (reducedMotion || coarsePointer) return;
  qsa('[data-magnetic]', root).forEach(initMagnetic);
  qsa('[data-tilt]', root).forEach(initTilt);
}
