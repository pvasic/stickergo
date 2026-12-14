/**
 * I18n — локализация по AGENTS.MD §4.
 * Ленивая загрузка JSON-локалей через dynamic import (Vite режет их на чанки).
 */

export const SUPPORTED_LOCALES = {
  en: { name: 'English', nativeName: 'English', flag: '🇬🇧' },
  zh: { name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
  ru: { name: 'Russian', nativeName: 'Русский', flag: '🇷🇺' },
  vi: { name: 'Vietnamese', nativeName: 'Tiếng Việt', flag: '🇻🇳' }
};

export class I18n {
  constructor(defaultLocale = 'en') {
    this.defaultLocale = defaultLocale;
    this.currentLocale = this.detectLocale();
    this.translations = {};
    this.listeners = [];
  }

  detectLocale() {
    try {
      const saved = localStorage.getItem('stickergo-locale');
      if (saved && SUPPORTED_LOCALES[saved]) return saved;
      const browserLang = (navigator.language || 'en').split('-')[0];
      return SUPPORTED_LOCALES[browserLang] ? browserLang : 'en';
    } catch {
      return this.defaultLocale || 'en';
    }
  }

  async loadLocale(locale) {
    if (this.translations[locale]) return this.translations[locale];
    const mod = await import(`../../locales/${locale}.json`);
    this.translations[locale] = mod.default ?? mod;
    return this.translations[locale];
  }

  t(key, params = {}) {
    const value = key.split('.').reduce((acc, k) => acc?.[k], this.translations[this.currentLocale]);
    if (typeof value !== 'string') return key;
    return value.replace(/\{(\w+)\}/g, (_, p) => (p in params ? params[p] : `{${p}}`));
  }

  async init() {
    await this.loadLocale(this.currentLocale);
    // Английский — запасной словарь
    if (this.currentLocale !== 'en') await this.loadLocale('en');
    this.applyToDOM();
  }

  async setLocale(locale) {
    if (!SUPPORTED_LOCALES[locale]) return;
    await this.loadLocale(locale);
    this.currentLocale = locale;
    try {
      localStorage.setItem('stickergo-locale', locale);
    } catch { /* приватный режим */ }
    this.applyToDOM();
    this.listeners.forEach((fn) => fn(locale));
  }

  onChange(fn) {
    this.listeners.push(fn);
  }

  applyToDOM() {
    document.documentElement.lang = this.currentLocale;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const params = el.dataset.params ? JSON.parse(el.dataset.params) : {};
      el.textContent = this.t(key, params);
    });

    // Переводы атрибутов: placeholder, title, aria-label
    document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      // формат: "placeholder:key;title:key2"
      el.getAttribute('data-i18n-attr')
        .split(';')
        .forEach((pair) => {
          const [attr, key] = pair.split(':');
          if (attr && key) el.setAttribute(attr.trim(), this.t(key.trim()));
        });
    });
  }
}

export const i18n = new I18n();
