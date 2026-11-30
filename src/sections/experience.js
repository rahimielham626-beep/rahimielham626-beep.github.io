/** Experience: the career so far as an editorial list, newest first. */
import { experience as entries } from '../data/experience.js';
import { sectionHead } from '../components/section-head.js';

/** Tag counts are read from the English dictionary so markup stays in sync with copy. */
const row = (entry, tagCount) => {
  const key = `experience.items.${entry.id}`;
  const tags = Array.from(
    { length: tagCount },
    (_, index) => `<li class="chip" data-i18n="${key}.tags.${index}"></li>`,
  ).join('');

  return `
    <li class="xp${entry.accent ? ` xp--${entry.accent}` : ''}" data-reveal data-spotlight>
      <p class="xp__period" data-i18n-period="${entry.period}"></p>
      <div class="xp__main">
        <h3 class="xp__role" data-i18n="${key}.role"></h3>
        <p class="xp__org" data-i18n="${key}.org"></p>
      </div>
      <div class="xp__detail">
        <p class="xp__text" data-i18n="${key}.text"></p>
        <ul class="chip-list">${tags}</ul>
      </div>
    </li>`;
};

export const experience = {
  /** @param {{ i18n: import('../i18n/index.js').i18n }} context */
  template({ i18n }) {
    return `
      <section class="section section--solid experience" id="experience" data-theme="paper">
        <span class="watermark experience__watermark" lang="zh" aria-hidden="true">经历</span>
        <div class="container">
          ${sectionHead({ number: '04', i18nKey: 'experience', chinese: '经历', lede: true })}
          <ol class="xp-list">
            ${entries
              .map((entry) => row(entry, i18n.get(`experience.items.${entry.id}.tags`).length))
              .join('')}
          </ol>
        </div>
      </section>`;
  },
};
