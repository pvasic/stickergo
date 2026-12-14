import { describe, it, expect } from 'vitest';
import pako from 'pako';
import { CHARACTERS } from '../src/scripts/builders/characters/index.js';
import { createDefaultState } from '../src/scripts/builders/rigEngine.js';
import { buildLottie, hexToLottie, TGS_FPS, TGS_DURATION } from '../src/scripts/builders/lottieConverter.js';
import { validateLottie, TGS_REQUIREMENTS } from '../src/scripts/builders/tgsValidator.js';

describe('lottieConverter: hexToLottie', () => {
  it('конвертирует #rrggbb в [0..1]', () => {
    expect(hexToLottie('#ffffff')).toEqual([1, 1, 1]);
    expect(hexToLottie('#000000')).toEqual([0, 0, 0]);
    const [r] = hexToLottie('#ff0000');
    expect(r).toBe(1);
  });
  it('поддерживает короткий формат #rgb', () => {
    expect(hexToLottie('#f00')).toEqual([1, 0, 0]);
  });
});

describe('lottieConverter: документ', () => {
  for (const ch of CHARACTERS) {
    it(`${ch.id}: корректный Lottie-документ`, () => {
      const state = createDefaultState(ch);
      const l = buildLottie(ch, state);

      expect(l.v).toBeTruthy();
      expect(l.w).toBe(512);
      expect(l.h).toBe(512);
      expect(l.fr).toBe(TGS_FPS);
      expect(l.op - l.ip).toBe(TGS_FPS * TGS_DURATION);
      expect(l.ddd).toBe(0);
      expect(l.assets).toEqual([]);
      expect(l.layers.length).toBe(ch.parts.length);
      expect(l.layers.length).toBeLessThanOrEqual(TGS_REQUIREMENTS.maxLayers);
    });

    it(`${ch.id}: только shape-слои с допустимыми элементами`, () => {
      const l = buildLottie(ch, createDefaultState(ch));
      for (const layer of l.layers) {
        expect(layer.ty).toBe(4);
        expect(layer.ddd).toBe(0);
        expect(layer.tt).toBeUndefined();
        for (const g of layer.shapes) {
          expect(g.ty).toBe('gr');
          for (const it of g.it) {
            expect(['sh', 'fl', 'st', 'tr']).toContain(it.ty);
          }
        }
      }
    });

    it(`${ch.id}: цвета в диапазоне 0..1, пути конечны`, () => {
      const l = buildLottie(ch, createDefaultState(ch));
      for (const layer of l.layers) {
        for (const g of layer.shapes) {
          for (const it of g.it) {
            if (it.ty === 'fl' || it.ty === 'st') {
              for (const c of it.c.k) {
                expect(c).toBeGreaterThanOrEqual(0);
                expect(c).toBeLessThanOrEqual(1);
              }
            }
            if (it.ty === 'sh') {
              const k = it.ks.k;
              expect(k.v.length).toBe(k.i.length);
              expect(k.v.length).toBe(k.o.length);
              for (const arr of [...k.v, ...k.i, ...k.o]) {
                for (const n of arr) expect(Number.isFinite(n)).toBe(true);
              }
            }
          }
        }
      }
    });

    it(`${ch.id}: keyframes зациклены (первый == последний)`, () => {
      const l = buildLottie(ch, createDefaultState(ch));
      for (const layer of l.layers) {
        for (const prop of ['r', 'p', 's', 'o']) {
          const ks = layer.ks[prop];
          if (ks.a === 1) {
            const first = ks.k[0].s;
            const last = ks.k[ks.k.length - 1].s;
            expect(last.length).toBe(first.length);
            for (let i = 0; i < first.length; i++) {
              expect(Math.abs(first[i] - last[i]), `${layer.nm}.${prop}[${i}]`).toBeLessThan(0.02);
            }
            expect(ks.k[ks.k.length - 1].t).toBe(l.op);
          }
        }
      }
    });

    it(`${ch.id}: проходит валидацию TGS, gzip < 64KB`, () => {
      const l = buildLottie(ch, createDefaultState(ch));
      const gz = pako.gzip(JSON.stringify(l), { level: 9 });
      const v = validateLottie(l, gz.byteLength);
      expect(v.errors).toEqual([]);
      expect(v.valid).toBe(true);
      expect(gz.byteLength).toBeLessThan(TGS_REQUIREMENTS.maxFileSize);
    });
  }
});

describe('tgsValidator: ловит нарушения', () => {
  const base = () => buildLottie(CHARACTERS[1], createDefaultState(CHARACTERS[1]));

  it('превышение размера холста', () => {
    const l = base();
    l.w = 1024;
    expect(validateLottie(l).valid).toBe(false);
  });

  it('длительность > 3 с', () => {
    const l = base();
    l.op = 300; // 10 с при 30 fps
    const v = validateLottie(l);
    expect(v.valid).toBe(false);
    expect(v.errors.join()).toMatch(/Duration/);
  });

  it('fps вне 30..60', () => {
    const l = base();
    l.fr = 24;
    expect(validateLottie(l).valid).toBe(false);
  });

  it('растровые assets запрещены', () => {
    const l = base();
    l.assets = [{ id: 'img_0', p: 'data:image/png;base64,...' }];
    const v = validateLottie(l);
    expect(v.valid).toBe(false);
    expect(v.errors.join()).toMatch(/Assets/);
  });

  it('текстовые слои запрещены', () => {
    const l = base();
    l.layers[0].ty = 5;
    expect(validateLottie(l).valid).toBe(false);
  });

  it('3D-флаг запрещён', () => {
    const l = base();
    l.ddd = 1;
    expect(validateLottie(l).valid).toBe(false);
  });

  it('перебор слоёв > 30', () => {
    const l = base();
    l.layers = Array.from({ length: 31 }, (_, i) => ({ ...l.layers[0], ind: i + 1 }));
    expect(validateLottie(l).valid).toBe(false);
  });

  it('размер gzip > 64KB', () => {
    const l = base();
    expect(validateLottie(l, 65 * 1024).valid).toBe(false);
  });

  it('предупреждение при размере близком к лимиту', () => {
    const l = base();
    const v = validateLottie(l, Math.floor(64 * 1024 * 0.9));
    expect(v.valid).toBe(true);
    expect(v.warnings.length).toBeGreaterThan(0);
  });
});
