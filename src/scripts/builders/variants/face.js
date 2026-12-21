/**
 * variants/face.js — генераторы дополнительных шаблонов ЧАСТЕЙ ЛИЦА.
 * Каждый gen* возвращает массив из 20 вариантов { id, nameKey, shapes }.
 * Именование: variants.style1..style20 (ключи i18n).
 */
import {
  ellipse, circle, egg, blob, poly, roundedPoly, arc, star, heart,
  mirrorPath, scalePath, rotatePath, translatePath, shape
} from '../shapeLib.js';

const INK = 'ink';
export const GEN_COUNT = 20;

export const wrap = (i, shapes) => ({ id: 'gen' + i, nameKey: 'variants.style' + i, shapes });

/* Пастельно-анимешные цвета радужки */
const IRIS = ['#35565e', '#4a7ba7', '#7a5ea8', '#5e8c6a', '#b07a4a', '#5e8c8a', '#a85e7a'];

/* ==========================================================================
   ГЛАЗА
   ========================================================================== */
export function genEyes(g) {
  const { cx, cy, gap, s = 1 } = g;
  const L = cx - gap / 2;
  const R = cx + gap / 2;
  const out = [];

  // базовый «большой глаз» с цветной радужкой и бликами
  const rich = (x, iris, opts = {}) => {
    const rx = (opts.rx ?? 21) * s;
    const ry = (opts.ry ?? 28) * s;
    const sh = [];
    sh.push(shape(ellipse(x, cy, rx, ry), { fill: 'white', stroke: INK, strokeWidth: 5 * s }));
    sh.push(shape(ellipse(x, cy + 3 * s, rx * 0.78, ry * 0.74), { fill: iris }));
    // нижний светлый сегмент радужки — «градиент»
    sh.push(shape(ellipse(x, cy + ry * 0.32, rx * 0.55, ry * 0.34), { fill: opts.irisLight || '#9fc4dd', opacity: 0.85 }));
    sh.push(shape(circle(x, cy + 2 * s, rx * 0.34), { fill: '#1e3a40' }));
    sh.push(shape(circle(x - rx * 0.34, cy - ry * 0.4, 7 * s), { fill: 'white' }));
    sh.push(shape(circle(x + rx * 0.32, cy + ry * 0.3, 3.4 * s), { fill: 'white', opacity: 0.9 }));
    if (opts.lid) {
      sh.push(shape(arc(x, cy - ry * 0.1, rx * 1.06, Math.PI * 1.08, Math.PI * 1.92), { stroke: INK, strokeWidth: 6.5 * s }));
    }
    return sh;
  };

  const pair = (fn) => [...fn(L, -1), ...fn(R, 1)];

  // 1-5: большие глаза, 5 цветов радужки
  for (let k = 0; k < 5; k++) {
    out.push(wrap(out.length + 1, pair((x) => rich(x, IRIS[k], { lid: true }))));
  }
  // 6: искрящиеся со звездой
  out.push(wrap(out.length + 1, pair((x) => [
    ...rich(x, IRIS[1]),
    shape(star(x + 16 * s, cy - 22 * s, 8 * s, 3.4 * s, 4), { fill: '#ffe08a' })
  ])));
  // 7: с длинными ресницами
  out.push(wrap(out.length + 1, pair((x, d) => [
    ...rich(x, IRIS[2], { lid: true }),
    ...[[-0.55, -16], [-0.18, -21], [0.22, -20]].map(([ax, ay]) =>
      shape(poly([[x + ax * 14 * s, cy + ay * s * 1.4], [x + ax * 20 * s + d * 3 * s, cy + ay * s * 1.9]], false), { stroke: INK, strokeWidth: 4 * s }))
  ])));
  // 8: полузакрытые «крутые»
  out.push(wrap(out.length + 1, pair((x) => {
    const sh = rich(x, IRIS[0], { ry: 24 });
    sh.push(shape(blob([[x - 22 * s, cy - 12 * s], [x + 22 * s, cy - 16 * s], [x + 22 * s, cy - 4 * s], [x - 22 * s, cy]], 1), { fill: 'skin', stroke: INK, strokeWidth: 4 * s }));
    return sh;
  })));
  // 9: узкие «хищные»
  out.push(wrap(out.length + 1, pair((x, d) => [
    shape(ellipse(x, cy, 23 * s, 12 * s), { fill: 'white', stroke: INK, strokeWidth: 5 * s }),
    shape(circle(x + d * 3 * s, cy, 8 * s), { fill: IRIS[1] }),
    shape(circle(x + d * 3 * s, cy, 3.4 * s), { fill: '#1e3a40' }),
    shape(circle(x + d * 1 * s - 3 * s, cy - 3 * s, 2.6 * s), { fill: 'white' })
  ])));
  // 10: круглые удивлённые с маленькой точкой
  out.push(wrap(out.length + 1, pair((x) => [
    shape(circle(x, cy, 25 * s), { fill: 'white', stroke: INK, strokeWidth: 6 * s }),
    shape(circle(x, cy + 2 * s, 10 * s), { fill: IRIS[0] }),
    shape(circle(x, cy + 2 * s, 4.5 * s), { fill: '#1e3a40' }),
    shape(circle(x - 5 * s, cy - 6 * s, 5 * s), { fill: 'white' })
  ])));
  // 11: звёздные
  out.push(wrap(out.length + 1, pair((x) => [
    shape(ellipse(x, cy, 22 * s, 28 * s), { fill: '#2e4c54', stroke: INK, strokeWidth: 5 * s }),
    shape(star(x, cy - 2 * s, 14 * s, 6 * s, 5), { fill: '#ffe08a' }),
    shape(circle(x - 8 * s, cy - 13 * s, 4 * s), { fill: 'white' })
  ])));
  // 12: сердечки (влюблённый)
  out.push(wrap(out.length + 1, pair((x) => [
    shape(ellipse(x, cy, 22 * s, 27 * s), { fill: '#fdeef1', stroke: INK, strokeWidth: 5 * s }),
    shape(heart(x, cy, 26 * s), { fill: '#f2789f' }),
    shape(circle(x - 6 * s, cy - 8 * s, 3.6 * s), { fill: 'white' })
  ])));
  // 13: спиральки (головокружение — смешно)
  out.push(wrap(out.length + 1, pair((x) => [
    shape(circle(x, cy, 24 * s), { fill: 'white', stroke: INK, strokeWidth: 6 * s }),
    shape(blob([[x, cy], [x + 8 * s, cy - 6 * s], [x + 12 * s, cy + 4 * s], [x + 2 * s, cy + 12 * s], [x - 12 * s, cy + 6 * s], [x - 12 * s, cy - 10 * s], [x + 4 * s, cy - 16 * s]], 0.9, false), { stroke: IRIS[1], strokeWidth: 4.5 * s })
  ])));
  // 14: кошачьи вертикальные зрачки
  out.push(wrap(out.length + 1, pair((x) => [
    shape(ellipse(x, cy, 21 * s, 27 * s), { fill: '#b7e3a8', stroke: INK, strokeWidth: 5 * s }),
    shape(ellipse(x, cy, 5 * s, 21 * s), { fill: '#1e3a40' }),
    shape(circle(x - 7 * s, cy - 11 * s, 4.4 * s), { fill: 'white' })
  ])));
  // 15: довольные закрытые ∪ с ресничками
  out.push(wrap(out.length + 1, pair((x) => [
    shape(arc(x, cy + 8 * s, 19 * s, Math.PI * 1.12, Math.PI * 1.88), { stroke: INK, strokeWidth: 7 * s }),
    shape(poly([[x + 17 * s, cy - 2 * s], [x + 24 * s, cy - 9 * s]], false), { stroke: INK, strokeWidth: 4 * s }),
    shape(poly([[x - 17 * s, cy - 2 * s], [x - 24 * s, cy - 9 * s]], false), { stroke: INK, strokeWidth: 4 * s })
  ])));
  // 16: спокойные закрытые ⌒
  out.push(wrap(out.length + 1, pair((x) => [
    shape(arc(x, cy + 4 * s, 18 * s, Math.PI * 1.15, Math.PI * 1.85), { stroke: INK, strokeWidth: 6.5 * s })
  ])));
  // 17: подмигивание (левый открыт, правый дугой)
  out.push(wrap(out.length + 1, [
    ...rich(L, IRIS[3], { lid: true }),
    shape(arc(R, cy + 4 * s, 20 * s, Math.PI * 1.15, Math.PI * 1.85), { stroke: INK, strokeWidth: 7 * s }),
    shape(poly([[R + 18 * s, cy - 4 * s], [R + 26 * s, cy - 12 * s]], false), { stroke: INK, strokeWidth: 4 * s })
  ]));
  // 18: сонные с тяжёлыми веками
  out.push(wrap(out.length + 1, pair((x) => [
    shape(ellipse(x, cy + 7 * s, 19 * s, 15 * s), { fill: IRIS[5], stroke: INK, strokeWidth: 5 * s }),
    shape(circle(x - 5 * s, cy + 3 * s, 5 * s), { fill: 'white' }),
    shape(arc(x, cy - 4 * s, 22 * s, Math.PI * 1.05, Math.PI * 1.95), { stroke: INK, strokeWidth: 6 * s })
  ])));
  // 19: «>_<» зажмуренные (смешные)
  out.push(wrap(out.length + 1, pair((x) => [
    shape(poly([[x - 16 * s, cy - 8 * s], [x, cy + 6 * s], [x + 16 * s, cy - 8 * s]], false), { stroke: INK, strokeWidth: 7 * s })
  ])));
  // 20: два блика + искра-крестик
  out.push(wrap(out.length + 1, pair((x) => [
    ...rich(x, IRIS[4], { lid: true }),
    shape(poly([[x + 14 * s, cy - 24 * s], [x + 14 * s, cy - 34 * s]], false), { stroke: '#ffe08a', strokeWidth: 3.4 * s }),
    shape(poly([[x + 9 * s, cy - 29 * s], [x + 19 * s, cy - 29 * s]], false), { stroke: '#ffe08a', strokeWidth: 3.4 * s })
  ])));
  return out.slice(0, GEN_COUNT);
}

