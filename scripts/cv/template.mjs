/**
 * Builds the CV as a print-ready HTML document for one language.
 *
 * All copy comes from the website's locale files and data modules, so the CV
 * and the site can never drift apart. The layout is two fixed A4 pages.
 */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { profile } from '../../src/data/profile.js';
import { expertise, EXPERTISE_POINTS } from '../../src/data/expertise.js';
import { experience } from '../../src/data/experience.js';
import { languages, SKILLS } from '../../src/data/languages.js';

/** Career entries shown on the first page; the rest continue on page two. */
const FIRST_PAGE_ENTRIES = 6;
const MAX_LEVEL = 5;
const EDUCATION = ['ba', 'tour', 'english'];
const APPROACH_STEPS = ['source', 'negotiate', 'import', 'deliver'];

/** Chinese section labels, set in brush script beside each heading (as on the site). */
const HEADING_GLYPHS = {
  profile: '简介',
  experience: '经历',
  expertise: '专长',
  languages: '语言',
  education: '教育',
  project: '项目',
  toolkit: '工具',
  approach: '方法',
  industries: '行业',
};

const escapeHtml = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Resolves "a.b.0" in the dictionary, falling back to English. */
function createTranslator(dictionary, fallback) {
  const lookup = (source, key) =>
    key.split('.').reduce((node, part) => (node == null ? undefined : node[part]), source);
  return (key) => {
    const value = lookup(dictionary, key) ?? lookup(fallback, key);
    return typeof value === 'string' ? escapeHtml(value) : value;
  };
}

function createPeriodFormatter(htmlLang, presentLabel) {
  const formatter = new Intl.DateTimeFormat(htmlLang, { month: 'short', year: 'numeric' });
  const format = (part) => {
    if (part === 'present') return presentLabel;
    const [year, month] = part.split('-').map(Number);
    return formatter.format(new Date(Date.UTC(year, month - 1, 15)));
  };
  return (spec) => {
    if (!spec) return '';
    const [from, to] = spec.split('/');
    return !to || to === from ? format(from) : `${format(from)} – ${format(to)}`;
  };
}

const ICONS = {
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  linkedin:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.6h.06c.53-.95 1.83-1.95 3.76-1.95 4.02 0 4.76 2.5 4.76 5.76v5.59h-4v-4.96c0-1.18-.02-2.7-1.74-2.7-1.74 0-2 1.28-2 2.61v5.05h-4v-11Z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.900 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>',
};

/**
 * @param {object} options
 * @param {{ code: string, htmlLang: string }} options.locale
 * @param {object} options.dictionary  the locale's dictionary
 * @param {object} options.fallback    the English dictionary
 * @param {string} options.root        absolute path of the project root
 * @param {string} options.portrait    absolute path of the portrait image to embed
 * @returns {string} a complete HTML document
 */
