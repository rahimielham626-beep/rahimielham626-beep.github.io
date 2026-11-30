/**
 * The six capabilities, each represented by one Chinese character. The glyph is
 * what the particle scene assembles; all copy lives in the locale files under
 * `expertise.items.<id>`.
 */
export const expertise = [
  { id: 'interpret', glyph: '译', pinyin: 'yì' },
  { id: 'trade', glyph: '商', pinyin: 'shāng' },
  { id: 'source', glyph: '采', pinyin: 'cǎi' },
  { id: 'logistics', glyph: '运', pinyin: 'yùn' },
  { id: 'teach', glyph: '教', pinyin: 'jiāo' },
  { id: 'create', glyph: '创', pinyin: 'chuàng' },
];

/** Number of bullet points each capability lists (see `points` in the locales). */
export const EXPERTISE_POINTS = 3;