/* ==========================================================================
   БРОВИ
   ========================================================================== */
export function genBrows(g) {
  const { cx, cy, gap, s = 1 } = g;
  const L = cx - gap / 2;
  const R = cx + gap / 2;
  const out = [];
  const bar = (x, y, w, h, tilt, fill = INK) =>
    shape(rotatePath(roundedPoly([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], h / 2), tilt, x, y), { fill });
  const pair = (fn) => [...fn(L, -1), ...fn(R, 1)];
  const W = 22 * s;

  const recipes = [
    // 1 тонкие дуги
    () => pair((x) => [shape(arc(x, cy + 4 * s, W, Math.PI * 1.15, Math.PI * 1.85), { stroke: INK, strokeWidth: 4 * s })]),
    // 2 толстые прямые
    () => pair((x) => [bar(x, cy, W * 2, 9 * s, 0)]),
    // 3 наклонённые внутрь (решительные)
    () => pair((x, d) => [bar(x, cy, W * 2, 7 * s, d * 12)]),
    // 4 поднятые внешним краем (надменные)
    () => pair((x, d) => [bar(x, cy, W * 2, 6 * s, -d * 14)]),
    // 5 печальные «домиком»
    () => pair((x, d) => [bar(x, cy, W * 2, 6.5 * s, d * 16)]),
    // 6 короткие штрихи
    () => pair((x) => [bar(x, cy, W * 1.1, 7 * s, 0)]),
    // 7 длинные sweeps
    () => pair((x, d) => [bar(x + d * 3 * s, cy, W * 2.6, 5.5 * s, -d * 6)]),
    // 8 точечные (милые)
    () => pair((x) => [shape(circle(x, cy, 5 * s), { fill: INK })]),
    // 9 двойные (две полоски)
    () => pair((x) => [bar(x, cy - 4 * s, W * 1.6, 4 * s, 0), bar(x, cy + 4 * s, W * 1.6, 4 * s, 0)]),
    // 10 одна поднята (скептик)
    () => [bar(L, cy + 2 * s, W * 2, 6 * s, -8), bar(R, cy - 6 * s, W * 2, 6 * s, 10)],
    // 11 монобровь (смешно)
    () => [bar(cx, cy - 2 * s, gap * 0.95, 7 * s, 0)],
    // 12 дугой высокие
    () => pair((x) => [shape(arc(x, cy + 10 * s, W * 1.1, Math.PI * 1.2, Math.PI * 1.8), { stroke: INK, strokeWidth: 6 * s })]),
    // 13 зигзаг (злые)
    () => pair((x, d) => [shape(poly([[x - W, cy], [x - W * 0.3, cy - 5 * s], [x + W * 0.4, cy + 2 * s], [x + W, cy - 4 * s]], false), { stroke: INK, strokeWidth: 5.5 * s })]),
    // 14 волнистые
    () => pair((x) => [shape(blob([[x - W, cy], [x - W * 0.3, cy - 6 * s], [x + W * 0.4, cy + 3 * s], [x + W, cy - 2 * s]], 1, false), { stroke: INK, strokeWidth: 5 * s })]),
    // 15 едва заметные (тонкие светлые)
    () => pair((x) => [shape(arc(x, cy + 2 * s, W, Math.PI * 1.18, Math.PI * 1.82), { stroke: 'line', strokeWidth: 3 * s })]),
    // 16 «галочки»
    () => pair((x, d) => [shape(poly([[x - W * 0.9, cy - 6 * s], [x + d * 2 * s, cy + 2 * s], [x + W * 0.9, cy - 5 * s]], false), { stroke: INK, strokeWidth: 5.5 * s })]),
    // 17 толстые наклонные (сердитый герой)
    () => pair((x, d) => [bar(x, cy, W * 2.2, 10 * s, d * 18)]),
    // 18 штрих + точка (выразительные)
    () => pair((x) => [bar(x, cy, W * 1.6, 6 * s, 0), shape(circle(x + W, cy + 8 * s, 2.6 * s), { fill: INK })]),
    // 19 S-образные
    () => pair((x) => [shape(blob([[x - W, cy + 2 * s], [x - W * 0.2, cy - 7 * s], [x + W * 0.5, cy + 4 * s], [x + W, cy - 3 * s]], 1, false), { stroke: INK, strokeWidth: 5 * s })]),
    // 20 пушистые (три штриха)
    () => pair((x, d) => [
      bar(x, cy - 3 * s, W * 1.8, 4 * s, d * 6),
      bar(x - d * 2 * s, cy + 4 * s, W * 1.4, 4 * s, d * 3)
    ])
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, GEN_COUNT);
}

