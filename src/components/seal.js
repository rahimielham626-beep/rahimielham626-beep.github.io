import { profile } from '../data/profile.js';

/**
 * The vermilion name seal. Decorative: the name is always present as text nearby.
 * @param {{ size?: 'sm' | 'md' | 'lg', row?: boolean, className?: string }} [options]
 */
export function seal({ size = 'md', row = false, className = '' } = {}) {
  const classes = ['seal', size !== 'md' && `seal--${size}`, row && 'seal--row', className]
    .filter(Boolean)
    .join(' ');
  const characters = [...profile.chineseName].map((char) => `<span>${char}</span>`).join('');
  return `<span class="${classes}" lang="zh" aria-hidden="true"><span class="seal__text">${characters}</span></span>`;
}
