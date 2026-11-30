/** Environment and capability checks. */

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isCoarsePointer = () => window.matchMedia('(hover: none), (pointer: coarse)').matches;

export const isSmallScreen = () => window.matchMedia('(max-width: 47.99rem)').matches;

export function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}
