/**
 * Shared section heading: numbered eyebrow with the section's Chinese name,
 * followed by a word-revealed title.
 *
 * @param {{ number: string, i18nKey: string, chinese: string, lede?: boolean }} options
 */
export function sectionHead({ number, i18nKey, chinese, lede = false }) {
  return `
    <header class="section-head">
      <p class="eyebrow" data-reveal>
        <span class="eyebrow__num">${number}</span>
        <span class="eyebrow__line"></span>
        <span data-i18n="${i18nKey}.eyebrow"></span>
        <span class="eyebrow__cn" lang="zh" aria-hidden="true">${chinese}</span>
      </p>
      <h2 class="section-title" data-reveal="words" data-i18n-html="${i18nKey}.title"></h2>
      ${lede ? `<p class="section-lede" data-reveal data-reveal-delay="0.15" data-i18n="${i18nKey}.lede"></p>` : ''}
    </header>`;
}
