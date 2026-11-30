/**
 * Spoken languages with self-assessed proficiency (1–5) per skill, as stated in
 * the CV. `native` is the language's own name, shown as the card's headline.
 */
export const SKILLS = ['reading', 'writing', 'speaking', 'listening'];

export const languages = [
  {
    id: 'zh',
    native: '中文',
    script: 'zh',
    levels: { reading: 4, writing: 4, speaking: 5, listening: 5 },
  },
  {
    id: 'en',
    native: 'English',
    script: 'latin',
    levels: { reading: 5, writing: 4, speaking: 4, listening: 5 },
  },
  {
    id: 'fa',
    native: 'فارسی',
    script: 'fa',
    levels: { reading: 5, writing: 5, speaking: 5, listening: 5 },
  },
];
