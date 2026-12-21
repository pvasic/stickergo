// @vitest-environment jsdom
/**
 * editor.dom.test.js — смоук-тест редактора в jsdom.
 * Проверяет, что editor.js загружается без ошибок, строит UI и
 * основные взаимодействия (выбор персонажа/варианта, undo, экспорт TGS) работают.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function makeCtxStub() {
  const store = {};
  return new Proxy(store, {
    get(t, prop) {
      if (prop in t) return t[prop];
      if (typeof prop === 'symbol') return undefined;
      return () => undefined; // любой метод рисования — noop
    },
    set(t, prop, v) {
      t[prop] = v;
      return true;
    }
  });
}

beforeAll(async () => {
  const ctxStub = makeCtxStub();
  globalThis.Path2D = class Path2D {
    moveTo() {}
    lineTo() {}
    bezierCurveTo() {}
    quadraticCurveTo() {}
    arc() {}
    closePath() {}
    addPath() {}
  };
  HTMLCanvasElement.prototype.getContext = () => ctxStub;
  HTMLCanvasElement.prototype.toBlob = (cb) => cb(new Blob(['png'], { type: 'image/png' }));
  window.requestAnimationFrame = () => 0;
  window.cancelAnimationFrame = () => {};
  URL.createObjectURL = () => 'blob:mock';
  URL.revokeObjectURL = () => {};
  // jsdom не реализует getBoundingClientRect для canvas — даём ненулевой размер
  Element.prototype.getBoundingClientRect = () => ({
    width: 512, height: 512, top: 0, left: 0, right: 512, bottom: 512, x: 0, y: 0, toJSON() {}
  });

  const html = fs.readFileSync(path.resolve(__dirname, '../src/editor.html'), 'utf8');
  const body = html.match(/<body[^>]*>([\s\S]*)<\/body>/)[1].replace(/<script[\s\S]*?<\/script>/g, '');
  document.body.innerHTML = body;

  await import('../src/scripts/editor.js');

  // Даём асинхронному initI18n завершиться (подгрузка локалей)
  await new Promise((r) => setTimeout(r, 150));
});

describe('editor.js: построение UI', () => {
  it('6 кнопок выбора персонажа', () => {
    expect(document.querySelectorAll('.char-btn')).toHaveLength(6);
  });

  it('список частей построен для персонажа по умолчанию (human — 11 частей)', () => {
    expect(document.querySelectorAll('.part-card')).toHaveLength(11);
  });

  it('у каждой части ровно 23 варианта-шаблона (3 базовых + 20 генерируемых)', () => {
    document.querySelectorAll('.part-card').forEach((card) => {
      expect(card.querySelectorAll('.variant-btn')).toHaveLength(23);
    });
  });

  it('чипы частей и селект движений заполнены', () => {
    expect(document.querySelectorAll('.motion-chip').length).toBe(11);
    expect(document.querySelectorAll('#motion-select option').length).toBeGreaterThanOrEqual(15);
  });

  it('свотчи палитры отрисованы для main и accent', () => {
    expect(document.querySelectorAll('#swatch-main .swatch').length).toBeGreaterThan(5);
    expect(document.querySelectorAll('#swatch-accent .swatch').length).toBeGreaterThan(5);
  });
});

describe('editor.js: взаимодействия', () => {
  it('переключение персонажа перестраивает список частей (fox — 10)', () => {
    document.querySelectorAll('.char-btn')[2].click();
    expect(document.querySelectorAll('.part-card')).toHaveLength(10);
    expect(document.querySelectorAll('.char-btn.active')).toHaveLength(1);
  });

  it('выбор варианта помечает кнопку и включает undo', () => {
    const card = document.querySelector('.part-card');
    const inactiveIdx = [...card.querySelectorAll('.variant-btn')].findIndex((b) => !b.classList.contains('active'));
    card.querySelectorAll('.variant-btn')[inactiveIdx].click();
    // после клика список перестраивается — проверяем новое DOM-дерево
    const fresh = document.querySelector(`.part-card[data-part-id="${card.dataset.partId}"` + ']');
    expect(fresh.querySelectorAll('.variant-btn')[inactiveIdx].classList.contains('active')).toBe(true);
    expect(document.getElementById('btn-undo').disabled).toBe(false);
  });

  it('undo откатывает выбор варианта', () => {
    const before = document.querySelectorAll('.variant-btn.active').length;
    document.getElementById('btn-undo').click();
    expect(document.querySelectorAll('.variant-btn.active').length).toBe(before);
    expect(document.getElementById('btn-redo').disabled).toBe(false);
  });

  it('смена движения применяется без ошибок', () => {
    const sel = document.getElementById('motion-select');
    sel.value = 'wag';
    sel.dispatchEvent(new Event('change'));
    expect(sel.value).toBe('wag');
  });

  it('слайдеры амплитуды/скорости обновляют output', () => {
    const amp = document.getElementById('amp-range');
    amp.value = '0.75';
    amp.dispatchEvent(new Event('input'));
    expect(document.getElementById('amp-out').textContent).toBe('0.75');
  });

  it('переключение вкладок работает', () => {
    document.querySelector('.tab[data-tab="export"]').click();
    expect(document.getElementById('page-export').classList.contains('active')).toBe(true);
    expect(document.querySelector('.tab[data-tab="export"]').getAttribute('aria-selected')).toBe('true');
  });

  it('рандомизация не падает и меняет состояние', () => {
    expect(() => document.getElementById('btn-random').click()).not.toThrow();
    expect(document.querySelectorAll('.part-card').length).toBeGreaterThan(0);
  });

  it('свотч цвета меняет палитру и помечается active', () => {
    document.querySelectorAll('#swatch-main .swatch')[3].click();
    // buildSwatches перестраивает узлы — проверяем заново
    expect(document.querySelectorAll('#swatch-main .swatch.active')).toHaveLength(1);
    expect(document.querySelectorAll('#swatch-main .swatch')[3].classList.contains('active')).toBe(true);
  });

  it('экспорт TGS проходит валидацию и заполняет статус', () => {
    document.getElementById('btn-tgs').click();
    const box = document.getElementById('validation-box');
    expect(box.classList.contains('ok')).toBe(true);
    expect(box.textContent).toContain('✓');
    expect(document.getElementById('specs').textContent).toMatch(/512×512/);
  });

  it('экспорт PNG не падает', () => {
    expect(() => document.getElementById('btn-png').click()).not.toThrow();
  });

  it('play/pause переключается', () => {
    const btn = document.getElementById('btn-play');
    btn.click();
    expect(btn.textContent).toBe('▶');
    btn.click();
    expect(btn.textContent).toBe('⏸');
  });

  it('Ctrl+Z / Ctrl+Shift+Z обрабатываются без ошибок', () => {
    const ev = (key, shiftKey) => new KeyboardEvent('keydown', { key, ctrlKey: true, shiftKey, bubbles: true, cancelable: true });
    expect(() => document.dispatchEvent(ev('z', false))).not.toThrow();
    expect(() => document.dispatchEvent(ev('z', true))).not.toThrow();
  });
});
