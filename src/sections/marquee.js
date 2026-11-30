/** Two counter-scrolling bands of keywords, mixing the active language with Chinese. */
import { hasCJK, qsa } from '../utils/dom.js';

const ROWS = ['rowA', 'rowB'];

const group = (words, hidden) =>
  `<div class="marquee__group"${hidden ? ' aria-hidden="true"' : ''}>${words
    .map((word) => `<span class="marquee__item"${hasCJK(word) ? ' lang="zh"' : ''}>${word}</span>`)
    .join('')}</div>`;

export const marquee = {
  template() {
    return `
      <div class="marquee" data-theme="ink">
        ${ROWS.map(
          (row, index) =>
            `<div class="marquee__row${index % 2 ? ' marquee__row--reverse' : ''}" data-marquee="${row}"></div>`,
        ).join('')}
      </div>`;
  },

  init({ i18n }) {
    const render = () => {
      qsa('[data-marquee]').forEach((row) => {
        const words = i18n.get(`marquee.${row.dataset.marquee}`);
        // Four copies: two fill the widest screens, two make the loop seamless.
        row.innerHTML = group(words) + group(words, true) + group(words, true) + group(words, true);
      });
    };
    render();
    i18n.onChange(render);
  },
};
