/**
 * Minimal, dependency-free i18n.
 *
 * Markup declares what it needs and `apply()` fills it in:
 *
 *   data-i18n="path.to.key"            → textContent
 *   data-i18n-html="path.to.key"       → innerHTML (trusted locale strings only)
 *   data-i18n-attr="alt:key;title:key" → attributes
 *   data-i18n-period="2023-03/2023-05" → localised date range ("present" allowed)
 *
 * Switching language re-applies every binding in place, so no section has to be
 * re-rendered and running animations keep their state.
 */
import en from './locales/en.js';
import zh from './locales/zh.js';
import de from './locales/de.js';

export const LOCALES = [
  { code: 'en', label: 'EN', name: 'English', htmlLang: 'en' },
  { code: 'zh', label: '中文', name: '中文', htmlLang: 'zh-CN' },
  { code: 'de', label: 'DE', name: 'Deutsch', htmlLang: 'de' },
];

export const DEFAULT_LOCALE = 'en';

const DICTIONARIES = { en, zh, de };
const STORAGE_KEY = 'elham-rahimi.locale';

const isSupported = (code) => Object.hasOwn(DICTIONARIES, code);

/** Resolves a dot path ("hero.roles.0") inside a dictionary. */
function resolve(dictionary, path) {
  return path.split('.').reduce((node, key) => (node == null ? undefined : node[key]), dictionary);
}

/** English is the primary language: only an explicit choice overrides it. */
function initialLocale() {
  const fromUrl = new URLSearchParams(window.location.search).get('lang');
  if (fromUrl && isSupported(fromUrl)) return fromUrl;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && isSupported(stored)) return stored;
  } catch {
    /* storage unavailable — fall through */
  }
  return DEFAULT_LOCALE;
}

class I18n {
  #locale = initialLocale();
  #listeners = new Set();

  get locale() {
    return this.#locale;
  }

  get htmlLang() {
    return LOCALES.find((entry) => entry.code === this.#locale).htmlLang;
  }

  /** Raw value (string, array or object) with English as fallback. */
  get(key) {
    const value = resolve(DICTIONARIES[this.#locale], key);
    return value === undefined ? resolve(DICTIONARIES[DEFAULT_LOCALE], key) : value;
  }

  /** Translated string; returns the key itself if nothing is found. */
  t(key) {
    const value = this.get(key);
    return typeof value === 'string' ? value : key;
  }

  /** Formats "YYYY-MM/YYYY-MM", "YYYY-MM/present" or "present" for the active locale. */
  formatPeriod(spec) {
    if (!spec) return '';
    const formatter = new Intl.DateTimeFormat(this.htmlLang, { month: 'short', year: 'numeric' });
    const format = (part) => {
      if (part === 'present') return this.t('common.present');
      const [year, month] = part.split('-').map(Number);
      return formatter.format(new Date(Date.UTC(year, month - 1, 15)));
    };
    const [from, to] = spec.split('/');
    if (!to || to === from) return format(from);
    return `${format(from)} – ${format(to)}`;
  }

  /** Fills every i18n binding inside `root`. */
  apply(root = document) {
    root.querySelectorAll('[data-i18n]').forEach((node) => {
      node.textContent = this.t(node.dataset.i18n);
    });
    root.querySelectorAll('[data-i18n-html]').forEach((node) => {
      node.innerHTML = this.t(node.dataset.i18nHtml);
    });
    root.querySelectorAll('[data-i18n-attr]').forEach((node) => {
      node.dataset.i18nAttr.split(';').forEach((pair) => {
        const [attribute, key] = pair.split(':').map((part) => part.trim());
        if (attribute && key) node.setAttribute(attribute, this.t(key));
      });
    });
    root.querySelectorAll('[data-i18n-period]').forEach((node) => {
      node.textContent = this.formatPeriod(node.dataset.i18nPeriod);
    });
  }

  /** Updates <html lang>, the title and the description meta tag. */
  applyDocumentMeta() {
    document.documentElement.lang = this.htmlLang;
    document.title = this.t('meta.title');
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', this.t('meta.description'));
  }

  setLocale(code) {
    if (!isSupported(code) || code === this.#locale) return;
    this.#locale = code;
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch {
      /* storage unavailable — the choice lasts for this visit only */
    }
    this.applyDocumentMeta();
    this.apply();
    this.#listeners.forEach((listener) => listener(code));
  }

  /** Subscribes to language changes; returns an unsubscribe function. */
  onChange(listener) {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }
}

export const i18n = new I18n();
