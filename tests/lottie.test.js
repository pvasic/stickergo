import { describe, it, expect } from 'vitest';
import pako from 'pako';
import { CHARACTERS, getCharacter } from '../src/scripts/builders/characters/index.js';
import { createDefaultState, partTransform, CANVAS_SIZE } from '../src/scripts/builders/rigEngine.js';
import { buildLottie, hexToLottie, TGS_FPS, TGS_DURATION } from '../src/scripts/builders/lottieConverter.js';
import { LOOP_DURATION } from '../src/scripts/builders/motions.js';
import { validateLottie, TGS_REQUIREMENTS } from '../src/scripts/builders/tgsValidator.js';

describe('lottieConverter: hexToLottie', () => {
  it('конвертирует #rrggbb в [0..1]', () => {
    expect(hexToLottie('#ffffff')).toEqual([1, 1, 1, 1]);
    expect(hexToLottie('#000000')).toEqual([0, 0, 0, 1]);
    const [r] = hexToLottie('#ff0000');
    expect(r).toBe(1);
  });
  it('поддерживает короткий формат #rgb', () => {
    expect(hexToLottie('#f00')).toEqual([1, 0, 0, 1]);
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

describe('lottieConverter: порядок фигур внутри слоя (TGS)', () => {
  // В Lottie shapes[0] рисуется поверх остальных (стандарт AE/Bodymovin,
  // rlottie/lottie-web), а canvas рисует фигуры по порядку — последняя сверху.
  // Конвертер обязан разворачивать порядок групп, иначе, например, белая
  // склера глаза перекрывает радужку/зрачок и глаза в TGS выглядят пустыми.

  const variantShapes = (ch, state, layer) => {
    const part = ch.parts.find((p) => p.id === layer.nm);
    const ps = state.parts[part.id];
    const variant = part.variants[ps.variant] || part.variants[0];
    return typeof variant.shapes === 'function' ? variant.shapes() : variant.shapes;
  };

  it('группы слоя идут в обратном порядке относительно фигур рига', () => {
    for (const ch of CHARACTERS) {
      const state = createDefaultState(ch);
      const l = buildLottie(ch, state);
      for (const layer of l.layers) {
        const shapes = variantShapes(ch, state, layer);
        expect(layer.shapes.length, `${ch.id}/${layer.nm}`).toBe(shapes.length);
        layer.shapes.forEach((g, k) => {
          const src = shapes[shapes.length - 1 - k];
          const sh = g.it.find((it) => it.ty === 'sh');
          const [vx, vy] = sh.ks.k.v[0];
          // совпадает с точностью округления r2
          expect(Math.abs(vx - src.path.v[0][0]), `${ch.id}/${layer.nm} g${k} x`).toBeLessThan(0.011);
          expect(Math.abs(vy - src.path.v[0][1]), `${ch.id}/${layer.nm} g${k} y`).toBeLessThan(0.011);
        });
      }
    }
  });

  it('глаза: зрачок и радужка поверх склеры (баг «пустых глаз» в TGS)', () => {
    const ch = CHARACTERS.find((c) => c.id === 'human');
    const state = createDefaultState(ch);
    state.parts.eyes.variant = 3; // gen1: склера → радужка → зрачок → блики
    const l = buildLottie(ch, state);
    const eyes = l.layers.find((ly) => ly.nm === 'eyes');

    const fillOf = (g) => g.it.find((it) => it.ty === 'fl')?.c.k ?? null;
    const near = (a, b) => a && a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 0.002);
    const isSclera = (g) => near(fillOf(g), [1, 1, 1, 1]) && g.it.some((it) => it.ty === 'st');
    const isPupil = (g) => near(fillOf(g), hexToLottie('#1e3a40'));
    const isIris = (g) => near(fillOf(g), hexToLottie('#35565e'));

    const scleraIdx = eyes.shapes.findIndex(isSclera);
    const pupilIdx = eyes.shapes.findIndex(isPupil);
    const irisIdx = eyes.shapes.findIndex(isIris);

    expect(scleraIdx).toBeGreaterThan(-1);
    expect(pupilIdx).toBeGreaterThan(-1);
    expect(irisIdx).toBeGreaterThan(-1);
    // в Lottie меньший индекс группы == рисуется поверх
    expect(irisIdx).toBeLessThan(scleraIdx);
    expect(pupilIdx).toBeLessThan(scleraIdx);
  });

  it('базовые глаза: белые блики — первые группы слоя (поверх радужки)', () => {
    const ch = CHARACTERS.find((c) => c.id === 'human');
    const state = createDefaultState(ch); // вариант 'big': эллипс + 2 белых блика на глаз
    const l = buildLottie(ch, state);
    const eyes = l.layers.find((ly) => ly.nm === 'eyes');
    const firstFill = eyes.shapes[0].it.find((it) => it.ty === 'fl')?.c.k;
    expect(firstFill).toEqual([1, 1, 1, 1]);
    // склера (цветная, с обводкой) — в конце слоя, под бликами
    const lastFill = eyes.shapes[eyes.shapes.length - 1].it.find((it) => it.ty === 'fl')?.c.k;
    expect(lastFill).not.toEqual([1, 1, 1, 1]);
  });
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
    l.op = 300; // 5 с при 60 fps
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

  // Официальный список запрещённых фич AE
  // (core.telegram.org/animated_stickers §Animation Requirements)

  it('Merge Paths / Star Shapes / Repeaters / Gradient Strokes запрещены', () => {
    const banned = [['mm', 'Merge Paths'], ['sr', 'Star Shapes'], ['rp', 'Repeaters'], ['gs', 'Gradient Strokes']];
    for (const [ty, name] of banned) {
      const l = base();
      l.layers[0].shapes[0].it.push({ ty });
      const v = validateLottie(l);
      expect(v.valid, ty).toBe(false);
      expect(v.errors.join(), ty).toMatch(name);
    }
  });

  it('маски запрещены', () => {
    const l = base();
    l.layers[0].masksProperties = [{ inv: false, mode: 'a' }];
    const v = validateLottie(l);
    expect(v.valid).toBe(false);
    expect(v.errors.join()).toMatch(/Masks/);
  });

  it('Layer Effects запрещены', () => {
    const l = base();
    l.layers[0].ef = [{ ty: 0, nm: 'Gaussian Blur' }];
    const v = validateLottie(l);
    expect(v.valid).toBe(false);
    expect(v.errors.join()).toMatch(/Effects/);
  });

  it('выражения (expression) запрещены', () => {
    const l = base();
    l.layers[0].ks.r = { a: 0, k: 0, x: 'var x = wiggle(2, 30);' };
    const v = validateLottie(l);
    expect(v.valid).toBe(false);
    expect(v.errors.join()).toMatch(/Expressions/);
  });

  it('Time Remapping запрещён', () => {
    const l = base();
    l.layers[0].tm = { a: 0, k: 0 };
    const v = validateLottie(l);
    expect(v.valid).toBe(false);
    expect(v.errors.join()).toMatch(/Time Remapping/);
  });

  it('Time Stretching (sr != 1) запрещено', () => {
    const l = base();
    l.layers[0].sr = 2;
    const v = validateLottie(l);
    expect(v.valid).toBe(false);
    expect(v.errors.join()).toMatch(/Time Stretching/);
  });

  it('Auto-Oriented слой (ao = 1) запрещён', () => {
    const l = base();
    l.layers[0].ao = 1;
    const v = validateLottie(l);
    expect(v.valid).toBe(false);
    expect(v.errors.join()).toMatch(/Auto-Oriented/);
  });

  it('track matte запрещён', () => {
    const l = base();
    l.layers[1].tt = 1;
    const v = validateLottie(l);
    expect(v.valid).toBe(false);
    expect(v.errors.join()).toMatch(/Track matte/);
  });

  it('незацикленная анимация запрещена', () => {
    const l = base();
    let anim = null;
    for (const layer of l.layers) {
      for (const prop of ['r', 'p', 's', 'o']) {
        if (layer.ks[prop].a === 1 && layer.ks[prop].k.length > 1) { anim = layer.ks[prop]; break; }
      }
      if (anim) break;
    }
    expect(anim).toBeTruthy();
    const last = anim.k[anim.k.length - 1];
    last.s = last.s.map((v) => v + 50); // разрыв цикла
    const v = validateLottie(l);
    expect(v.valid).toBe(false);
    expect(v.errors.join()).toMatch(/looped/i);
  });

  it('fr = 30 допустим, но предупреждает (официально требуется 60)', () => {
    const l = base();
    l.fr = 30;
    l.op = 60; // те же 2 с
    const v = validateLottie(l);
    expect(v.valid).toBe(true);
    expect(v.warnings.join()).toMatch(/60 FPS/);
  });

  it('экспорт приложения — 60 fps без предупреждений', () => {
    const l = base();
    expect(l.fr).toBe(60);
    const v = validateLottie(l);
    expect(v.valid).toBe(true);
    expect(v.warnings).toEqual([]);
  });
});

describe('lottieConverter: совместимость с rlottie (движок Telegram)', () => {
  // Регрессия «Telegram показывает file.tgs вместо анимированного стикера»:
  // rlottie (в отличие от терпимого lottie-web) рисует ПОЛНОСТЬЮ ПРОЗРАЧНЫЙ
  // кадр, если статическое скалярное свойство задано массивом (k:[0] вместо
  // k:0), а цвет без альфа-компоненты трактуется как прозрачный.
  // Проверено на реальном rlottie-wasm: до фикса non-transparent px = 0,
  // после — 25–39% кадра.

  const SCALAR_PROPS_LAYER = ['r', 'o'];   // rotation/opacity слоя — скаляры
  const VECTOR_PROPS_LAYER = ['p', 'a', 's']; // position/anchor/scale — массивы

  it.each(CHARACTERS.map((c) => c.id))('%s: статические скаляры — числа, векторы — массивы', (id) => {
    const ch = getCharacter(id);
    const l = buildLottie(ch, createDefaultState(ch));
    for (const layer of l.layers) {
      for (const prop of SCALAR_PROPS_LAYER) {
        const ks = layer.ks[prop];
        if (ks.a === 0) {
          expect(typeof ks.k, `${layer.nm}.ks.${prop} (rlottie рисует прозрачным при k:[x])`).toBe('number');
        } else {
          for (const kf of ks.k) expect(Array.isArray(kf.s)).toBe(true);
        }
      }
      for (const prop of VECTOR_PROPS_LAYER) {
        const ks = layer.ks[prop];
        if (ks.a === 0) expect(Array.isArray(ks.k), `${layer.nm}.ks.${prop}`).toBe(true);
      }
    }
  });

  it('трансформации групп и fill/stroke — статические скаляры (числа)', () => {
    for (const ch of CHARACTERS) {
      const l = buildLottie(ch, createDefaultState(ch));
      for (const layer of l.layers) {
        for (const g of layer.shapes) {
          const tr = g.it.find((it) => it.ty === 'tr');
          expect(typeof tr.r.k).toBe('number');
          expect(typeof tr.o.k).toBe('number');
          for (const it of g.it) {
            if (it.ty === 'fl' || it.ty === 'st') {
              expect(typeof it.o.k, `${layer.nm}/${g.nm} ${it.ty}.o`).toBe('number');
              if (it.ty === 'st') expect(typeof it.w.k).toBe('number');
            }
          }
        }
      }
    }
  });

  it('цвета fill/stroke — RGBA из 4 компонент, альфа = 1 (формат Bodymovin)', () => {
    for (const ch of CHARACTERS) {
      const l = buildLottie(ch, createDefaultState(ch));
      for (const layer of l.layers) {
        for (const g of layer.shapes) {
          for (const it of g.it) {
            if (it.ty === 'fl' || it.ty === 'st') {
              const c = it.c.k;
              expect(c.length, `${layer.nm}/${g.nm} ${it.ty}.c`).toBe(4);
              expect(c[3]).toBe(1);
            }
          }
        }
      }
    }
  });
});

describe('геометрия: объекты не выходят за холст (требование Telegram)', () => {
  // Официальное требование: «The objects must not leave the canvas».
  // Проверяем геометрически: вершины путей + касательные Безье + половина
  // толщины обводки, трансформированные partTransform так же, как это делает
  // lottieConverter (translate(pivot+d) → rotate → scale → translate(−pivot)),
  // в SAMPLES моментах цикла. Подтверждено рендером через rlottie:
  // ни один кадр не касается границ 512×512.
  const SAMPLES = 16;

  it.each(CHARACTERS.map((c) => c.id))('%s: bbox внутри холста', (id) => {
    const ch = getCharacter(id);
    const state = createDefaultState(ch);
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    for (let si = 0; si < SAMPLES; si++) {
      const t = (si / SAMPLES) * LOOP_DURATION;
      for (const part of ch.parts) {
        const ps = state.parts[part.id];
        if (!ps) continue;
        const variant = part.variants[ps.variant] || part.variants[0];
        const shapes = typeof variant.shapes === 'function' ? variant.shapes() : variant.shapes;
        const tf = partTransform(part, ps, t);
        const [px, py] = part.pivot;
        const cos = Math.cos((tf.rot * Math.PI) / 180);
        const sin = Math.sin((tf.rot * Math.PI) / 180);

        for (const s of shapes) {
          const pad = (s.stroke ? (s.strokeWidth ?? 6) : 0) / 2;
          const p = s.path;
          const pts = [];
          for (let k = 0; k < p.v.length; k++) {
            pts.push([p.v[k][0] - pad, p.v[k][1] - pad]);
            pts.push([p.v[k][0] + pad, p.v[k][1] + pad]);
            if (p.o[k]) pts.push([p.v[k][0] + p.o[k][0], p.v[k][1] + p.o[k][1]]);
            if (p.i[k]) pts.push([p.v[k][0] + p.i[k][0], p.v[k][1] + p.i[k][1]]);
          }
          for (const [x0, y0] of pts) {
            const lx = tf.sx * (x0 - px);
            const ly = tf.sy * (y0 - py);
            const x = px + tf.dx + lx * cos - ly * sin;
            const y = py + tf.dy + lx * sin + ly * cos;
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }
    }

    expect(minX, `${id}: minX`).toBeGreaterThanOrEqual(0);
    expect(minY, `${id}: minY`).toBeGreaterThanOrEqual(0);
    expect(maxX, `${id}: maxX`).toBeLessThanOrEqual(CANVAS_SIZE);
    expect(maxY, `${id}: maxY`).toBeLessThanOrEqual(CANVAS_SIZE);
  });
});
