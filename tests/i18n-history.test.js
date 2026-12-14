import { describe, it, expect } from 'vitest';
import { I18nForTests } from './helpers/i18nTestable.js';
import { History } from '../src/scripts/utils/history.js';

describe('I18n', () => {
  it('загружает локаль и переводит ключ', async () => {
    const i18n = new I18nForTests();
    await i18n.loadLocale('en');
    i18n.currentLocale = 'en';
    expect(i18n.t('hero.title2')).toBe('anime stickers');
  });

  it('подставляет параметры', async () => {
    const i18n = new I18nForTests();
    await i18n.loadLocale('en');
    i18n.currentLocale = 'en';
    expect(i18n.t('editor.motionFor', { part: 'Tail' })).toBe('Motion for: Tail');
  });

  it('возвращает ключ при отсутствии перевода', async () => {
    const i18n = new I18nForTests();
    await i18n.loadLocale('en');
    i18n.currentLocale = 'en';
    expect(i18n.t('no.such.key')).toBe('no.such.key');
  });

  it('все 4 локали загружаются и содержат полный набор разделов', async () => {
    const i18n = new I18nForTests();
    const sections = ['nav', 'hero', 'characters', 'features', 'how', 'cta', 'footer', 'notfound', 'editor', 'parts', 'motions', 'variants'];
    for (const loc of ['en', 'ru', 'zh', 'vi']) {
      await i18n.loadLocale(loc);
      for (const s of sections) {
        expect(i18n.translations[loc][s], `${loc}.${s}`).toBeTruthy();
      }
    }
  });

  it('ключи ru/zh/vi соответствуют en (структурно)', async () => {
    const i18n = new I18nForTests();
    const flat = (obj, prefix = '') =>
      Object.entries(obj).flatMap(([k, v]) =>
        typeof v === 'object' && v !== null ? flat(v, `${prefix}${k}.`) : [`${prefix}${k}`]
      );
    await i18n.loadLocale('en');
    const enKeys = flat(i18n.translations.en).sort();
    for (const loc of ['ru', 'zh', 'vi']) {
      await i18n.loadLocale(loc);
      expect(flat(i18n.translations[loc]).sort(), loc).toEqual(enKeys);
    }
  });
});

describe('History (undo/redo)', () => {
  const snap = (n) => ({ n });

  it('reset → нет undo/redo', () => {
    const h = new History();
    h.reset(snap(1));
    expect(h.canUndo).toBe(false);
    expect(h.canRedo).toBe(false);
  });

  it('push → undo → redo', () => {
    const h = new History();
    h.reset(snap(1));
    h.push(snap(2));
    h.push(snap(3));
    expect(h.canUndo).toBe(true);
    expect(h.undo()).toEqual(snap(2));
    expect(h.undo()).toEqual(snap(1));
    expect(h.canUndo).toBe(false);
    expect(h.canRedo).toBe(true);
    expect(h.redo()).toEqual(snap(2));
  });

  it('идентичный снимок не дублируется', () => {
    const h = new History();
    h.reset(snap(1));
    h.push(snap(1));
    expect(h.canUndo).toBe(false);
  });

  it('push после undo обрезает ветку redo', () => {
    const h = new History();
    h.reset(snap(1));
    h.push(snap(2));
    h.undo();
    h.push(snap(9));
    expect(h.canRedo).toBe(false);
    expect(h.undo()).toEqual(snap(1));
  });

  it('ограничивает размер стека', () => {
    const h = new History(5);
    h.reset(snap(0));
    for (let i = 1; i <= 10; i++) h.push(snap(i));
    expect(h.stack.length).toBeLessThanOrEqual(5);
    expect(h.undo()).toEqual(snap(9));
  });

  it('уведомляет слушателей', () => {
    const h = new History();
    let calls = 0;
    h.onChange(() => calls++);
    h.reset(snap(1));
    h.push(snap(2));
    h.undo();
    expect(calls).toBe(3);
  });
});