/* ==========================================================================
   РОТ
   ========================================================================== */
export function genMouth(g) {
  const { cx, cy, s = 1 } = g;
  const out = [];
  const TONGUE = '#ff9db0';
  const DARK = '#8c4a52';

  const recipes = [
    // 1 маленькая улыбка
    () => [shape(arc(cx, cy - 4 * s, 14 * s, Math.PI * 0.15, Math.PI * 0.85), { stroke: INK, strokeWidth: 5.5 * s })],
    // 2 широкая улыбка
    () => [shape(arc(cx, cy - 8 * s, 30 * s, Math.PI * 0.1, Math.PI * 0.9), { stroke: INK, strokeWidth: 6.5 * s })],
    // 3 улыбка с ямочками
    () => [
      shape(arc(cx, cy - 6 * s, 22 * s, Math.PI * 0.15, Math.PI * 0.85), { stroke: INK, strokeWidth: 6 * s }),
      shape(arc(cx - 26 * s, cy, 7 * s, Math.PI * 1.4, Math.PI * 1.9), { stroke: INK, strokeWidth: 3.4 * s }),
      shape(arc(cx + 26 * s, cy, 7 * s, Math.PI * 1.1, Math.PI * 1.6), { stroke: INK, strokeWidth: 3.4 * s })
    ],
    // 4 открытый смех с языком
    () => [
      shape(blob([[cx - 24 * s, cy - 2 * s], [cx + 24 * s, cy - 2 * s], [cx + 16 * s, cy + 26 * s], [cx, cy + 32 * s], [cx - 16 * s, cy + 26 * s]], 0.95), { fill: DARK, stroke: INK, strokeWidth: 5 * s }),
      shape(blob([[cx - 11 * s, cy + 14 * s], [cx + 11 * s, cy + 14 * s], [cx + 6 * s, cy + 28 * s], [cx - 6 * s, cy + 28 * s]], 1), { fill: TONGUE })
    ],
    // 5 два клычка
    () => [
      shape(arc(cx, cy - 8 * s, 26 * s, Math.PI * 0.12, Math.PI * 0.88), { stroke: INK, strokeWidth: 6 * s }),
      shape(poly([[cx - 20 * s, cy + 4 * s], [cx - 13 * s, cy + 6 * s], [cx - 17 * s, cy + 16 * s]]), { fill: 'white', stroke: INK, strokeWidth: 3.4 * s }),
      shape(poly([[cx + 20 * s, cy + 4 * s], [cx + 13 * s, cy + 6 * s], [cx + 17 * s, cy + 16 * s]]), { fill: 'white', stroke: INK, strokeWidth: 3.4 * s })
    ],
    // 6 кошачий ω крупный
    () => [
      shape(arc(cx - 13 * s, cy, 14 * s, Math.PI * 0.05, Math.PI * 0.9), { stroke: INK, strokeWidth: 6 * s }),
      shape(arc(cx + 13 * s, cy, 14 * s, Math.PI * 0.1, Math.PI * 0.95), { stroke: INK, strokeWidth: 6 * s })
    ],
    // 7 :3 двойной
    () => [
      shape(arc(cx - 8 * s, cy - 4 * s, 9 * s, Math.PI * 0.05, Math.PI * 0.95), { stroke: INK, strokeWidth: 5 * s }),
      shape(arc(cx + 8 * s, cy - 4 * s, 9 * s, Math.PI * 0.05, Math.PI * 0.95), { stroke: INK, strokeWidth: 5 * s })
    ],
    // 8 ухмылка набок
    () => [shape(arc(cx + 6 * s, cy - 6 * s, 20 * s, Math.PI * 0.25, Math.PI * 0.95), { stroke: INK, strokeWidth: 6 * s })],
    // 9 удивлённое «о»
    () => [shape(ellipse(cx, cy + 6 * s, 11 * s, 15 * s), { fill: DARK, stroke: INK, strokeWidth: 5 * s })],
    // 10 маленькое «о»
    () => [shape(circle(cx, cy + 4 * s, 7 * s), { fill: DARK, stroke: INK, strokeWidth: 4.5 * s })],
    // 11 высунутый язык
    () => [
      shape(arc(cx, cy - 6 * s, 20 * s, Math.PI * 0.15, Math.PI * 0.85), { stroke: INK, strokeWidth: 6 * s }),
      shape(blob([[cx - 10 * s, cy + 8 * s], [cx + 10 * s, cy + 8 * s], [cx + 8 * s, cy + 30 * s], [cx, cy + 36 * s], [cx - 8 * s, cy + 30 * s]], 1), { fill: TONGUE, stroke: INK, strokeWidth: 5 * s })
    ],
    // 12 язык набок (дразнится)
    () => [
      shape(arc(cx, cy - 6 * s, 20 * s, Math.PI * 0.15, Math.PI * 0.85), { stroke: INK, strokeWidth: 6 * s }),
      shape(blob([[cx + 2 * s, cy + 10 * s], [cx + 20 * s, cy + 14 * s], [cx + 22 * s, cy + 30 * s], [cx + 8 * s, cy + 30 * s]], 1), { fill: TONGUE, stroke: INK, strokeWidth: 5 * s })
    ],
    // 13 линия зубов (улыбка с зубами)
    () => [
      shape(blob([[cx - 22 * s, cy], [cx + 22 * s, cy], [cx + 16 * s, cy + 16 * s], [cx - 16 * s, cy + 16 * s]], 0.9), { fill: 'white', stroke: INK, strokeWidth: 5 * s }),
      shape(poly([[cx, cy + 1 * s], [cx, cy + 15 * s]], false), { stroke: 'line', strokeWidth: 3 * s })
    ],
    // 14 надутые губки
    () => [
      shape(arc(cx, cy + 10 * s, 13 * s, Math.PI * 1.15, Math.PI * 1.85), { stroke: INK, strokeWidth: 6 * s }),
      shape(ellipse(cx, cy + 2 * s, 8 * s, 5 * s), { fill: TONGUE, opacity: 0.6 })
    ],
    // 15 волнистый рот
    () => [shape(blob([[cx - 20 * s, cy + 4 * s], [cx - 8 * s, cy + 10 * s], [cx + 4 * s, cy], [cx + 18 * s, cy + 8 * s]], 1, false), { stroke: INK, strokeWidth: 5.5 * s })],
    // 16 широкая дуга + язычок на конце
    () => [
      shape(arc(cx, cy - 10 * s, 28 * s, Math.PI * 0.18, Math.PI * 0.82), { stroke: INK, strokeWidth: 6 * s }),
      shape(circle(cx, cy + 16 * s, 7 * s), { fill: TONGUE, stroke: INK, strokeWidth: 4 * s })
    ],
    // 17 сердечко вместо рта
    () => [shape(heart(cx, cy + 6 * s, 18 * s), { fill: '#f2789f', stroke: INK, strokeWidth: 4 * s })],
    // 18 клык + улыбка
    () => [
      shape(arc(cx, cy - 6 * s, 22 * s, Math.PI * 0.15, Math.PI * 0.85), { stroke: INK, strokeWidth: 6 * s }),
      shape(poly([[cx + 14 * s, cy + 8 * s], [cx + 21 * s, cy + 10 * s], [cx + 16 * s, cy + 20 * s]]), { fill: 'white', stroke: INK, strokeWidth: 3.4 * s })
    ],
    // 19 открытый рот-трапеция (кричит от радости)
    () => [
      shape(roundedPoly([[cx - 16 * s, cy - 2 * s], [cx + 16 * s, cy - 2 * s], [cx + 22 * s, cy + 24 * s], [cx - 22 * s, cy + 24 * s]], 8 * s), { fill: DARK, stroke: INK, strokeWidth: 5 * s }),
      shape(blob([[cx - 8 * s, cy + 16 * s], [cx + 8 * s, cy + 16 * s], [cx + 5 * s, cy + 23 * s], [cx - 5 * s, cy + 23 * s]], 1), { fill: TONGUE })
    ],
    // 20 довольная закорючка
    () => [shape(blob([[cx - 14 * s, cy], [cx - 4 * s, cy + 12 * s], [cx + 6 * s, cy + 2 * s], [cx + 16 * s, cy + 10 * s]], 1, false), { stroke: INK, strokeWidth: 5.5 * s })]
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, GEN_COUNT);
}

