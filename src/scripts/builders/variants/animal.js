/**
 * variants/animal.js — генераторы дополнительных шаблонов частей животных.
 */
import {
  ellipse, circle, egg, blob, poly, roundedPoly, arc, star, heart,
  mirrorPath, scalePath, rotatePath, shape
} from '../shapeLib.js';
import { wrap } from './face.js';

const INK = 'ink';

/* вспомогательное: треугольное ухо с пивотом в основании */
function earTri(x, y, w, h, tilt, round = 0.28) {
  const rot = (px, py) => {
    const a = (tilt * Math.PI) / 180;
    return [x + (px - x) * Math.cos(a) - (py - y) * Math.sin(a), y + (px - x) * Math.sin(a) + (py - y) * Math.cos(a)];
  };
  return roundedPoly([rot(x, y - h), rot(x + w / 2, y + 8), rot(x - w / 2, y + 8)], Math.min(w, h) * round);
}

/* ==========================================================================
   УШИ  g = {cx, cy, spread, s}
   ========================================================================== */
export function genEars(g) {
  const { cx, cy, spread, s = 1 } = g;
  const out = [];
  const lx = cx - spread / 2;
  const rx = cx + spread / 2;

  const pair = (fnL, fnR = fnL) => [...fnL(lx, -1), ...fnR(rx, 1)];

  const pointy = (x, d, o = {}) => {
    const w = (o.w ?? 72) * s, h = (o.h ?? 90) * s, tilt = d * (o.tilt ?? 12);
    const outer = earTri(x, cy, w, h, tilt);
    const sh = [shape(outer, { fill: o.fill ?? 'main', stroke: INK, strokeWidth: 7 })];
    if (o.inner !== false) {
      sh.push(shape(scalePath(outer, 0.5, 0.55, x, cy + 10 * s), { fill: o.inner ?? 'blush', opacity: 0.75 }));
    }
    if (o.notch) {
      sh.push(shape(blob([[x + d * 4 * s, cy - h + 6 * s], [x + d * 16 * s, cy - h + 18 * s], [x + d * 2 * s, cy - h + 26 * s]], 1), { fill: o.bg ?? '#e0f6f4' }));
    }
    if (o.tuft) {
      sh.push(shape(blob([[x - 4 * s, cy - h + 4 * s], [x + 8 * s, cy - h - 22 * s], [x + 16 * s, cy - h + 6 * s]], 1), { fill: 'light', stroke: INK, strokeWidth: 4 }));
    }
    if (o.ring) {
      sh.push(shape(circle(x + d * 14 * s, cy - 12 * s, 7 * s), { fill: '#ffd166', stroke: INK, strokeWidth: 3.4 }));
    }
    return sh;
  };

  const round = (x, d, o = {}) => {
    const r = (o.r ?? 40) * s;
    const sh = [shape(circle(x, cy - r * 0.35, r), { fill: o.fill ?? 'main', stroke: INK, strokeWidth: 7 })];
    if (o.inner !== false) sh.push(shape(circle(x, cy - r * 0.3, r * 0.5), { fill: o.inner ?? 'blush', opacity: 0.7 }));
    return sh;
  };

  const floppy = (x, d, o = {}) => {
    const len = (o.len ?? 104) * s;
    const leaf = blob([
      [x + d * 6 * s, cy - 26 * s],
      [x + d * (o.w ?? 40) * s, cy - 10 * s],
      [x + d * (o.w ?? 40 + 8) * s, cy + len * 0.58],
      [x + d * 30 * s, cy + len],
      [x + d * 2 * s, cy + len * 0.8],
      [x - d * 8 * s, cy + 24 * s]
    ], 1);
    const sh = [shape(leaf, { fill: o.fill ?? 'main', stroke: INK, strokeWidth: 7 })];
    if (o.inner !== false) sh.push(shape(scalePath(leaf, 0.55, 0.7, x + d * 22 * s, cy + len * 0.4), { fill: o.inner ?? 'light', opacity: 0.7 }));
    return sh;
  };

  const longEar = (x, d, o = {}) => {
    const h = (o.h ?? 78) * s;
    const e = rotatePath(ellipse(x + d * 10 * s, cy - h * 0.77, (o.w ?? 26) * s, h), d * (o.tilt ?? 12), x, cy);
    const sh = [shape(e, { fill: o.fill ?? 'main', stroke: INK, strokeWidth: 7 })];
    if (o.inner !== false) sh.push(shape(scalePath(e, 0.45, 0.75, x + d * 10 * s, cy - h * 0.75), { fill: o.inner ?? 'blush', opacity: 0.65 }));
    return sh;
  };

  const folded = (x, d) => [
    shape(blob([[x - d * 30 * s, cy + 6 * s], [x + d * 12 * s, cy - 24 * s], [x + d * 36 * s, cy + 2 * s], [x + d * 10 * s, cy + 26 * s]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 }),
    shape(circle(x + d * 6 * s, cy, 9 * s), { fill: 'blush', opacity: 0.6 })
  ];

  const recipes = [
    () => pair((x, d) => pointy(x, d, { w: 78, h: 100 })),                        // 1 большие острые
    () => pair((x, d) => pointy(x, d, { w: 58, h: 66 })),                          // 2 маленькие острые
    () => pair((x, d) => pointy(x, d, { notch: true })),                           // 3 с зазубриной
    () => pair((x, d) => pointy(x, d, { tuft: true })),                            // 4 с пучками
    () => pair((x, d) => pointy(x, d, { inner: 'light' })),                        // 5 светлая внутренняя
    () => pair((x, d) => pointy(x, d, { inner: 'accent', fill: 'light' })),        // 6 инверсия цветов
    () => pair((x, d) => pointy(x, d, { ring: true })),                            // 7 с колечком
    () => pair((x, d) => round(x, d, { r: 46 })),                                  // 8 большие круглые
    () => pair((x, d) => round(x, d, { r: 30 })),                                  // 9 маленькие круглые
    () => pair((x, d) => round(x, d, { inner: 'accent' })),                        // 10 круглые, акцент внутри
    () => pair((x, d) => floppy(x, d, {})),                                        // 11 висячие
    () => pair((x, d) => floppy(x, d, { len: 132, w: 46 })),                       // 12 длинные висячие
    () => pair((x, d) => floppy(x, d, { len: 72, w: 36 })),                        // 13 короткие висячие
    () => pair((x, d) => floppy(x, d, { fill: 'accent', inner: 'light' })),        // 14 цветные висячие
    () => pair((x, d) => longEar(x, d, {})),                                       // 15 заячьи
    () => pair((x, d) => longEar(x, d, { h: 104, tilt: 6 })),                      // 16 длинные прямые
    () => pair((x, d) => longEar(x, d, { h: 58, tilt: 30, w: 22 })),               // 17 разведённые
    () => pair(folded),                                                            // 18 сложенные
    // 19 одно стоит, другое висит (смешная асимметрия)
    () => [...pointy(lx, -1, { w: 66, h: 84 }), ...floppy(rx, 1, { len: 96 })],
    // 20 одно сложено, другое длинное
    () => [...folded(lx, -1), ...longEar(rx, 1, { h: 92, tilt: 18 })]
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, 20);
}

/* ==========================================================================
   ХВОСТ  g = {x, y, dir, s}
   ========================================================================== */
export function genTail(g) {
  const { x, y, dir = 1, s = 1 } = g;
  const d = dir;
  const out = [];

  const bushyPath = (o = {}) => blob([
    [x, y],
    [x + d * 52 * s, y + 16 * s],
    [x + d * (98 * (o.w ?? 1)) * s, y - 22 * s],
    [x + d * (112 * (o.w ?? 1)) * s, y - (84 * (o.h ?? 1)) * s],
    [x + d * (82 * (o.w ?? 1)) * s, y - (128 * (o.h ?? 1)) * s],
    [x + d * 44 * s, y - (104 * (o.h ?? 1)) * s],
    [x + d * 64 * s, y - 46 * s],
    [x + d * 24 * s, y - 28 * s]
  ], 1);

  const tipBlob = (o = {}) => blob([
    [x + d * (82 * (o.w ?? 1)) * s, y - (128 * (o.h ?? 1)) * s],
    [x + d * (112 * (o.w ?? 1)) * s, y - (84 * (o.h ?? 1)) * s],
    [x + d * (96 * (o.w ?? 1)) * s, y - (56 * (o.h ?? 1)) * s],
    [x + d * (62 * (o.w ?? 1)) * s, y - (82 * (o.h ?? 1)) * s]
  ], 1);

  const thinPath = (o = {}) => blob([
    [x, y],
    [x + d * (60 * (o.reach ?? 1)) * s, y + 10 * s],
    [x + d * (92 * (o.reach ?? 1)) * s, y - 40 * s],
    [x + d * (84 * (o.reach ?? 1)) * s, y - (92 * (o.up ?? 1)) * s]
  ], 1, false);

  const stripes = (n, color = 'accent') => {
    const arr = [];
    for (let k = 0; k < n; k++) {
      const t = 0.28 + (k / n) * 0.5;
      const ox = 58 + t * 40, oy = -8 - t * 92;
      arr.push(shape(rotatePath(ellipse(x + d * ox * s, y + oy * s, 26 * s, 8 * s), d * (24 + t * 46), x + d * ox * s, y + oy * s), { fill: color, opacity: 0.85 }));
    }
    return arr;
  };

  const feathers = (n, o = {}) => {
    const arr = [];
    for (let k = 0; k < n; k++) {
      const ang = -0.62 + (k / Math.max(1, n - 1)) * 0.72;
      const len = (o.len ?? 96) * s * (1 - Math.abs(ang) * 0.25);
      const fx = x + Math.cos(ang) * len * d;
      const fy = y + Math.sin(ang) * len - 20 * s;
      arr.push(shape(rotatePath(ellipse((x + fx) / 2, (y + fy) / 2, len * 0.52, (o.w ?? 16) * s), (Math.atan2(fy - y, (fx - x) * d) * 180) / Math.PI * d, (x + fx) / 2, (y + fy) / 2), { fill: k % 2 ? (o.alt ?? 'accent') : 'main', stroke: INK, strokeWidth: 5.5 }));
    }
    return arr;
  };

  const recipes = [
    () => [shape(bushyPath(), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(tipBlob(), { fill: 'light' })],
    () => [shape(bushyPath(), { fill: 'main', stroke: INK, strokeWidth: 7 }), ...stripes(3)],
    () => [shape(bushyPath(), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(tipBlob(), { fill: 'accent' })],
    () => [shape(bushyPath({ w: 1.25, h: 1.15 }), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(tipBlob({ w: 1.25, h: 1.15 }), { fill: 'light' })], // гигантский
    () => [shape(bushyPath({ w: 0.75, h: 0.7 }), { fill: 'main', stroke: INK, strokeWidth: 7 })], // маленький пушистик
    () => [shape(bushyPath(), { fill: 'light', stroke: INK, strokeWidth: 7 }), ...stripes(2, 'accent')], // светлый в полоску
    () => { const p = thinPath(); return [shape(p, { stroke: 'main', strokeWidth: 20 * s }), shape(circle(x + d * 84 * s, y - 92 * s, 12 * s), { fill: 'light', stroke: INK, strokeWidth: 5 })]; },
    () => { const p = thinPath(); return [shape(p, { stroke: 'main', strokeWidth: 16 * s }), shape(circle(x + d * 84 * s, y - 92 * s, 9 * s), { fill: 'accent', stroke: INK, strokeWidth: 4 })]; },
    () => { const p = thinPath({ up: 1.4, reach: 0.8 }); return [shape(p, { stroke: 'main', strokeWidth: 18 * s })]; }, // вверх
    () => { const p = thinPath({ up: 0.6, reach: 1.3 }); return [shape(p, { stroke: 'main', strokeWidth: 18 * s }), shape(circle(x + d * 108 * s, y - 55 * s, 11 * s), { fill: 'light', stroke: INK, strokeWidth: 5 })]; }, // длинный низкий
    () => { // закрученный спиралью (смешно)
      return [
        shape(blob([[x, y], [x + d * 54 * s, y + 4 * s], [x + d * 74 * s, y - 44 * s], [x + d * 34 * s, y - 66 * s], [x + d * 22 * s, y - 30 * s], [x + d * 50 * s, y - 26 * s]], 1, false), { stroke: 'main', strokeWidth: 18 * s })
      ];
    },
    () => [shape(circle(x + d * 34 * s, y - 18 * s, 38 * s), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(circle(x + d * 24 * s, y - 30 * s, 12 * s), { fill: 'light', opacity: 0.8 })], // шарик
    () => [shape(circle(x + d * 30 * s, y - 14 * s, 26 * s), { fill: 'accent', stroke: INK, strokeWidth: 7 })], // маленький шарик
    () => feathers(3),
    () => feathers(4, { len: 104 }),
    () => feathers(2, { len: 120, w: 13 }),
    () => feathers(5, { len: 84, w: 13, alt: 'light' }),
    () => { // веер
      const arr = [];
      for (const [ang, len] of [[-0.62, 78], [-0.3, 92], [0.02, 84]]) {
        const fx = x + Math.cos(ang) * len * s * d;
        const fy = y + Math.sin(ang) * len * s;
        arr.push(shape(blob([[x, y], [fx - 14 * s, fy - 10 * s], [fx + 10 * s, fy - 18 * s], [fx + 16 * s, fy + 6 * s], [x + d * 20 * s, y + 12 * s]], 0.8), { fill: 'accent', stroke: INK, strokeWidth: 5.5 }));
      }
      return arr;
    },
    () => { // раздвоенный
      return [
        shape(blob([[x, y], [x + d * 50 * s, y - 20 * s], [x + d * 90 * s, y - 76 * s], [x + d * 60 * s, y - 52 * s], [x + d * 74 * s, y - 12 * s], [x + d * 30 * s, y + 8 * s]], 1), { fill: 'main', stroke: INK, strokeWidth: 6 }),
        shape(blob([[x + d * 90 * s, y - 76 * s], [x + d * 110 * s, y - 100 * s], [x + d * 96 * s, y - 58 * s]], 1), { fill: 'light', stroke: INK, strokeWidth: 5 })
      ];
    },
    () => [shape(bushyPath({ h: 0.85 }), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(heart(x + d * 96 * s, y - 104 * s, 22 * s), { fill: 'blush', stroke: INK, strokeWidth: 4 })] // с сердечком на кончике
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, 20);
}

/* ==========================================================================
   ГОЛОВА (четвероногие)  g = {cx, cy, rx, ryT, ryB}
   ========================================================================== */
export function genHeadQuad(g) {
  const { cx, cy, rx, ryT, ryB } = g;
  const out = [];
  const base = (o = {}) => shape(egg(cx, cy, (o.rx ?? rx), (o.ryT ?? ryT), (o.ryB ?? ryB)), { fill: o.fill ?? 'main', stroke: INK, strokeWidth: 8 });
  const cheekTufts = (w = 1) => [
    shape(blob([[cx - rx + 8, cy - 4], [cx - rx - 26 * w, cy + 10 * w], [cx - rx + 2, cy + 30 * w], [cx - rx - 22 * w, cy + 46 * w], [cx - rx + 16, cy + 50 * w]], 1), { fill: 'main', stroke: INK, strokeWidth: 6 }),
    shape(mirrorPath(blob([[cx - rx + 8, cy - 4], [cx - rx - 26 * w, cy + 10 * w], [cx - rx + 2, cy + 30 * w], [cx - rx - 22 * w, cy + 46 * w], [cx - rx + 16, cy + 50 * w]], 1), cx), { fill: 'main', stroke: INK, strokeWidth: 6 })
  ];

  const recipes = [
    () => [base({ rx: rx + 6, ryB: ryB + 8 })],                                    // 1 толстощёкий
    () => [base({ rx: rx - 8, ryT: ryT + 6 })],                                     // 2 вытянутый
    () => [base(), ...cheekTufts(0.8)],                                             // 3 с пушком
    () => [base(), ...cheekTufts(1.3)],                                             // 4 сильно пушистый
    () => [base({ fill: 'light' })],                                                // 5 светлая голова
    () => [base(), shape(blob([[cx - 34, cy - ryT + 6], [cx, cy - ryT - 16], [cx + 34, cy - ryT + 6], [cx, cy - ryT + 22]], 1), { fill: 'main', stroke: INK, strokeWidth: 6 })], // 6 хохолок на лбу
    () => [base(), shape(blob([[cx - 26, cy - ryT + 10], [cx, cy - ryT - 30], [cx + 8, cy - ryT + 4], [cx + 30, cy - ryT - 18], [cx + 26, cy - ryT + 16]], 0.6), { fill: 'main', stroke: INK, strokeWidth: 6 })], // 7 торчащие волоски
    () => [base(), shape(ellipse(cx, cy - ryT * 0.42, rx * 0.5, ryT * 0.24), { fill: 'light', opacity: 0.65 })], // 8 блик на лбу
    () => [base(), shape(blob([[cx - 30, cy - ryT + 4], [cx + 30, cy - ryT + 4], [cx + 18, cy - 20], [cx - 18, cy - 20]], 1), { fill: 'accent', opacity: 0.85 })], // 9 «шапочка»
    () => [base(), shape(blob([[cx - 12, cy - ryT + 8], [cx + 12, cy - ryT + 8], [cx + 10, cy - 10], [cx, cy + 8], [cx - 10, cy - 10]], 1), { fill: 'light', opacity: 0.9 })], // 10 проточина
    () => [base({ rx: rx - 4 }), shape(ellipse(cx, cy + ryB * 0.5, rx * 0.6, ryB * 0.4), { fill: 'light', opacity: 0.7 })], // 11 светлый подбородок
    () => [base(), shape(circle(cx - rx * 0.55, cy + ryB * 0.4, 10), { fill: 'blush', opacity: 0.6 }), shape(circle(cx + rx * 0.55, cy + ryB * 0.4, 10), { fill: 'blush', opacity: 0.6 })], // 12 щёчки-пятна
    () => [base({ fill: 'main' }), shape(egg(cx, cy + 6, rx * 0.92, ryT * 0.8, ryB * 0.86), { fill: 'light', opacity: 0.35 })], // 13 «двойной» контур
    () => [base(), shape(poly([[cx - rx * 0.7, cy - ryT * 0.5], [cx - rx * 0.35, cy - ryT * 0.62], [cx - rx * 0.4, cy - ryT * 0.3]]), { fill: 'accent', opacity: 0.85 }), shape(poly([[cx + rx * 0.7, cy - ryT * 0.5], [cx + rx * 0.35, cy - ryT * 0.62], [cx + rx * 0.4, cy - ryT * 0.3]]), { fill: 'accent', opacity: 0.85 })], // 14 пятна на скулах
    () => [base({ rx: rx + 2 }), shape(ellipse(cx, cy + ryB - 14, rx * 0.35, 12), { fill: 'light', opacity: 0.5 })], // 15 подбородочный блик
    () => [base(), shape(star(cx + rx * 0.5, cy - ryT * 0.55, 12, 5, 5), { fill: '#ffe08a', stroke: INK, strokeWidth: 3.5 })], // 16 со звездой
    () => [base(), shape(heart(cx - rx * 0.52, cy - ryT * 0.5, 16), { fill: 'blush', stroke: INK, strokeWidth: 3.5 })], // 17 с сердечком
    () => [base({ ryB: ryB - 10, rx: rx + 4 }), shape(blob([[cx - 20, cy + ryB - 6], [cx + 20, cy + ryB - 6], [cx, cy + ryB + 20]], 1), { fill: 'main', stroke: INK, strokeWidth: 6 })], // 18 с подбородком-капелькой
    () => [base(), shape(arc(cx, cy - ryT * 0.2, rx * 0.86, Math.PI * 1.25, Math.PI * 1.75), { stroke: 'accent', strokeWidth: 8 })], // 19 «ободок»
    () => [base({ rx: rx - 2, ryT: ryT - 2 }), ...cheekTufts(0.6), shape(ellipse(cx, cy - ryT * 0.5, rx * 0.4, ryT * 0.18), { fill: 'light', opacity: 0.6 })] // 20 пушок + блик
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, 20);
}

/* ==========================================================================
   ТЕЛО (четвероногие)  g = {cx, cy, rx, pawY}
   ========================================================================== */
export function genBodyQuad(g) {
  const { cx, cy, rx, pawY } = g;
  const out = [];
  const bodyBase = (o = {}) => shape(egg(cx, cy, (o.rx ?? rx), (o.ryT ?? 82), (o.ryB ?? 76)), { fill: o.fill ?? 'main', stroke: INK, strokeWidth: 8 });
  const paws = (fill = 'light', y = pawY) => [
    shape(blob([[cx - 50, y], [cx - 10, y], [cx - 10, y + 38], [cx - 50, y + 38]], 1), { fill, stroke: INK, strokeWidth: 6 }),
    shape(blob([[cx + 10, y], [cx + 50, y], [cx + 50, y + 38], [cx + 10, y + 38]], 1), { fill, stroke: INK, strokeWidth: 6 })
  ];
  const belly = () => shape(ellipse(cx, cy + 26, rx * 0.62, 46), { fill: 'light', stroke: INK, strokeWidth: 5 });

  const recipes = [
    () => [bodyBase(), belly(), ...paws()],                                            // 1 со светлым животиком
    () => [bodyBase(), ...paws()],                                                     // 2 простой + лапы
    () => [bodyBase(), ...paws('main'), shape(blob([[cx - 40, cy + 52], [cx + 40, cy + 52], [cx + 34, cy + 70], [cx - 34, cy + 70]], 1), { fill: 'light' })], // 3 «носочки»
    () => [bodyBase({ fill: 'light' }), shape(egg(cx, cy - 6, rx * 0.96, 74, 40), { fill: 'main' }), ...paws()], // 4 тёмная спинка
    () => [bodyBase(), belly(), ...paws(), shape(blob([[cx - rx + 4, cy - 30], [cx - 20, cy - 44], [cx + 20, cy - 44], [cx + rx - 4, cy - 30], [cx, cy - 8]], 1), { fill: 'accent', opacity: 0.85 })], // 5 «попона»
    () => [bodyBase(), belly(), ...paws(), shape(arc(cx, cy - 44, rx * 0.78, Math.PI * 0.15, Math.PI * 0.85), { stroke: 'accent', strokeWidth: 14 })], // 6 шарфик-дуга
    () => [bodyBase(), belly(), ...paws(), shape(blob([[cx - 26, cy - 40], [cx + 26, cy - 40], [cx + 18, cy + 6], [cx, cy + 16], [cx - 18, cy + 6]], 1), { fill: 'accent', stroke: INK, strokeWidth: 5 })], // 7 нагрудник
    () => [bodyBase(), ...paws(), ...[-1, 1].flatMap((dd) => [0, 1, 2].map((k) => shape(ellipse(cx + dd * (rx - 12), cy - 10 + k * 22, 12, 6), { fill: 'accent', opacity: 0.8 })))], // 8 полоски по бокам
    () => [bodyBase(), belly(), ...paws(), shape(circle(cx - 26, cy + 6, 9), { fill: 'accent', opacity: 0.85 }), shape(circle(cx + 20, cy + 30, 7), { fill: 'accent', opacity: 0.85 }), shape(circle(cx + 34, cy - 4, 6), { fill: 'accent', opacity: 0.85 })], // 9 пятнышки
    () => [bodyBase(), belly(), ...paws(), shape(heart(cx, cy + 18, 26), { fill: 'blush', stroke: INK, strokeWidth: 4 })], // 10 с сердечком
    () => [bodyBase(), belly(), ...paws(), shape(star(cx, cy + 16, 18, 8, 5), { fill: '#ffe08a', stroke: INK, strokeWidth: 4 })], // 11 со звездой
    () => [bodyBase({ rx: rx + 10 }), belly(), ...paws()],                             // 12 толстячок
    () => [bodyBase({ rx: rx - 10, ryT: 88 }), belly(), ...paws()],                    // 13 стройный
    () => [bodyBase(), ...paws(), shape(blob([[cx - rx + 6, cy + 30], [cx - 20, cy + 16], [cx, cy + 34], [cx + 20, cy + 16], [cx + rx - 6, cy + 30], [cx, cy + 70]], 1), { fill: 'light', stroke: INK, strokeWidth: 5 })], // 14 пушистый низ
    () => [bodyBase(), belly(), ...paws(), shape(blob([[cx - 56, cy - 30], [cx + 56, cy - 30], [cx + 62, cy - 6], [cx - 62, cy - 6]], 1), { fill: 'accent', stroke: INK, strokeWidth: 5 })], // 15 пояс
    () => [bodyBase(), ...paws(), shape(blob([[cx - rx + 10, cy - 20], [cx - 10, cy - 34], [cx + 30, cy - 20], [cx + rx - 10, cy + 10], [cx + 20, cy + 20], [cx - 20, cy + 10]], 1), { fill: 'accent', opacity: 0.5 })], // 16 пятно сбоку
    () => [bodyBase(), belly(), ...paws(), shape(poly([[cx - 8, cy - 44], [cx + 8, cy - 44], [cx + 5, cy + 20], [cx - 5, cy + 20]]), { fill: 'accent', opacity: 0.8 })], // 17 полоса по центру
    () => [bodyBase(), ...paws(), shape(blob([[cx - 34, cy - 6], [cx - 8, cy - 20], [cx + 18, cy - 6], [cx + 40, cy - 22], [cx + 34, cy + 6], [cx, cy - 4], [cx - 30, cy + 10]], 1), { fill: 'light', opacity: 0.8 })], // 18 волнистый узор
    () => [bodyBase({ fill: 'light' }), ...paws('light'), shape(egg(cx, cy + 4, rx * 0.9, 60, 66), { fill: 'main', opacity: 0.35 })], // 19 светлый с тенью
    () => [bodyBase(), belly(), ...paws(), shape(arc(cx, cy + 40, 30, Math.PI * 1.1, Math.PI * 1.9), { stroke: 'accent', strokeWidth: 7 }), shape(circle(cx - 30, cy + 44, 5), { fill: 'accent' }), shape(circle(cx + 30, cy + 44, 5), { fill: 'accent' })] // 20 «улыбка на животе»
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, 20);
}

/* ==========================================================================
   ГРУДКА / ВОРОСНИК (лиса)  g = {cx, cy, s}
   ========================================================================== */
export function genChestFur(g) {
  const { cx, cy, s = 1 } = g;
  const out = [];
  const ruff = (spikes, r, r2, fill = 'light', stroke = true) => {
    const pts = [];
    for (let k = 0; k < spikes * 2; k++) {
      const a = (k / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
      const rad = (k % 2 === 0 ? r : r2) * s;
      pts.push([cx + Math.cos(a) * rad * 0.9, cy + Math.sin(a) * rad]);
    }
    return shape(blob(pts, 0.9), { fill, ...(stroke ? { stroke: INK, strokeWidth: 5 } : {}) });
  };

  const recipes = [
    () => [ruff(5, 52, 30)],
    () => [ruff(7, 56, 30)],
    () => [ruff(9, 58, 34)],
    () => [ruff(4, 44, 24)],
    () => [ruff(6, 62, 34), ruff(5, 36, 20, 'white', false)],
    () => [shape(ellipse(cx, cy + 8 * s, 54 * s, 48 * s), { fill: 'light', stroke: INK, strokeWidth: 5 })],
    () => [shape(ellipse(cx, cy + 6 * s, 36 * s, 30 * s), { fill: 'light', stroke: INK, strokeWidth: 5 })],
    () => [shape(heart(cx, cy + 6 * s, 44 * s), { fill: 'light', stroke: INK, strokeWidth: 5 })],
    () => [shape(star(cx, cy + 4 * s, 40 * s, 18 * s, 5), { fill: 'light', stroke: INK, strokeWidth: 5 })],
    () => [ruff(5, 50, 26), shape(heart(cx, cy + 4 * s, 22 * s), { fill: 'blush', opacity: 0.8 })],
    () => [ruff(6, 54, 28, 'accent'), shape(circle(cx, cy + 4 * s, 12 * s), { fill: 'light' })],
    () => [shape(blob([[cx - 46 * s, cy - 20 * s], [cx, cy - 44 * s], [cx + 46 * s, cy - 20 * s], [cx + 30 * s, cy + 30 * s], [cx, cy + 52 * s], [cx - 30 * s, cy + 30 * s]], 1), { fill: 'light', stroke: INK, strokeWidth: 5 })],
    () => [ruff(8, 50, 22), ruff(6, 34, 16, 'white', false)],
    () => [shape(ellipse(cx, cy + 10 * s, 58 * s, 40 * s), { fill: 'light', stroke: INK, strokeWidth: 5 }), shape(arc(cx, cy + 14 * s, 30 * s, Math.PI * 0.2, Math.PI * 0.8), { stroke: 'accent', strokeWidth: 6 })],
    () => [ruff(5, 48, 26), ...[-1, 1].map((dd) => shape(circle(cx + dd * 26 * s, cy + 18 * s, 6 * s), { fill: 'blush', opacity: 0.7 }))],
    () => [shape(blob([[cx - 40 * s, cy - 10 * s], [cx - 14 * s, cy - 34 * s], [cx + 14 * s, cy - 34 * s], [cx + 40 * s, cy - 10 * s], [cx + 20 * s, cy + 34 * s], [cx, cy + 48 * s], [cx - 20 * s, cy + 34 * s]], 1), { fill: 'light', stroke: INK, strokeWidth: 5 })],
    () => [ruff(6, 52, 28), shape(star(cx + 18 * s, cy - 10 * s, 8 * s, 3.4 * s, 4), { fill: '#ffe08a' })],
    () => [shape(ellipse(cx, cy + 4 * s, 30 * s, 44 * s), { fill: 'light', stroke: INK, strokeWidth: 5 })], // узкий
    () => [ruff(3, 56, 40)], // крупные зубцы
    () => [ruff(6, 50, 26), shape(arc(cx, cy - 6 * s, 26 * s, Math.PI * 1.15, Math.PI * 1.85), { stroke: 'accent', strokeWidth: 6 }), shape(circle(cx, cy + 16 * s, 7 * s), { fill: 'accent' })] // с «ожерельем»
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, 20);
}

/* ==========================================================================
   КРЫЛО (птица)  g = {x, y, side, s}
   ========================================================================== */
export function genWing(g) {
  const { x, y, side = -1, s = 1 } = g;
  const d = side;
  const out = [];

  const wingBlob = (o = {}) => blob([
    [x + d * 6 * s, y - 8 * s],
    [x - d * (o.w ?? 34) * s, y + (o.b ?? 16) * s],
    [x - d * (o.w ?? 34 + 10) * s, y + (o.len ?? 72) * s],
    [x - d * 16 * s, y + (o.len ?? 72 + 18) * s],
    [x + d * 12 * s, y + 48 * s],
    [x + d * 14 * s, y + 10 * s]
  ].map(([px, py]) => [2 * x - px - d * 0, py]), 1); // отражаем форму относительно x

  // упрощаем: строим крыло напрямую «наружу» от тела
  const wing = (o = {}) => {
    const dirOut = d; // крыло торпит наружу в сторону side
    return blob([
      [x - dirOut * 6 * s, y - 8 * s],
      [x + dirOut * (o.w ?? 40) * s, y + (o.b ?? 14) * s],
      [x + dirOut * (o.w2 ?? o.w ?? 40 + 8) * s, y + (o.len ?? 76) * s],
      [x + dirOut * (o.tip ?? 20) * s, y + (o.len2 ?? 92) * s],
      [x - dirOut * 4 * s, y + 46 * s],
      [x - dirOut * 12 * s, y + 12 * s]
    ], 1);
  };
  const featherLines = (n, o = {}) => {
    const arr = [];
    for (let k = 1; k <= n; k++) {
      const yy = y + (18 + k * 16) * s;
      arr.push(shape(poly([[x + d * 6 * s, yy], [x + d * (o.len ?? 30) * s, yy + 8 * s]], false), { stroke: o.stroke ?? 'ink', strokeWidth: 3.4 * s }));
    }
    return arr;
  };

  const recipes = [
    () => [shape(wing({}), { fill: 'accent', stroke: INK, strokeWidth: 7 })],
    () => [shape(wing({}), { fill: 'accent', stroke: INK, strokeWidth: 7 }), ...featherLines(3, { stroke: 'light' })],
    () => [shape(wing({ w: 52, len: 88, len2: 104 }), { fill: 'accent', stroke: INK, strokeWidth: 7 })], // длинное
    () => [shape(wing({ w: 28, len: 56, len2: 66, tip: 16 }), { fill: 'accent', stroke: INK, strokeWidth: 6.5 })], // короткое
    () => [shape(wing({}), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(wing({ w: 24, len: 50, len2: 60, tip: 12 }), { fill: 'light', opacity: 0.8 })], // двухслойное
    () => [shape(wing({ w: 46, b: 6, len: 70, len2: 76, tip: 44 }), { fill: 'accent', stroke: INK, strokeWidth: 7 })], // острый кончик
    () => [shape(ellipse(x + d * 20 * s, y + 36 * s, 26 * s, 42 * s), { fill: 'accent', stroke: INK, strokeWidth: 6.5 })], // овальное
    () => [shape(circle(x + d * 18 * s, y + 34 * s, 26 * s), { fill: 'accent', stroke: INK, strokeWidth: 6.5 })], // круглое-крошка
    () => { // три пера
      const arr = [];
      for (const [dx, dy, rot] of [[8, 20, -18], [24, 44, -6], [34, 70, 10]]) {
        arr.push(shape(rotatePath(ellipse(x + d * dx * s, y + dy * s, 13 * s, 30 * s), d * rot, x + d * dx * s, y + dy * s), { fill: 'accent', stroke: INK, strokeWidth: 5.5 }));
      }
      return arr;
    },
    () => { // чешуйчатое (слоистые дуги)
      const arr = [shape(wing({}), { fill: 'accent', stroke: INK, strokeWidth: 7 })];
      for (const k of [0, 1, 2]) {
        arr.push(shape(arc(x + d * 10 * s, y + (16 + k * 20) * s, (20 - k * 3) * s, Math.PI * 0.15, Math.PI * 0.85), { stroke: 'light', strokeWidth: 4 * s }));
      }
      return arr;
    },
    () => [shape(wing({}), { fill: 'light', stroke: INK, strokeWidth: 7 }), ...featherLines(3, { stroke: 'accent' })], // светлое
    () => [shape(wing({ w: 44, len: 80, len2: 96, tip: 26 }), { fill: 'accent', stroke: INK, strokeWidth: 7 }), shape(blob([[x + d * 30 * s, y + 66 * s], [x + d * 46 * s, y + 80 * s], [x + d * 22 * s, y + 92 * s]], 1), { fill: 'light' })], // светлый кончик
    () => { // зубчатый край
      const arr = [shape(wing({}), { fill: 'accent', stroke: INK, strokeWidth: 7 })];
      for (let k = 0; k < 3; k++) {
        arr.push(shape(poly([[x + d * (34 - k * 6) * s, y + (44 + k * 16) * s], [x + d * (46 - k * 6) * s, y + (54 + k * 16) * s], [x + d * (32 - k * 6) * s, y + (60 + k * 16) * s]]), { fill: 'accent', stroke: INK, strokeWidth: 4 }));
      }
      return arr;
    },
    () => [shape(wing({}), { fill: 'accent', stroke: INK, strokeWidth: 7 }), shape(star(x + d * 26 * s, y + 40 * s, 9 * s, 4 * s, 5), { fill: '#ffe08a' })], // со звездой
    () => [shape(wing({}), { fill: 'accent', stroke: INK, strokeWidth: 7 }), shape(heart(x + d * 26 * s, y + 44 * s, 14 * s), { fill: 'blush' })], // с сердцем
    () => { // сложенное длинное
      return [shape(blob([[x - d * 8 * s, y - 6 * s], [x + d * 22 * s, y + 4 * s], [x + d * 30 * s, y + 90 * s], [x + d * 12 * s, y + 100 * s], [x - d * 2 * s, y + 40 * s]], 1), { fill: 'accent', stroke: INK, strokeWidth: 7 })];
    },
    () => [shape(wing({ w: 40, len: 76, len2: 92 }), { fill: 'main', stroke: INK, strokeWidth: 7 }), ...featherLines(3)], // в цвет тела
    () => { // двойное (верхнее маленькое)
      return [
        shape(wing({}), { fill: 'accent', stroke: INK, strokeWidth: 7 }),
        shape(wing({ w: 20, b: -6, len: 30, len2: 36, tip: 10 }), { fill: 'light', stroke: INK, strokeWidth: 5 })
      ];
    },
    () => { // пушистое
      const arr = [shape(wing({}), { fill: 'accent', stroke: INK, strokeWidth: 7 })];
      for (const [dx, dy] of [[36, 30], [44, 52], [34, 74], [18, 88]]) {
        arr.push(shape(circle(x + d * dx * s, y + dy * s, 9 * s), { fill: 'accent', stroke: INK, strokeWidth: 4 }));
      }
      return arr;
    },
    () => [shape(wing({ w: 48, len: 84, len2: 100, tip: 30 }), { fill: 'accent', stroke: INK, strokeWidth: 7 }), shape(poly([[x + d * 12 * s, y + 20 * s], [x + d * 40 * s, y + 60 * s], [x + d * 30 * s, y + 84 * s]]), { fill: 'light', opacity: 0.6 })] // с «лучом»
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, 20);
}

/* ==========================================================================
   ХОХОЛОК (птица)  g = {cx, y, s}
   ========================================================================== */
export function genCrest(g) {
  const { cx, y, s = 1 } = g;
  const out = [];
  const feather = (dx, tilt, len, fill = 'accent') =>
    shape(rotatePath(blob([[cx + dx - 6 * s, y + 6 * s], [cx + dx - 2 * s, y - len], [cx + dx + 10 * s, y - len * 0.6], [cx + dx + 6 * s, y + 6 * s]], 1), tilt, cx + dx, y + 6 * s), { fill, stroke: INK, strokeWidth: 5 });

  const recipes = [
    () => [feather(0, 0, 56 * s)],
    () => [feather(-4 * s, -10, 68 * s)],
    () => [feather(-14 * s, -22, 44 * s), feather(2 * s, 0, 58 * s), feather(18 * s, 22, 44 * s)],
    () => [feather(-10 * s, -14, 52 * s), feather(10 * s, 14, 52 * s)],
    () => [feather(-16 * s, -30, 38 * s), feather(-6 * s, -12, 52 * s), feather(4 * s, 4, 58 * s), feather(14 * s, 20, 46 * s), feather(24 * s, 34, 34 * s)],
    () => [shape(blob([[cx - 26 * s, y + 4 * s], [cx - 12 * s, y - 44 * s], [cx + 2 * s, y - 10 * s], [cx + 18 * s, y - 50 * s], [cx + 26 * s, y + 2 * s]], 0.7), { fill: 'accent', stroke: INK, strokeWidth: 5 })], // панковский
    () => [shape(blob([[cx - 30 * s, y + 2 * s], [cx - 22 * s, y - 30 * s], [cx - 8 * s, y - 48 * s], [cx + 8 * s, y - 50 * s], [cx + 22 * s, y - 32 * s], [cx + 30 * s, y + 2 * s]], 1), { fill: 'accent', stroke: INK, strokeWidth: 5 })], // «ирокез-волна»
    () => [shape(circle(cx, y - 26 * s, 20 * s), { fill: 'accent', stroke: INK, strokeWidth: 5 }), shape(circle(cx - 4 * s, y - 32 * s, 6 * s), { fill: 'light', opacity: 0.8 })], // шарик
    () => [feather(0, 6, 60 * s, 'main'), shape(circle(cx + 8 * s, y - 62 * s, 7 * s), { fill: 'accent', stroke: INK, strokeWidth: 4 })], // с бусиной
    () => [feather(-8 * s, -18, 40 * s, 'blush'), feather(8 * s, 18, 40 * s, 'blush')], // розовые
    () => [shape(blob([[cx - 6 * s, y], [cx - 20 * s, y - 30 * s], [cx - 4 * s, y - 24 * s], [cx - 12 * s, y - 56 * s], [cx + 4 * s, y - 34 * s], [cx + 6 * s, y - 62 * s], [cx + 14 * s, y - 30 * s], [cx + 8 * s, y]], 0.6), { fill: 'accent', stroke: INK, strokeWidth: 4.5 })], // молния
    () => [feather(-18 * s, -34, 34 * s), feather(0, -4, 64 * s), feather(18 * s, 34, 34 * s, 'light')],
    () => [shape(star(cx, y - 34 * s, 18 * s, 8 * s, 5), { fill: '#ffe08a', stroke: INK, strokeWidth: 4 }), shape(poly([[cx, y - 18 * s], [cx, y + 4 * s]], false), { stroke: INK, strokeWidth: 5 })], // звезда на ножке
    () => [shape(heart(cx, y - 30 * s, 22 * s), { fill: 'blush', stroke: INK, strokeWidth: 4.5 }), shape(poly([[cx, y - 16 * s], [cx, y + 4 * s]], false), { stroke: INK, strokeWidth: 5 })], // сердце
    () => [shape(arc(cx + 4 * s, y - 34 * s, 18 * s, Math.PI * 0.2, Math.PI * 1.6), { stroke: 'accent', strokeWidth: 9 }), shape(circle(cx + 20 * s, y - 40 * s, 6 * s), { fill: 'accent', stroke: INK, strokeWidth: 3.5 })], // завиток
    () => [feather(-24 * s, -40, 30 * s), feather(-12 * s, -24, 44 * s), feather(0, -6, 56 * s)], // каскад влево
    () => [feather(0, 6, 50 * s), feather(12 * s, 26, 38 * s)], // набок
    () => [shape(blob([[cx - 34 * s, y + 6 * s], [cx - 30 * s, y - 14 * s], [cx, y - 22 * s], [cx + 30 * s, y - 14 * s], [cx + 34 * s, y + 6 * s]], 1), { fill: 'accent', stroke: INK, strokeWidth: 5 }), shape(circle(cx, y - 30 * s, 8 * s), { fill: 'light', stroke: INK, strokeWidth: 4 })], // «шапочка» с помпоном
    () => [feather(-6 * s, -12, 50 * s), feather(10 * s, 16, 36 * s), shape(star(cx - 16 * s, y - 52 * s, 7 * s, 3 * s, 4), { fill: '#ffe08a' })],
    () => [shape(poly([[cx - 4 * s, y + 4 * s], [cx - 10 * s, y - 40 * s], [cx + 2 * s, y - 30 * s], [cx - 2 * s, y - 64 * s], [cx + 10 * s, y - 34 * s], [cx + 6 * s, y + 4 * s]]), { fill: 'accent', stroke: INK, strokeWidth: 4.5 })] // пламя
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, 20);
}

/* ==========================================================================
   КЛЮВ (птица)  g = {cx, cy, s}
   ========================================================================== */
export function genBeak(g) {
  const { cx, cy, s = 1 } = g;
  const out = [];
  const BEAK = '#ffd166';
  const BEAK2 = '#f4a259';

  const upper = (w, h, fill = BEAK) => shape(roundedPoly([[cx - w * s, cy - 6 * s], [cx + w * s, cy - 6 * s], [cx, cy - 6 * s + h * s]], 7 * s), { fill, stroke: INK, strokeWidth: 5 * s });
  const lower = (w, h, fill = BEAK2) => shape(roundedPoly([[cx - w * s, cy + 4 * s], [cx + w * s, cy + 4 * s], [cx, cy + 4 * s + h * s]], 6 * s), { fill, stroke: INK, strokeWidth: 4.5 * s });
  const nostril = () => shape(circle(cx - 5 * s, cy - 1 * s, 1.8 * s), { fill: INK });

  const recipes = [
    () => [upper(18, 26), nostril()],
    () => [upper(13, 40)],                                       // длинный
    () => [upper(24, 20)],                                       // широкий
    () => [upper(10, 22)],                                       // крошечный
    () => [upper(18, 18), lower(13, 16)],                        // приоткрытый
    () => [upper(18, 16), lower(15, 26), shape(blob([[cx - 8 * s, cy + 12 * s], [cx + 8 * s, cy + 12 * s], [cx, cy + 26 * s]], 1), { fill: '#ff9db0' })], // открытый с язычком
    () => [upper(20, 34, BEAK2)],                                // оранжевый
    () => [shape(blob([[cx - 18 * s, cy - 8 * s], [cx + 18 * s, cy - 8 * s], [cx + 12 * s, cy + 10 * s], [cx + 4 * s, cy + 30 * s], [cx, cy + 8 * s]], 1), { fill: BEAK, stroke: INK, strokeWidth: 5 * s })], // крючковатый (попугай)
    () => [upper(16, 24), shape(poly([[cx - 16 * s, cy - 6 * s], [cx + 16 * s, cy - 6 * s], [cx + 10 * s, cy + 2 * s], [cx - 10 * s, cy + 2 * s]]), { fill: BEAK2, opacity: 0.8 })], // двухцветный
    () => [upper(19, 27), shape(arc(cx, cy - 14 * s, 12 * s, Math.PI * 1.15, Math.PI * 1.85), { stroke: INK, strokeWidth: 3 })], // с «улыбкой»
    () => [shape(ellipse(cx, cy + 6 * s, 22 * s, 14 * s), { fill: BEAK, stroke: INK, strokeWidth: 5 * s }), nostril()], // овальный
    () => [shape(roundedPoly([[cx - 24 * s, cy - 6 * s], [cx + 24 * s, cy - 6 * s], [cx + 18 * s, cy + 14 * s], [cx - 18 * s, cy + 14 * s]], 8 * s), { fill: BEAK, stroke: INK, strokeWidth: 5 * s }), nostril()], // утиный
    () => [upper(15, 30), lower(11, 12)],                        // болтает
    () => [upper(17, 24), shape(circle(cx + 12 * s, cy - 12 * s, 3 * s), { fill: BEAK2 })], // с веснушкой
    () => [shape(roundedPoly([[cx - 14 * s, cy - 8 * s], [cx + 20 * s, cy - 2 * s], [cx - 2 * s, cy + 26 * s]], 6 * s), { fill: BEAK, stroke: INK, strokeWidth: 5 * s })], // асимметричный
    () => [upper(18, 26, '#f7b267'), nostril()],                 // персиковый
    () => [upper(16, 22), lower(12, 30)],                        // широко раскрыт
    () => [shape(blob([[cx - 16 * s, cy - 6 * s], [cx + 16 * s, cy - 6 * s], [cx + 10 * s, cy + 24 * s], [cx, cy + 34 * s], [cx - 10 * s, cy + 24 * s]], 1), { fill: BEAK, stroke: INK, strokeWidth: 5 * s }), shape(poly([[cx - 8 * s, cy + 6 * s], [cx + 8 * s, cy + 6 * s]], false), { stroke: BEAK2, strokeWidth: 3 })], // пухлый
    () => [upper(12, 34), shape(poly([[cx, cy + 20 * s], [cx, cy + 30 * s]], false), { stroke: BEAK2, strokeWidth: 3 })], // острый с линией
    () => [upper(18, 24), shape(star(cx + 16 * s, cy + 8 * s, 6 * s, 2.6 * s, 4), { fill: '#ffe08a' })] // с искоркой
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, 20);
}

/* ==========================================================================
   ЛАПЫ (птица)  g = {cx, y, s}
   ========================================================================== */
export function genFeet(g) {
  const { cx, y, s = 1 } = g;
  const out = [];
  const FEET = '#f7b267';

  const leg = (x, h = 38 * s, w = 9 * s) => shape({ v: [[x, y], [x, y + h]], i: [[0, 0], [0, 0]], o: [[0, 0], [0, 0]], c: false }, { stroke: FEET, strokeWidth: w });
  const toes = (x, yy, spread = 16 * s) => shape({ v: [[x - spread, yy + 10 * s], [x, yy], [x + spread, yy + 10 * s]], i: [[0, 0], [0, 0], [0, 0]], o: [[0, 0], [0, 0], [0, 0]], c: false }, { stroke: FEET, strokeWidth: 7 * s });
  const webbed = (x, yy) => shape(blob([[x - 18 * s, yy + 4 * s], [x + 18 * s, yy + 4 * s], [x + 12 * s, yy + 18 * s], [x - 12 * s, yy + 18 * s]], 1), { fill: FEET, stroke: INK, strokeWidth: 4 * s });
  const pair = (fn) => [...fn(cx - 28 * s), ...fn(cx + 28 * s)];

  const recipes = [
    () => pair((x) => [leg(x), toes(x, y + 38 * s)]),
    () => pair((x) => [leg(x, 38 * s), webbed(x, y + 38 * s)]),
    () => pair((x) => [leg(x, 52 * s), toes(x, y + 52 * s)]),                          // длинные
    () => pair((x) => [leg(x, 24 * s), toes(x, y + 24 * s, 12 * s)]),                  // короткие
    () => pair((x) => [leg(x, 38 * s, 6 * s), toes(x, y + 38 * s, 12 * s)]),           // тонкие
    () => pair((x) => [leg(x, 38 * s, 12 * s), toes(x, y + 38 * s, 20 * s)]),          // толстые
    () => pair((x) => [leg(x, 38 * s), toes(x, y + 38 * s), shape(poly([[x, y + 38 * s], [x - 6 * s, y + 52 * s]], false), { stroke: FEET, strokeWidth: 6 * s })]), // задний палец
    () => pair((x) => [leg(x, 38 * s), shape(roundedPoly([[x - 16 * s, y + 38 * s], [x + 16 * s, y + 38 * s], [x + 14 * s, y + 56 * s], [x - 14 * s, y + 56 * s]], 8 * s), { fill: FEET, stroke: INK, strokeWidth: 4 })]), // «ботинки»
    () => pair((x) => [leg(x, 38 * s), shape(blob([[x - 20 * s, y + 42 * s], [x - 6 * s, y + 34 * s], [x + 8 * s, y + 44 * s], [x + 20 * s, y + 36 * s], [x + 16 * s, y + 54 * s], [x - 16 * s, y + 54 * s]], 1), { fill: FEET, stroke: INK, strokeWidth: 4 })]), // «ласты»
    () => pair((x) => [shape(poly([[x, y], [x - 5 * s, y + 14 * s], [x + 5 * s, y + 26 * s], [x, y + 38 * s]], false), { stroke: FEET, strokeWidth: 8 * s }), toes(x, y + 38 * s)]), // зигзаг-ноги
    () => pair((x) => [leg(x, 38 * s), shape(poly([[x - 18 * s, y + 46 * s], [x - 6 * s, y + 38 * s], [x + 6 * s, y + 46 * s], [x + 18 * s, y + 38 * s]], false), { stroke: FEET, strokeWidth: 6 * s })]), // волнистые пальцы
    () => [leg(cx - 18 * s, 38 * s), toes(cx - 18 * s, y + 38 * s)],                   // одна лапа (смешно)
    () => pair((x) => [leg(x, 38 * s), toes(x, y + 38 * s), shape(roundedPoly([[x - 8 * s, y + 30 * s], [x + 8 * s, y + 30 * s], [x + 8 * s, y + 38 * s], [x - 8 * s, y + 38 * s]], 3 * s), { fill: 'accent' })]), // «носочки»
    () => pair((x) => [leg(x, 44 * s), shape(poly([[x - 14 * s, y + 52 * s], [x, y + 44 * s], [x + 14 * s, y + 52 * s], [x, y + 58 * s]]), { fill: FEET, stroke: INK, strokeWidth: 3.5 })]), // когтистые
    () => pair((x) => [leg(x, 38 * s), toes(x, y + 38 * s, 20 * s), shape(poly([[x, y + 30 * s], [x, y + 44 * s]], false), { stroke: INK, strokeWidth: 2.6 })]), // с «пальцевой» линией
    () => pair((x) => [shape(ellipse(x, y + 30 * s, 12 * s, 24 * s), { fill: FEET, stroke: INK, strokeWidth: 4.5 }), toes(x, y + 50 * s, 13 * s)]), // пушистые ноги
    () => pair((x) => [leg(x, 38 * s), shape(circle(x, y + 44 * s, 9 * s), { fill: FEET, stroke: INK, strokeWidth: 4 })]), // круглые «подушечки»
    () => pair((x) => [leg(x, 30 * s), leg(x + 8 * s, 30 * s, 6 * s), toes(x + 4 * s, y + 30 * s)]), // двойная нога
    () => pair((x) => [leg(x, 38 * s), shape(poly([[x - 10 * s, y + 48 * s], [x + 10 * s, y + 48 * s], [x, y + 58 * s]]), { fill: FEET, stroke: INK, strokeWidth: 4 })]), // треугольные пальцы
    () => pair((x) => [leg(x, 38 * s, 9 * s), shape(blob([[x - 16 * s, y + 40 * s], [x, y + 34 * s], [x + 16 * s, y + 40 * s], [x + 10 * s, y + 52 * s], [x - 10 * s, y + 52 * s]], 1), { fill: FEET, stroke: INK, strokeWidth: 4 })]) // широкая ступня
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, 20);
}
