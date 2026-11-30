/** Education, certificates and a selected academic-translation project. */
import { profile } from '../data/profile.js';
import { sectionHead } from '../components/section-head.js';
import { seal } from '../components/seal.js';
import { arrowUpRight } from '../components/icons.js';

const ITEMS = [
  { id: 'ba', glyph: '学' },
  { id: 'tour', glyph: '证' },
  { id: 'english', glyph: '英' },
];

const card = (item, index) => {
  const key = `education.items.${item.id}`;
  return `
    <li class="edu-card" data-reveal data-reveal-delay="${index * 0.12}">
      <span class="edu-card__glyph" lang="zh" aria-hidden="true">${item.glyph}</span>
      <p class="edu-card__meta">
        <span class="chip" data-i18n="${key}.kind"></span>
        <span class="edu-card__period" data-i18n="${key}.period"></span>
      </p>
      <h3 class="edu-card__title" data-i18n="${key}.title"></h3>
      <p class="edu-card__org" data-i18n="${key}.org"></p>
      <p class="edu-card__note" data-i18n="${key}.note"></p>
    </li>`;
};

export const education = {
  template() {
    return `
      <section class="section section--solid education" id="education" data-theme="paper">
        <span class="watermark education__watermark" lang="zh" aria-hidden="true">教育</span>
        <div class="container">
          ${sectionHead({ number: '07', i18nKey: 'education', chinese: '教育' })}

          <ul class="edu-cards">${ITEMS.map(card).join('')}</ul>

          <article class="project" data-theme="ink" data-reveal>
            <div class="project__copy">
              <p class="eyebrow"><span class="eyebrow__line"></span><span data-i18n="education.project.label"></span></p>
              <h3 class="project__title" lang="zh" data-i18n="education.project.title"></h3>
              <p class="project__subtitle" data-i18n="education.project.subtitle"></p>
              <p class="project__text" data-i18n="education.project.text"></p>
              <a class="btn btn--ghost btn--sm" href="${profile.thesisProjectUrl}" target="_blank" rel="noopener">
                <span data-i18n="education.project.cta"></span>${arrowUpRight()}
              </a>
            </div>
            <div class="project__mark" aria-hidden="true">
              <span class="project__mark-text" lang="zh">汉字</span>
              ${seal({ size: 'lg' })}
            </div>
          </article>
        </div>
      </section>`;
  },
};