/* ==========================================================================
   РУМЯНЕЦ
   ========================================================================== */
export function genBlush(g) {
  const { cx, cy, gap, s = 1 } = g;
  const L = cx - gap / 2;
  const R = cx + gap / 2;
  const out = [];
  const pair = (fn) => [...fn(L), ...fn(R)];
  const PINK = 'blush';

  const recipes = [
    // 1 мягкий маленький
    () => pair((x) => [shape(ellipse(x, cy, 16 * s, 9 * s), { fill: PINK, opacity: 0.6 })]),
    // 2 мягкий большой
    () => pair((x) => [shape(ellipse(x, cy, 26 * s, 14 * s), { fill: PINK, opacity: 0.6 })]),
    // 3 двойной слой (глубокий)
    () => pair((x) => [
      shape(ellipse(x, cy, 24 * s, 13 * s), { fill: PINK, opacity: 0.4 }),
      shape(ellipse(x, cy, 14 * s, 8 * s), { fill: PINK, opacity: 0.7 })
    ]),
    // 4 штриховка
    () => pair((x) => [
      shape(ellipse(x, cy, 20 * s, 11 * s), { fill: PINK, opacity: 0.5 }),
      ...[-7, 0, 7].map((dx) => shape(poly([[x + (dx - 3) * s, cy + 6 * s], [x + (dx + 3) * s, cy - 6 * s]], false), { stroke: '#e86f87', strokeWidth: 3 * s }))
    ]),
    // 5 сердечки
    () => pair((x) => [shape(heart(x, cy, 17 * s), { fill: PINK, opacity: 0.85 })]),
    // 6 звёздочки
    () => pair((x) => [shape(star(x, cy, 13 * s, 5.5 * s, 5), { fill: '#ffd9e0', opacity: 0.95 })]),
    // 7 веснушки (3+3 точки)
    () => pair((x) => [
      ...[[-8, -3], [0, 2], [8, -3], [-4, 5], [5, 6]].map(([dx, dy]) =>
        shape(circle(x + dx * s, cy + dy * s, 2.6 * s), { fill: '#d98e73', opacity: 0.8 }))
    ]),
    // 8 вертикальные линии (аниме-смущение)
    () => pair((x) => [
      shape(ellipse(x, cy, 18 * s, 10 * s), { fill: PINK, opacity: 0.45 }),
      ...[-6, 0, 6].map((dx) => shape(poly([[x + dx * s, cy - 7 * s], [x + dx * s, cy + 7 * s]], false), { stroke: '#e86f87', strokeWidth: 2.6 * s }))
    ]),
    // 9 широкая полоса
    () => pair((x) => [shape(ellipse(x, cy + 2 * s, 30 * s, 8 * s), { fill: PINK, opacity: 0.5 })]),
    // 10 три капли
    () => pair((x) => [
      shape(circle(x - 9 * s, cy, 6 * s), { fill: PINK, opacity: 0.7 }),
      shape(circle(x + 4 * s, cy + 5 * s, 5 * s), { fill: PINK, opacity: 0.6 }),
      shape(circle(x + 12 * s, cy - 4 * s, 4 * s), { fill: PINK, opacity: 0.5 })
    ]),
    // 11 ромбики
    () => pair((x) => [shape(poly([[x, cy - 9 * s], [x + 8 * s, cy], [x, cy + 9 * s], [x - 8 * s, cy]]), { fill: PINK, opacity: 0.75 })]),
    // 12 искры-крестики
    () => pair((x) => [
      shape(poly([[x - 6 * s, cy - 6 * s], [x + 6 * s, cy + 6 * s]], false), { stroke: '#f2789f', strokeWidth: 3.4 * s }),
      shape(poly([[x + 6 * s, cy - 6 * s], [x - 6 * s, cy + 6 * s]], false), { stroke: '#f2789f', strokeWidth: 3.4 * s })
    ]),
    // 13 один румянец (асимметрия — игриво)
    () => [shape(ellipse(R, cy, 22 * s, 12 * s), { fill: PINK, opacity: 0.65 })],
    // 14 под глазами (высокий)
    () => pair((x) => [shape(ellipse(x, cy - 12 * s, 18 * s, 8 * s), { fill: PINK, opacity: 0.55 })]),
    // 15 низкий (у скул)
    () => pair((x) => [shape(ellipse(x, cy + 12 * s, 18 * s, 9 * s), { fill: PINK, opacity: 0.55 })]),
    // 16 облачка
    () => pair((x) => [shape(blob([[x - 16 * s, cy + 4 * s], [x - 12 * s, cy - 6 * s], [x, cy - 9 * s], [x + 12 * s, cy - 5 * s], [x + 16 * s, cy + 5 * s]], 1), { fill: PINK, opacity: 0.6 })]),
    // 17 сердечко + точки
    () => pair((x) => [
      shape(heart(x, cy, 13 * s), { fill: PINK, opacity: 0.85 }),
      shape(circle(x + 12 * s, cy - 8 * s, 2.8 * s), { fill: '#f2789f' }),
      shape(circle(x - 12 * s, cy - 9 * s, 2.2 * s), { fill: '#f2789f' })
    ]),
    // 18 едва заметный
    () => pair((x) => [shape(ellipse(x, cy, 18 * s, 10 * s), { fill: PINK, opacity: 0.28 })]),
    // 19 яркий маленький (интенсивный)
    () => pair((x) => [shape(ellipse(x, cy, 11 * s, 7 * s), { fill: '#f2789f', opacity: 0.8 })]),
    // 20 звёздная пыль
    () => pair((x) => [
      shape(ellipse(x, cy, 17 * s, 9 * s), { fill: PINK, opacity: 0.4 }),
      shape(star(x + 8 * s, cy - 6 * s, 5 * s, 2 * s, 4), { fill: '#ffe08a' }),
      shape(circle(x - 8 * s, cy + 2 * s, 2.4 * s), { fill: '#ffe08a' })
    ])
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, GEN_COUNT);
}

