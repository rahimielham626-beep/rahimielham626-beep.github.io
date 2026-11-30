/** Inline SVG icons (stroke icons inherit `currentColor`). */

const svg = (body, className = 'btn__icon') =>
  `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const arrowUpRight = (className) => svg('<path d="M7 17 17 7M8 7h9v9"/>', className);
export const arrowDown = (className) => svg('<path d="M12 5v14M6 13l6 6 6-6"/>', className);
export const arrowUp = (className) => svg('<path d="M12 19V5M6 11l6-6 6 6"/>', className);
export const downloadIcon = (className) =>
  svg('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', className);
export const mailIcon = (className) =>
  svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', className);
export const copyIcon = (className) =>
  svg(
    '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
    className,
  );
export const replayIcon = (className) =>
  svg('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>', className);
export const brushIcon = (className) =>
  svg('<path d="m14 4 6 6-9 9H5v-6z"/><path d="m12 6 6 6"/>', className);
export const linkedinIcon = (className = 'btn__icon') =>
  `<svg class="${className}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.6h.06c.53-.95 1.83-1.95 3.76-1.95 4.02 0 4.76 2.5 4.76 5.76v5.59h-4v-4.96c0-1.18-.02-2.7-1.74-2.7-1.74 0-2 1.28-2 2.61v5.05h-4v-11Z"/></svg>`;