export function renderCv({ locale, dictionary, fallback, root, portrait }) {
  const t = createTranslator(dictionary, fallback);
  const period = createPeriodFormatter(locale.htmlLang, t('common.present'));
  const asset = (path) => pathToFileURL(resolve(root, path)).href;
  const isChinese = locale.code === 'zh';

  const heading = (id) => `
    <h2 class="heading">
      <span>${t(`cv.headings.${id}`)}</span>
      ${isChinese ? '' : `<span class="heading__glyph" lang="zh">${HEADING_GLYPHS[id]}</span>`}
    </h2>`;

  const entry = (item) => {
    const key = `experience.items.${item.id}`;
    return `
      <article class="entry">
        <header class="entry__head">
          <h3 class="entry__role">${t(`${key}.role`)}</h3>
          <span class="entry__period">${escapeHtml(period(item.period))}</span>
        </header>
        <p class="entry__org">${t(`${key}.org`)}</p>
        <p class="entry__text">${t(`${key}.text`)}</p>
      </article>`;
  };

  const skill = (item) => {
    const key = `expertise.items.${item.id}`;
    const points = Array.from({ length: EXPERTISE_POINTS }, (_, i) => t(`${key}.points.${i}`));
    return `
      <li class="skill">
        <span class="skill__glyph" lang="zh">${item.glyph}</span>
        <div>
          <h3 class="skill__title">${t(`${key}.title`)}</h3>
          <p class="skill__points">${points.join(' · ')}</p>
        </div>
      </li>`;
  };

  const meter = (level) =>
    `<span class="meter">${Array.from(
      { length: MAX_LEVEL },
      (_, index) => `<i class="${index < level ? 'is-on' : ''}"></i>`,
    ).join('')}</span>`;

  const language = (item) => `
    <li class="language">
      <h3 class="language__name">${t(`languages.items.${item.id}.name`)}</h3>
      <p class="language__level">${t(`languages.items.${item.id}.level`)}</p>
      <ul class="language__skills">
        ${SKILLS.map(
          (name) =>
            `<li><span>${t(`languages.skills.${name}`)}</span>${meter(item.levels[name])}</li>`,
        ).join('')}
      </ul>
    </li>`;

  const education = (id) => {
    const key = `education.items.${id}`;
    return `
      <li class="study">
        <p class="study__meta"><span>${t(`${key}.kind`)}</span><span>${t(`${key}.period`)}</span></p>
        <h3 class="study__title">${t(`${key}.title`)}</h3>
        <p class="study__org">${t(`${key}.org`)}</p>
        <p class="study__note">${t(`${key}.note`)}</p>
      </li>`;
  };

  const footer = (page) => `
    <footer class="footer">
      <span>${profile.name} · <span lang="zh">${profile.chineseName}</span> — ${t('cv.label')}</span>
      <span>${page} / 2</span>
    </footer>`;

  const step = (id, index) => `
    <li class="step">
      <h3 class="step__title"><span class="step__number">0${index + 1}</span>${t(`trade.steps.${id}.title`)}</h3>
      <p class="step__text">${t(`trade.steps.${id}.text`)}</p>
    </li>`;

  const tags = (items) =>
    `<ul class="tags">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;

  const toolkit = dictionary.languages?.toolkit ?? fallback.languages.toolkit;
  const industries = dictionary.trade?.industries ?? fallback.trade.industries;
  const firstEntries = experience.slice(0, FIRST_PAGE_ENTRIES);
  const laterEntries = experience.slice(FIRST_PAGE_ENTRIES);

  return `<!doctype html>
<html lang="${locale.htmlLang}">
  <head>
    <meta charset="UTF-8" />
    <title>${profile.name} — ${t('cv.label')}</title>
    <meta name="author" content="${profile.name}" />
    <link rel="stylesheet" href="${asset('node_modules/@fontsource-variable/fraunces/opsz.css')}" />
    <link rel="stylesheet" href="${asset('node_modules/@fontsource-variable/fraunces/opsz-italic.css')}" />
    <link rel="stylesheet" href="${asset('node_modules/@fontsource-variable/manrope/wght.css')}" />
    <link rel="stylesheet" href="${asset('node_modules/@fontsource/noto-serif-sc/600.css')}" />
    <link rel="stylesheet" href="${asset('node_modules/@fontsource/noto-sans-sc/400.css')}" />
    <link rel="stylesheet" href="${asset('node_modules/@fontsource/noto-sans-sc/700.css')}" />
    <link rel="stylesheet" href="${asset('node_modules/@fontsource/ma-shan-zheng/400.css')}" />
    <link rel="stylesheet" href="${asset('scripts/cv/cv.css')}" />
  </head>
  <body>
    <section class="page">
      <header class="masthead">
        <div class="masthead__copy">
          <p class="masthead__label">${t('cv.label')}</p>
          <h1 class="masthead__name">
            ${profile.firstName} <em>${profile.lastName}</em>
            <span class="seal" lang="zh"><span>${[...profile.chineseName].join('</span><span>')}</span></span>
          </h1>
          <p class="masthead__title">${t('cv.title')}</p>
          <ul class="masthead__contact">
            <li>${ICONS.mail}<a href="mailto:${profile.email}">${profile.email}</a></li>
            <li>${ICONS.linkedin}<a href="${profile.linkedin.url}">linkedin.com/in/${profile.linkedin.handle}</a></li>
            <li>${ICONS.pin}<span>${t('contact.location')}</span></li>
          </ul>
        </div>
        <div class="masthead__portrait">
          <span class="masthead__sun"></span>
          <img src="${asset(portrait)}" alt="" />
        </div>
      </header>

      <div class="columns">
        <main class="main">
          <section>
            ${heading('profile')}
            <p class="profile">${t('cv.profile')}</p>
          </section>
          <section>
            ${heading('experience')}
            ${firstEntries.map(entry).join('')}
          </section>
        </main>
        <aside class="side">
          <section>
            ${heading('expertise')}
            <ul class="skills">${expertise.map(skill).join('')}</ul>
          </section>
          <section>
            ${heading('toolkit')}
            ${tags(toolkit)}
          </section>
        </aside>
      </div>
      ${footer(1)}
    </section>

    <section class="page page--continued">
      <div class="columns">
        <main class="main">
          <section>
            ${heading('experience')}
            ${laterEntries.map(entry).join('')}
          </section>
          <section>
            ${heading('project')}
            <article class="project">
              <h3 class="project__title" lang="zh">${t('education.project.title')}</h3>
              <p class="project__subtitle">${t('education.project.subtitle')}</p>
              <p class="entry__text">${t('education.project.text')}</p>
              <a class="project__link" href="${profile.thesisProjectUrl}">${ICONS.link}${t('education.project.cta')}</a>
            </article>
          </section>
          <section>
            ${heading('approach')}
            <ol class="steps">${APPROACH_STEPS.map(step).join('')}</ol>
          </section>
        </main>
        <aside class="side">
          <section>
            ${heading('languages')}
            <ul class="languages">${languages.map(language).join('')}</ul>
          </section>
          <section>
            ${heading('education')}
            <ul class="studies">${EDUCATION.map(education).join('')}</ul>
          </section>
          <section>
            ${heading('industries')}
            ${tags(industries)}
          </section>
        </aside>
      </div>
      ${footer(2)}
    </section>
  </body>
</html>`;
}