/* ==========================================================================
   УСЫ (кошка)
   ========================================================================== */
export function genWhiskers(g) {
  const { cx, cy, s = 1 } = g;
  const out = [];
  const whisk = (x0, y0, x1, y1, w = 5, curv = 0) => {
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2 + curv;
    return shape(curv
      ? blob([[x0, y0], [mx, my], [x1, y1]], 1, false)
      : { v: [[x0, y0], [x1, y1]], i: [[0, 0], [0, 0]], o: [[0, 0], [0, 0]], c: false },
      { stroke: INK, strokeWidth: w * s });
  };
  const side = (d, rows, len, opts = {}) => rows.map(([dy, tilt]) =>
    whisk(cx + d * 66 * s, cy + dy * s, cx + d * (66 + len) * s, cy + (dy + tilt) * s, opts.w ?? 5, opts.curv ?? 0));

  const recipes = [
    () => [...side(-1, [[-16, -10], [0, 0], [16, 10]], 70), ...side(1, [[-16, -10], [0, 0], [16, 10]], 70)],
    () => [...side(-1, [[-12, -8], [0, 0], [12, 8]], 44), ...side(1, [[-12, -8], [0, 0], [12, 8]], 44)],
    () => [...side(-1, [[-20, -14], [-7, -5], [7, 5], [20, 14]], 64), ...side(1, [[-20, -14], [-7, -5], [7, 5], [20, 14]], 64)],
    () => [...side(-1, [[-10, -6], [4, 6]], 56, { w: 6.5 }), ...side(1, [[-10, -6], [4, 6]], 56, { w: 6.5 })],
    () => [...side(-1, [[-16, -10], [0, 0], [16, 10]], 70, { w: 3 }), ...side(1, [[-16, -10], [0, 0], [16, 10]], 70, { w: 3 })],
    () => [...side(-1, [[-16, -10], [0, 0], [16, 10]], 66, { curv: -12 * s }), ...side(1, [[-16, -10], [0, 0], [16, 10]], 66, { curv: -12 * s })],
    () => [...side(-1, [[-16, -10], [0, 0], [16, 10]], 66, { curv: 14 * s }), ...side(1, [[-16, -10], [0, 0], [16, 10]], 66, { curv: 14 * s })],
    () => [...side(-1, [[-24, -18], [-8, -4], [8, 8], [22, 20]], 58), ...side(1, [[-24, -18], [-8, -4], [8, 8], [22, 20]], 58)],
    () => [...side(-1, [[0, 0]], 80, { w: 6 }), ...side(1, [[0, 0]], 80, { w: 6 })],
    () => [...side(-1, [[-16, -22], [0, 0], [16, 22]], 58), ...side(1, [[-16, -22], [0, 0], [16, 22]], 58)],
    () => [...side(-1, [[-14, -6], [2, 6], [18, 18]], 52, { curv: 8 * s }), ...side(1, [[-14, -6], [2, 6], [18, 18]], 52, { curv: 8 * s })],
    // точечные усы (веснушчатые)
    () => [...[-1, 1].flatMap((d) => [[-10, -6], [0, 0], [10, 6], [-4, 8], [6, -9]].map(([dx, dy]) =>
      shape(circle(cx + d * (68 + dx * 0.4) * s, cy + (dy + dx * 0.3) * s, 2.8 * s), { fill: INK })))],
    () => [...side(-1, [[-18, -14], [-4, -2], [10, 10]], 60, { w: 4 }), ...side(1, [[-18, -14], [-4, -2], [10, 10]], 60, { w: 4 })],
    () => [...side(-1, [[-8, -16], [2, 0], [12, 16]], 74, { w: 4.5 }), ...side(1, [[-8, -16], [2, 0], [12, 16]], 74, { w: 4.5 })],
    () => [...side(-1, [[-16, -10], [0, 0], [16, 10]], 40, { w: 6 }), ...side(1, [[-16, -10], [0, 0], [16, 10]], 40, { w: 6 })],
    () => [...side(-1, [[-22, -4], [0, -2], [22, 0]], 62), ...side(1, [[-22, -4], [0, -2], [22, 0]], 62)],
    () => [...side(-1, [[-6, -18], [0, 2], [8, 20]], 66, { curv: -6 * s }), ...side(1, [[-6, -18], [0, 2], [8, 20]], 66, { curv: -6 * s })],
    () => [...side(-1, [[-12, -8], [4, 4]], 76, { w: 3.4 }), ...side(1, [[-12, -8], [4, 4]], 76, { w: 3.4 })],
    // спиральные кончики
    () => [...[-1, 1].flatMap((d) => [
      whisk(cx + d * 66 * s, cy - 12 * s, cx + d * 126 * s, cy - 24 * s, 4.4),
      whisk(cx + d * 66 * s, cy + 4 * s, cx + d * 130 * s, cy + 4 * s, 4.4),
      whisk(cx + d * 66 * s, cy + 18 * s, cx + d * 122 * s, cy + 32 * s, 4.4),
      shape(arc(cx + d * 130 * s, cy - 30 * s, 8 * s, 0, Math.PI * 1.4), { stroke: INK, strokeWidth: 4 * s })
    ])],
    () => [...side(-1, [[-14, -12], [0, 0], [14, 12]], 50, { w: 7 }), ...side(1, [[-14, -12], [0, 0], [14, 12]], 50, { w: 7 })]
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, GEN_COUNT);
}

