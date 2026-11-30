/**
 * Splits an element's text into masked word spans for reveal animations:
 *
 *   <span class="w"><span class="w__i">word</span></span>
 *
 * Nested inline markup (<em>, <span>…) is preserved. Words are found with
 * Intl.Segmenter, so Chinese — which has no spaces — is split correctly too.
 * Punctuation stays attached to the word before it so lines never start with it.
 *
 * @param {HTMLElement} element
 * @param {string} lang BCP 47 language tag of the text
 * @returns {HTMLElement[]} the inner spans to animate
 */
export function splitWords(element, lang) {
  const segmenter = 'Segmenter' in Intl ? new Intl.Segmenter(lang, { granularity: 'word' }) : null;
  const inners = [];

  const segment = (text) =>
    segmenter
      ? [...segmenter.segment(text)].map((part) => ({
          text: part.segment,
          wordLike: Boolean(part.isWordLike),
        }))
      : text
          .split(/(\s+)/)
          .filter(Boolean)
          .map((part) => ({ text: part, wordLike: true }));

  const createToken = (text) => {
    const outer = document.createElement('span');
    const inner = document.createElement('span');
    outer.className = 'w';
    inner.className = 'w__i';
    inner.textContent = text;
    outer.append(inner);
    inners.push(inner);
    return { outer, inner };
  };

  const walk = (node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        walk(child);
        continue;
      }
      if (child.nodeType !== Node.TEXT_NODE || !child.textContent) continue;

      const fragment = document.createDocumentFragment();
      let previous = null;
      for (const part of segment(child.textContent)) {
        if (/^\s+$/.test(part.text)) {
          fragment.append(document.createTextNode(' '));
          previous = null;
        } else if (!part.wordLike && previous) {
          previous.inner.textContent += part.text;
        } else {
          previous = createToken(part.text);
          fragment.append(previous.outer);
        }
      }
      child.replaceWith(fragment);
    }
  };

  walk(element);
  return inners;
}
