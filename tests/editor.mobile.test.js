/**
 * editor.mobile.test.js — регрессии мобильной вёрстки редактора и фона превью.
 *
 * 1. CSS: защита от grid blowout (minmax(0,1fr) + min-width:0), ползунки
 *    в границах панели с крупной touch-целью, компактная шапка, уменьшенное превью.
 * 2. editor.html: кнопка рандома — эмодзи в разметке, текст в <span data-i18n>
 *    (data-i18n на самой кнопке уничтожил бы span при переводе).
 * 3. Локали: editor.random без эмодзи (эмодзи живёт в разметке).
 * 4. rigEngine: background:true не должен попадать в fillStyle как boolean —
 *    иначе canvas молча оставляет предыдущий цвет и превью рисуется чёрным кругом.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

const css = read('src/styles/editor.css');
const html = read('src/editor.html');

describe('editor.css — мобильная сетка без grid blowout', () => {
  it('колонка layout — minmax(0, 1fr), а не 1fr (min-content лент не растягивает панель)', () => {
    expect(css).toMatch(/\.editor-layout\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/);
  });

  it('превью уменьшено: строки minmax(0, 36vh) и #stage — min(100%, 36vh)', () => {
    expect(css).toMatch(/\.editor-layout\s*\{[^}]*grid-template-rows:\s*minmax\(0,\s*36vh\)\s+minmax\(0,\s*1fr\)/);
    expect(css).toMatch(/#stage\s*\{[^}]*width:\s*min\(100%,\s*36vh\)/);
  });

  it('panel, panel-scroll, viewport и tab имеют min-width: 0', () => {
    expect(css).toMatch(/\.panel\s*\{[^}]*min-width:\s*0/);
    expect(css).toMatch(/\.panel-scroll\s*\{[^}]*min-width:\s*0/);
    expect(css).toMatch(/\.viewport\s*\{[^}]*min-width:\s*0/);
    expect(css).toMatch(/\.tab\s*\{[^}]*min-width:\s*0/);
  });

  it('горизонтальные ленты (варианты/движения) скроллятся внутри и не шире панели', () => {
    expect(css).toMatch(/\.variant-row\s*\{[^}]*min-width:\s*0[^}]*max-width:\s*100%/);
    expect(css).toMatch(/\.motion-parts\s*\{[^}]*min-width:\s*0[^}]*max-width:\s*100%/);
  });

  it('char-picker использует minmax(0, 1fr)', () => {
    expect(css).toMatch(/\.char-picker\s*\{[^}]*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
    expect(css).toMatch(/repeat\(6,\s*minmax\(0,\s*1fr\)\)/);
  });
});

describe('editor.css — ползунки видны и удобны на тач-устройствах', () => {
  const range = css.match(/input\[type="range"\]\s*\{[^}]*\}/)?.[0] ?? '';

  it('range: ширина ограничена панелью, кастомный вид, touch-action pan-x, высота 40px', () => {
    expect(range).toMatch(/max-width:\s*100%/);
    expect(range).toMatch(/min-width:\s*0/);
    expect(range).toMatch(/-webkit-appearance:\s*none/);
    expect(range).toMatch(/appearance:\s*none/);
    expect(range).toMatch(/touch-action:\s*pan-x/);
    expect(range).toMatch(/height:\s*40px/);
  });

  it('крупный бегунок (28px) для WebKit и Firefox', () => {
    expect(css).toMatch(/::-webkit-slider-thumb\s*\{[^}]*width:\s*28px/);
    expect(css).toMatch(/::-moz-range-thumb\s*\{[^}]*width:\s*22px/);
  });
});

describe('editor.css — компактная шапка и короткие экраны', () => {
  it('на ≤400px кнопка рандома — только иконка (span скрыт)', () => {
    const mq = css.match(/@media \(max-width: 400px\) \{[\s\S]*?\n\}/)?.[0] ?? '';
    expect(mq).toMatch(/#btn-random span\s*\{\s*display:\s*none;\s*\}/);
  });

  it('на ≤560px шапка компактная (логотип без текста)', () => {
    const mq = css.match(/@media \(max-width: 560px\) \{[\s\S]*?\n\}/)?.[0] ?? '';
    expect(mq).toMatch(/\.editor-header \.logo span\s*\{\s*display:\s*none;\s*\}/);
  });

  it('есть адаптация для низких экранов (ландшафт): превью 30vh', () => {
    const mq = css.match(/@media \(max-height: 520px\) \{[\s\S]*?\n\}/)?.[0] ?? '';
    expect(mq).toMatch(/minmax\(0,\s*30vh\)/);
    expect(mq).toMatch(/#stage\s*\{\s*width:\s*min\(100%,\s*30vh\)/);
  });
});

describe('editor.html — кнопка рандома переживает перевод', () => {
  const btn = html.match(/<button[^>]*id="btn-random"[^>]*>[\s\S]*?<\/button>/)?.[0] ?? '';

  it('текст в <span data-i18n>, на кнопке только data-i18n-attr для aria-label', () => {
    expect(btn).toMatch(/<span data-i18n="editor\.random">/);
    expect(btn).toMatch(/data-i18n-attr="aria-label:editor\.random"/);
    // data-i18n на самой кнопке заменил бы textContent и уничтожил span с эмодзи
    expect(btn.match(/<button[^>]*>/)[0]).not.toMatch(/\sdata-i18n="/);
  });

  it('эмодзи кубика — в разметке кнопки, до span', () => {
    expect(btn).toMatch(/>\s*🎲\s*<span/);
  });
});

describe('локали — editor.random без эмодзи', () => {
  it.each(['en', 'ru', 'zh', 'vi'])('%s: random — непустая строка без 🎲', (loc) => {
    const data = JSON.parse(read(`src/locales/${loc}.json`));
    const value = data?.editor?.random;
    expect(typeof value).toBe('string');
    expect(value.trim().length).toBeGreaterThan(0);
    expect(value).not.toContain('🎲');
  });
});

describe('rigEngine — фон превью никогда не boolean', () => {
  let CHARACTERS, renderFrame, createDefaultState;

  beforeAll(async () => {
    globalThis.Path2D = class Path2D {
      moveTo() {} lineTo() {} bezierCurveTo() {} quadraticCurveTo() {}
      arc() {} closePath() {} addPath() {} rect() {}
    };
    ({ CHARACTERS } = await import('../src/scripts/builders/characters/index.js'));
    ({ renderFrame, createDefaultState } = await import('../src/scripts/builders/rigEngine.js'));
  });

  /** ctx-стаб, пишущий все присваивания fillStyle и вызовы методов в лог */
  function recordingCtx() {
    const events = [];
    let fillStyle = '#000000'; // дефолт canvas — именно его видно при невалидном присваивании
    const target = {};
    const ctx = new Proxy(target, {
      get(t, prop) {
        if (prop === 'fillStyle') return fillStyle;
        if (typeof prop === 'symbol') return undefined;
        if (prop in t) return t[prop];
        return (...args) => { events.push({ method: String(prop), args, fillStyle }); };
      },
      set(t, prop, v) {
        if (prop === 'fillStyle') {
          fillStyle = v;
          events.push({ set: 'fillStyle', value: v });
          return true;
        }
        t[prop] = v;
        return true;
      }
    });
    return { ctx, events };
  }

  function frame(opts) {
    const ch = CHARACTERS[0];
    const { ctx, events } = recordingCtx();
    renderFrame(ctx, ch, createDefaultState(ch), 0, opts);
    const bgArc = events.find((e) => e.method === 'arc');
    return { events, bgArc };
  }

  it('background: true → fillStyle получает строку #e0f6f4 (регрессия чёрного круга)', () => {
    const { events, bgArc } = frame({ background: true });
    expect(bgArc, 'фоновый круг должен рисоваться').toBeTruthy();
    expect(typeof bgArc.fillStyle).toBe('string');
    expect(bgArc.fillStyle).toBe('#e0f6f4');
    expect(events.filter((e) => e.set === 'fillStyle').every((e) => typeof e.value === 'string')).toBe(true);
  });

  it('background: string → используется заданный цвет', () => {
    const { bgArc } = frame({ background: '#ffd166' });
    expect(bgArc?.fillStyle).toBe('#ffd166');
  });

  it('background: false → фонового круга нет (экспорт TGS прозрачный)', () => {
    const { events } = frame({ background: false });
    expect(events.some((e) => e.method === 'arc')).toBe(false);
    expect(events.some((e) => e.set === 'fillStyle' && e.value === '#e0f6f4')).toBe(false);
  });

  it('opts по умолчанию → фон рисуется цветом по умолчанию', () => {
    const { bgArc } = frame({});
    expect(bgArc?.fillStyle).toBe('#e0f6f4');
  });
});