/* ==========================================================================
   ЯЗЫК (собака)
   ========================================================================== */
export function genTongue(g) {
  const { cx, cy, s = 1 } = g;
  const out = [];
  const PINK = '#ff9db0';
  const DEEP = '#e86f87';

  const tongue = (len, wid, tilt = 0, fill = PINK) => {
    const pts = [
      [cx - wid * s, cy], [cx + wid * s, cy],
      [cx + wid * 0.85 * s, cy + len * 0.7 * s],
      [cx, cy + len * s],
      [cx - wid * 0.85 * s, cy + len * 0.7 * s]
    ].map(([x, y]) => [cx + (x - cx) * Math.cos(tilt) - (y - cy) * Math.sin(tilt), cy + (x - cx) * Math.sin(tilt) + (y - cy) * Math.cos(tilt)]);
    return shape(blob(pts, 1), { fill, stroke: INK, strokeWidth: 5 * s });
  };

  const recipes = [
    () => [tongue(44, 13), shape(poly([[cx, cy + 8 * s], [cx, cy + 36 * s]], false), { stroke: DEEP, strokeWidth: 3 * s })],
    () => [tongue(26, 11)],
    () => [tongue(54, 15), shape(poly([[cx, cy + 10 * s], [cx, cy + 46 * s]], false), { stroke: DEEP, strokeWidth: 3.4 * s })],
    () => [tongue(38, 17)],
    () => [tongue(40, 12, 0.22)], // набок
    () => [tongue(40, 12, -0.22)],
    () => [tongue(34, 13), shape(heart(cx, cy + 40 * s, 15 * s), { fill: PINK, stroke: INK, strokeWidth: 4 * s })],
    () => [tongue(30, 9), shape(circle(cx, cy + 14 * s, 4 * s), { fill: DEEP, opacity: 0.5 })],
    () => [tongue(48, 14), shape(poly([[cx, cy + 8 * s], [cx, cy + 40 * s]], false), { stroke: DEEP, strokeWidth: 3 * s }), shape(circle(cx - 6 * s, cy + 18 * s, 2.6 * s), { fill: 'white', opacity: 0.7 })],
    () => [tongue(20, 14)], // короткий широкий
    () => [tongue(60, 12)], // очень длинный
    () => [tongue(36, 13, 0.4), shape(poly([[cx + 10 * s, cy + 12 * s], [cx + 16 * s, cy + 30 * s]], false), { stroke: DEEP, strokeWidth: 3 * s })],
    () => [tongue(42, 13), shape(ellipse(cx, cy + 4 * s, 6 * s, 3 * s), { fill: 'white', opacity: 0.5 })],
    () => [tongue(32, 11), shape(star(cx, cy + 38 * s, 6 * s, 2.6 * s, 5), { fill: DEEP, opacity: 0.6 })],
    () => [tongue(46, 16), shape(poly([[cx - 4 * s, cy + 10 * s], [cx - 4 * s, cy + 38 * s]], false), { stroke: DEEP, strokeWidth: 2.6 * s }), shape(poly([[cx + 5 * s, cy + 10 * s], [cx + 5 * s, cy + 38 * s]], false), { stroke: DEEP, strokeWidth: 2.6 * s })],
    () => [tongue(38, 12), shape(blob([[cx - 6 * s, cy + 30 * s], [cx + 6 * s, cy + 30 * s], [cx, cy + 42 * s]], 1), { fill: DEEP, opacity: 0.55 })],
    () => [tongue(28, 10, 0.1), tongue(20, 7, -0.3)], // двойной (смешно)
    () => [tongue(50, 13), shape(poly([[cx, cy + 12 * s], [cx + 3 * s, cy + 26 * s], [cx - 3 * s, cy + 38 * s]], false), { stroke: DEEP, strokeWidth: 3 * s })], // извилистая линия
    () => [tongue(34, 12), shape(circle(cx + 8 * s, cy + 22 * s, 3 * s), { fill: 'white', opacity: 0.8 }), shape(circle(cx - 7 * s, cy + 30 * s, 2 * s), { fill: 'white', opacity: 0.6 })], // блики-слюнки
    () => [tongue(40, 13), shape(arc(cx, cy + 44 * s, 7 * s, 0, Math.PI), { stroke: DEEP, strokeWidth: 3 * s })]
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, GEN_COUNT);
}

/* ==========================================================================
   МОРОЧКА / НОС (лиса, собака)
   ========================================================================== */
export function genSnout(g) {
  const { cx, cy, s = 1 } = g;
  const out = [];
  const nose = (kind) => {
    switch (kind) {
      case 'tri': return shape(blob([[cx - 12 * s, cy - 16 * s], [cx + 12 * s, cy - 16 * s], [cx + 6 * s, cy - 2 * s], [cx, cy + 4 * s], [cx - 6 * s, cy - 2 * s]], 1), { fill: INK });
      case 'round': return shape(circle(cx, cy - 8 * s, 10 * s), { fill: INK });
      case 'heart': return shape(heart(cx, cy - 8 * s, 16 * s), { fill: '#5d4037' });
      case 'wide': return shape(ellipse(cx, cy - 10 * s, 15 * s, 9 * s), { fill: INK });
      default: return shape(blob([[cx - 10 * s, cy - 16 * s], [cx + 10 * s, cy - 16 * s], [cx, cy]], 1), { fill: INK });
    }
  };
  const muzzle = (kind) => {
    switch (kind) {
      case 'round': return shape(egg(cx, cy, 48 * s, 27 * s, 31 * s), { fill: 'light', stroke: INK, strokeWidth: 5 * s });
      case 'pointy': return shape(blob([[cx - 48 * s, cy - 10 * s], [cx, cy - 18 * s], [cx + 48 * s, cy - 10 * s], [cx, cy + 42 * s]], 1), { fill: 'light', stroke: INK, strokeWidth: 5 * s });
      case 'small': return shape(ellipse(cx, cy, 32 * s, 22 * s), { fill: 'light', stroke: INK, strokeWidth: 5 * s });
      case 'wide': return shape(egg(cx, cy, 58 * s, 24 * s, 28 * s), { fill: 'light', stroke: INK, strokeWidth: 5 * s });
      case 'double': return [
        shape(circle(cx - 20 * s, cy, 24 * s), { fill: 'light', stroke: INK, strokeWidth: 5 * s }),
        shape(circle(cx + 20 * s, cy, 24 * s), { fill: 'light', stroke: INK, strokeWidth: 5 * s })
      ];
      default: return shape(egg(cx, cy, 44 * s, 30 * s, 34 * s), { fill: 'light', stroke: INK, strokeWidth: 5 * s });
    }
  };

  const combos = [
    ['round', 'tri'], ['round', 'round'], ['round', 'heart'], ['round', 'wide'],
    ['pointy', 'tri'], ['pointy', 'round'], ['pointy', 'heart'],
    ['small', 'tri'], ['small', 'round'], ['small', 'heart'],
    ['wide', 'wide'], ['wide', 'tri'], ['wide', 'round'],
    ['double', 'round'], ['double', 'tri'],
    ['oval', 'tri'], ['oval', 'round'], ['oval', 'heart'],
    ['round', 'default'], ['pointy', 'default']
  ];
  for (const [m, n] of combos) {
    const base = muzzle(m);
    const shapes = Array.isArray(base) ? [...base] : [base];
    shapes.push(nose(n));
    shapes.push(shape(circle(cx - 4 * s, cy - 12 * s, 2.6 * s), { fill: 'white', opacity: 0.75 })); // блик на носу
    out.push(wrap(out.length + 1, shapes));
  }
  return out.slice(0, GEN_COUNT);
}

/* ==========================================================================
   ПЯТНА (собака)
   ========================================================================== */
export function genSpots(g) {
  const { cx, cy, s = 1 } = g;
  const out = [];
  const C = 'accent';

  const patchAround = (x, y, r) => shape(blob([
    [x - r, y - r * 0.5], [x - r * 0.3, y - r], [x + r * 0.6, y - r * 0.9],
    [x + r, y - r * 0.1], [x + r * 0.7, y + r * 0.7], [x - r * 0.2, y + r * 0.8], [x - r * 0.9, y + r * 0.3]
  ], 1), { fill: C, opacity: 0.9 });
  const dots = (n, r0, spread, size) => Array.from({ length: n }, (_, k) => {
    const a = (k / n) * Math.PI * 2 + 0.6;
    return shape(circle(cx + Math.cos(a) * spread * s, cy + Math.sin(a) * spread * 0.7 * s, size * s), { fill: C, opacity: 0.85 });
  });

  const recipes = [
    () => [patchAround(cx + 46 * s, cy - 8 * s, 40 * s)], // правый глаз
    () => [patchAround(cx - 46 * s, cy - 8 * s, 40 * s)], // левый глаз
    () => [patchAround(cx - 46 * s, cy - 8 * s, 34 * s), patchAround(cx + 46 * s, cy - 8 * s, 34 * s)], // оба
    () => [patchAround(cx + 70 * s, cy - 40 * s, 34 * s)], // «на ухо»
    () => [patchAround(cx, cy - 52 * s, 42 * s)], // шапочка
    () => dots(3, 0, 52, 9),
    () => dots(5, 0, 62, 6),
    () => dots(7, 0, 70, 4.5),
    () => [patchAround(cx - 30 * s, cy - 46 * s, 26 * s), ...dots(3, 0, 58, 5)],
    () => [shape(blob([[cx + 20 * s, cy - 60 * s], [cx + 70 * s, cy - 46 * s], [cx + 84 * s, cy], [cx + 60 * s, cy + 30 * s], [cx + 20 * s, cy + 6 * s]], 1), { fill: C, opacity: 0.9 })], // большая сторона
    () => [shape(heart(cx + 50 * s, cy - 30 * s, 26 * s), { fill: C, opacity: 0.9 })],
    () => [shape(star(cx - 52 * s, cy - 34 * s, 18 * s, 8 * s, 5), { fill: C, opacity: 0.9 })],
    () => [shape(ellipse(cx, cy - 58 * s, 20 * s, 12 * s), { fill: C, opacity: 0.9 }), shape(ellipse(cx, cy - 34 * s, 10 * s, 16 * s), { fill: C, opacity: 0.9 })], // «пламя» на лбу
    () => [shape(circle(cx + 56 * s, cy - 20 * s, 16 * s), { fill: C, opacity: 0 }), shape(circle(cx + 56 * s, cy - 20 * s, 16 * s), { fill: C, opacity: 0.9 }), shape(circle(cx + 56 * s, cy - 20 * s, 7 * s), { fill: 'light', opacity: 0.9 })], // кольцо
    () => [patchAround(cx - 58 * s, cy + 10 * s, 26 * s), patchAround(cx + 40 * s, cy - 44 * s, 20 * s)],
    () => [shape(blob([[cx - 24 * s, cy - 62 * s], [cx + 24 * s, cy - 62 * s], [cx + 14 * s, cy - 20 * s], [cx, cy - 6 * s], [cx - 14 * s, cy - 20 * s]], 1), { fill: C, opacity: 0.85 })], // «маска» сверху
    () => [shape(blob([[cx - 70 * s, cy - 20 * s], [cx - 30 * s, cy - 34 * s], [cx + 30 * s, cy - 34 * s], [cx + 70 * s, cy - 20 * s], [cx, cy - 8 * s]], 1), { fill: C, opacity: 0.85 })], // «очки»
    () => [...dots(4, 0, 44, 4), patchAround(cx + 52 * s, cy - 36 * s, 18 * s)],
    () => [shape(blob([[cx + 30 * s, cy - 66 * s], [cx + 56 * s, cy - 52 * s], [cx + 48 * s, cy - 24 * s], [cx + 22 * s, cy - 38 * s]], 1), { fill: C, opacity: 0.9 }), shape(circle(cx - 44 * s, cy - 44 * s, 7 * s), { fill: C, opacity: 0.85 })],
    () => [shape(ellipse(cx + 48 * s, cy + 16 * s, 24 * s, 14 * s), { fill: C, opacity: 0.85 }), shape(ellipse(cx - 48 * s, cy + 16 * s, 24 * s, 14 * s), { fill: C, opacity: 0.85 })] // щёчки
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, GEN_COUNT);
}
