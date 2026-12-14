/**
 * partMakers.js — генераторы типовых частей персонажей.
 * Каждая функция возвращает массив стилизованных фигур (shape)
 * с ролями цветов палитры: main, light, accent, skin, ink, white, blush.
 */

import {
  ellipse, circle, egg, blob, poly, roundedPoly, arc, star, heart,
  mirrorPath, translatePath, scalePath, rotatePath, shape
} from './shapeLib.js';

const INK = 'ink';
const SW = 7; // базовая толщина обводки

/* ================= ГЛАЗА ================= */

/**
 * @param {string} style big | sleepy | surprised | wink | closedHappy | star
 * @param {{cx:number, cy:number, gap:number, s?:number}} o
 */
export function makeEyes(style, { cx, cy, gap, s = 1 }) {
  const L = cx - gap / 2;
  const R = cx + gap / 2;
  const shapes = [];

  const openEye = (x, opts = {}) => {
    const rx = (opts.rx ?? 21) * s;
    const ry = (opts.ry ?? 28) * s;
    shapes.push(shape(ellipse(x, cy, rx, ry), { fill: opts.fill ?? '#35565e', stroke: INK, strokeWidth: 5 * s }));
    // блики — «живой» аниме-взгляд
    shapes.push(shape(circle(x - rx * 0.32, cy - ry * 0.38, 7.5 * s), { fill: 'white' }));
    shapes.push(shape(circle(x + rx * 0.3, cy + ry * 0.35, 3.6 * s), { fill: 'white', opacity: 0.9 }));
  };

  switch (style) {
    case 'big':
      openEye(L);
      openEye(R);
      break;

    case 'sleepy': {
      // полузакрытые: эллипс ниже + веко-линия
      for (const x of [L, R]) {
        shapes.push(shape(ellipse(x, cy + 6 * s, 20 * s, 17 * s), { fill: '#35565e', stroke: INK, strokeWidth: 5 * s }));
        shapes.push(shape(circle(x - 6 * s, cy + 1 * s, 5.5 * s), { fill: 'white' }));
        shapes.push(shape(arc(x, cy - 6 * s, 22 * s, Math.PI * 1.1, Math.PI * 1.9), { stroke: INK, strokeWidth: 6 * s }));
      }
      break;
    }

    case 'surprised':
      for (const x of [L, R]) {
        shapes.push(shape(circle(x, cy, 24 * s), { fill: 'white', stroke: INK, strokeWidth: 6 * s }));
        shapes.push(shape(circle(x, cy, 9 * s), { fill: '#35565e' }));
        shapes.push(shape(circle(x - 3.5 * s, cy - 3.5 * s, 3.4 * s), { fill: 'white' }));
      }
      break;

    case 'wink':
      openEye(L);
      // правый глаз — довольная дуга ⌒
      shapes.push(shape(arc(R, cy + 4 * s, 20 * s, Math.PI * 1.15, Math.PI * 1.85), { stroke: INK, strokeWidth: 7 * s }));
      break;

    case 'closedHappy':
      for (const x of [L, R]) {
        shapes.push(shape(arc(x, cy + 8 * s, 19 * s, Math.PI * 1.12, Math.PI * 1.88), { stroke: INK, strokeWidth: 7 * s }));
        // реснички
        shapes.push(shape(arc(x, cy + 8 * s, 23 * s, Math.PI * 1.3, Math.PI * 1.35), { stroke: INK, strokeWidth: 4 * s }));
      }
      break;

    case 'star':
      for (const x of [L, R]) {
        shapes.push(shape(ellipse(x, cy, 22 * s, 27 * s), { fill: '#35565e', stroke: INK, strokeWidth: 5 * s }));
        shapes.push(shape(star(x, cy - 2 * s, 13 * s, 5.5 * s, 5), { fill: '#ffe08a' }));
        shapes.push(shape(circle(x - 8 * s, cy - 12 * s, 4 * s), { fill: 'white' }));
      }
      break;
  }
  return shapes;
}

/* ================= БРОВИ ================= */

/** @param {string} style arched | thick | angry | flat | worried */
export function makeBrows(style, { cx, cy, gap, s = 1 }) {
  const L = cx - gap / 2;
  const R = cx + gap / 2;
  const shapes = [];
  const w = 22 * s;

  const browLine = (x, tilt, curve) =>
    shapes.push(shape(arc(x, cy + curve, w, Math.PI * (1.15 + tilt), Math.PI * (1.85 + tilt)), { stroke: INK, strokeWidth: 6 * s }));

  switch (style) {
    case 'arched':
      browLine(L, 0, -6 * s);
      browLine(R, 0, -6 * s);
      break;
    case 'thick':
      for (const x of [L, R]) {
        shapes.push(shape(roundedPoly([[x - w, cy], [x + w, cy], [x + w * 0.8, cy + 9 * s], [x - w * 0.8, cy + 9 * s]], 4), { fill: INK }));
      }
      break;
    case 'angry':
      // концы ближе к центру и ниже — «сердитые»
      shapes.push(shape(roundedPoly([[L - w, cy - 8 * s], [L + w, cy + 2 * s], [L + w, cy + 9 * s], [L - w, cy - 1 * s]], 3), { fill: INK }));
      shapes.push(shape(roundedPoly([[R + w, cy - 8 * s], [R - w, cy + 2 * s], [R - w, cy + 9 * s], [R + w, cy - 1 * s]], 3), { fill: INK }));
      break;
    case 'flat':
      for (const x of [L, R]) {
        shapes.push(shape(roundedPoly([[x - w, cy], [x + w, cy], [x + w, cy + 6 * s], [x - w, cy + 6 * s]], 3), { fill: INK }));
      }
      break;
    case 'worried':
      shapes.push(shape(roundedPoly([[L - w, cy + 4 * s], [L + w, cy - 6 * s], [L + w, cy + 1 * s], [L - w, cy + 11 * s]], 3), { fill: INK }));
      shapes.push(shape(roundedPoly([[R + w, cy + 4 * s], [R - w, cy - 6 * s], [R - w, cy + 1 * s], [R + w, cy + 11 * s]], 3), { fill: INK }));
      break;
  }
  return shapes;
}

/* ================= РОТ ================= */

/** @param {string} style smile | open | cat | grin | small | tongue | fang */
export function makeMouth(style, { cx, cy, s = 1 }) {
  const shapes = [];
  switch (style) {
    case 'smile':
      shapes.push(shape(arc(cx, cy - 6 * s, 20 * s, Math.PI * 0.15, Math.PI * 0.85), { stroke: INK, strokeWidth: 6 * s }));
      break;
    case 'open':
      shapes.push(shape(blob([[cx - 20 * s, cy], [cx + 20 * s, cy], [cx + 12 * s, cy + 22 * s], [cx, cy + 26 * s], [cx - 12 * s, cy + 22 * s]], 0.9), { fill: '#8c4a52', stroke: INK, strokeWidth: 5 * s }));
      shapes.push(shape(blob([[cx - 9 * s, cy + 14 * s], [cx + 9 * s, cy + 14 * s], [cx + 5 * s, cy + 24 * s], [cx - 5 * s, cy + 24 * s]], 1), { fill: '#ff9db0' }));
      break;
    case 'cat': {
      // ω-ротик
      shapes.push(shape(arc(cx - 11 * s, cy, 12 * s, Math.PI * 0.05, Math.PI * 0.9), { stroke: INK, strokeWidth: 5.5 * s }));
      shapes.push(shape(arc(cx + 11 * s, cy, 12 * s, Math.PI * 0.1, Math.PI * 0.95), { stroke: INK, strokeWidth: 5.5 * s }));
      break;
    }
    case 'grin':
      shapes.push(shape(arc(cx, cy - 8 * s, 26 * s, Math.PI * 0.12, Math.PI * 0.88), { stroke: INK, strokeWidth: 6.5 * s }));
      shapes.push(shape(arc(cx, cy - 30 * s, 26 * s, Math.PI * 0.35, Math.PI * 0.65), { stroke: INK, strokeWidth: 3 * s, opacity: 0 }));
      break;
    case 'small':
      shapes.push(shape(ellipse(cx, cy + 4 * s, 8 * s, 10 * s), { fill: '#8c4a52', stroke: INK, strokeWidth: 4.5 * s }));
      break;
    case 'tongue':
      shapes.push(shape(arc(cx, cy - 6 * s, 20 * s, Math.PI * 0.15, Math.PI * 0.85), { stroke: INK, strokeWidth: 6 * s }));
      shapes.push(shape(blob([[cx - 10 * s, cy + 10 * s], [cx + 10 * s, cy + 10 * s], [cx + 8 * s, cy + 28 * s], [cx, cy + 33 * s], [cx - 8 * s, cy + 28 * s]], 1), { fill: '#ff9db0', stroke: INK, strokeWidth: 5 * s }));
      break;
    case 'fang':
      shapes.push(shape(arc(cx, cy - 8 * s, 24 * s, Math.PI * 0.12, Math.PI * 0.88), { stroke: INK, strokeWidth: 6 * s }));
      // клычок
      shapes.push(shape(poly([[cx + 13 * s, cy + 7 * s], [cx + 20 * s, cy + 9 * s], [cx + 15 * s, cy + 19 * s]]), { fill: 'white', stroke: INK, strokeWidth: 3.5 * s }));
      break;
  }
  return shapes;
}

/* ================= РУМЯНЕЦ ================= */

/** @param {string} style soft | lines | heart */
export function makeBlush(style, { cx, cy, gap, s = 1 }) {
  const L = cx - gap / 2;
  const R = cx + gap / 2;
  const shapes = [];

  switch (style) {
    case 'soft':
      for (const x of [L, R]) shapes.push(shape(ellipse(x, cy, 22 * s, 12 * s), { fill: 'blush', opacity: 0.65 }));
      break;
    case 'lines':
      for (const x of [L, R]) {
        shapes.push(shape(ellipse(x, cy, 22 * s, 12 * s), { fill: 'blush', opacity: 0.55 }));
        for (const dx of [-8, 0, 8]) {
          shapes.push(shape(poly([[x + (dx - 3) * s, cy + 6 * s], [x + (dx + 3) * s, cy - 6 * s]], false), { stroke: '#e86f87', strokeWidth: 3 * s }));
        }
      }
      break;
    case 'heart':
      for (const x of [L, R]) shapes.push(shape(heart(x, cy, 20 * s), { fill: 'blush', opacity: 0.8 }));
      break;
  }
  return shapes;
}

/* ================= УШИ (животные) ================= */

function earTriangle(x, y, w, h, tilt) {
  const apex = [x, y - h];
  const bl = [x - w / 2, y + 8];
  const br = [x + w / 2, y + 8];
  const rot = (p) => {
    const a = (tilt * Math.PI) / 180;
    return [x + (p[0] - x) * Math.cos(a) - (p[1] - y) * Math.sin(a), y + (p[0] - x) * Math.sin(a) + (p[1] - y) * Math.cos(a)];
  };
  return roundedPoly([rot(apex), rot(br), rot(bl)], Math.min(w, h) * 0.28);
}

/**
 * Пара ушей.
 * @param {string} style pointy | round | floppy | tufted | long | folded
 * @param {{cx:number, cy:number, spread:number, s?:number}} o cy — верх головы
 */
export function makeEars(style, { cx, cy, spread, s = 1 }) {
  const shapes = [];
  const lx = cx - spread / 2;
  const rx = cx + spread / 2;

  const oneEar = (x, dir) => {
    switch (style) {
      case 'pointy': {
        const outer = earTriangle(x, cy, 74 * s, 92 * s, dir * 14);
        shapes.push(shape(outer, { fill: 'main', stroke: INK, strokeWidth: SW }));
        const inner = scalePath(outer, 0.5, 0.55, x, cy + 10 * s);
        shapes.push(shape(inner, { fill: 'blush', opacity: 0.75 }));
        break;
      }
      case 'round': {
        shapes.push(shape(circle(x, cy - 14 * s, 40 * s), { fill: 'main', stroke: INK, strokeWidth: SW }));
        shapes.push(shape(circle(x, cy - 12 * s, 20 * s), { fill: 'blush', opacity: 0.7 }));
        break;
      }
      case 'floppy': {
        const leaf = blob([
          [x + dir * 6 * s, cy - 26 * s],
          [x + dir * 40 * s, cy - 10 * s],
          [x + dir * 48 * s, cy + 60 * s],
          [x + dir * 30 * s, cy + 104 * s],
          [x + dir * 2 * s, cy + 84 * s],
          [x - dir * 8 * s, cy + 24 * s]
        ], 1);
        shapes.push(shape(leaf, { fill: 'main', stroke: INK, strokeWidth: SW }));
        shapes.push(shape(scalePath(leaf, 0.55, 0.7, x + dir * 22 * s, cy + 40 * s), { fill: 'light', opacity: 0.7 }));
        break;
      }
      case 'tufted': {
        const outer = earTriangle(x, cy, 70 * s, 88 * s, dir * 10);
        shapes.push(shape(outer, { fill: 'main', stroke: INK, strokeWidth: SW }));
        // пучки шерсти на кончике
        shapes.push(shape(blob([[x - 6 * s, cy - 82 * s], [x + 10 * s, cy - 108 * s], [x + 16 * s, cy - 78 * s], [x + 4 * s, cy - 66 * s]], 1), { fill: 'light', stroke: INK, strokeWidth: 4 * s }));
        break;
      }
      case 'long': {
        // заячьи длинные уши
        const earShape = rotatePath(ellipse(x + dir * 10 * s, cy - 60 * s, 26 * s, 78 * s), dir * 12, x, cy);
        shapes.push(shape(earShape, { fill: 'main', stroke: INK, strokeWidth: SW }));
        shapes.push(shape(scalePath(earShape, 0.45, 0.75, x + dir * 10 * s, cy - 58 * s), { fill: 'blush', opacity: 0.65 }));
        break;
      }
      case 'folded': {
        // сложенные вперёд ушки (шотландская кошка)
        shapes.push(shape(blob([[x - dir * 30 * s, cy + 6 * s], [x + dir * 12 * s, cy - 24 * s], [x + dir * 36 * s, cy + 2 * s], [x + dir * 10 * s, cy + 26 * s]], 1), { fill: 'main', stroke: INK, strokeWidth: SW }));
        shapes.push(shape(circle(x + dir * 6 * s, cy, 9 * s), { fill: 'blush', opacity: 0.6 }));
        break;
      }
    }
  };

  oneEar(lx, -1);
  oneEar(rx, 1);
  return shapes;
}

/* ================= ХВОСТЫ ================= */

/**
 * @param {string} style bushy | thin | striped | plume | ball | fan
 * @param {{x:number, y:number, dir?:number, s?:number}} o x,y — основание
 */
export function makeTail(style, { x, y, dir = 1, s = 1 }) {
  const shapes = [];
  const d = dir;

  const bushyBody = blob([
    [x, y],
    [x + d * 52 * s, y + 16 * s],
    [x + d * 98 * s, y - 22 * s],
    [x + d * 112 * s, y - 84 * s],
    [x + d * 82 * s, y - 128 * s],
    [x + d * 44 * s, y - 104 * s],
    [x + d * 64 * s, y - 46 * s],
    [x + d * 24 * s, y - 28 * s]
  ], 1);

  switch (style) {
    case 'bushy':
      shapes.push(shape(bushyBody, { fill: 'main', stroke: INK, strokeWidth: SW }));
      shapes.push(shape(blob([[x + d * 82 * s, y - 128 * s], [x + d * 112 * s, y - 84 * s], [x + d * 96 * s, y - 56 * s], [x + d * 62 * s, y - 82 * s]], 1), { fill: 'light' }));
      break;
    case 'thin': {
      const tailPath = blob([
        [x, y],
        [x + d * 60 * s, y + 10 * s],
        [x + d * 92 * s, y - 40 * s],
        [x + d * 84 * s, y - 92 * s]
      ], 1, false);
      shapes.push(shape(tailPath, { stroke: 'main', strokeWidth: 20 * s }));
      shapes.push(shape(circle(x + d * 84 * s, y - 92 * s, 12 * s), { fill: 'light', stroke: INK, strokeWidth: 5 * s }));
      break;
    }
    case 'striped':
      shapes.push(shape(bushyBody, { fill: 'main', stroke: INK, strokeWidth: SW }));
      // полоски
      for (const [ox, oy, rot] of [[58, -8, 20], [86, -50, 38], [86, -96, 62]]) {
        shapes.push(shape(rotatePath(ellipse(x + d * ox * s, y + oy * s, 26 * s, 9 * s), d * rot, x + d * ox * s, y + oy * s), { fill: 'accent', opacity: 0.85 }));
      }
      break;
    case 'plume': {
      // перьевой хвост (птица): 3 пера
      for (const [ang, len] of [[-0.5, 96], [-0.15, 112], [0.22, 92]]) {
        const fx = x + Math.cos(ang) * len * s * d;
        const fy = y + Math.sin(ang) * len * s - 20 * s;
        shapes.push(shape(rotatePath(ellipse((x + fx) / 2, (y + fy) / 2, len * s * 0.52, 17 * s), (Math.atan2(fy - y, (fx - x) * d) * 180) / Math.PI * d, (x + fx) / 2, (y + fy) / 2), { fill: 'main', stroke: INK, strokeWidth: 5.5 * s }));
      }
      break;
    }
    case 'ball':
      shapes.push(shape(circle(x + d * 34 * s, y - 18 * s, 36 * s), { fill: 'main', stroke: INK, strokeWidth: SW }));
      shapes.push(shape(circle(x + d * 24 * s, y - 30 * s, 12 * s), { fill: 'light', opacity: 0.8 }));
      break;
    case 'fan': {
      // веер (птица)
      for (const [ang, len] of [[-0.62, 78], [-0.3, 92], [0.02, 84]]) {
        const fx = x + Math.cos(ang) * len * s * d;
        const fy = y + Math.sin(ang) * len * s;
        shapes.push(shape(blob([[x, y], [fx - 14 * s, fy - 10 * s], [fx + 10 * s, fy - 18 * s], [fx + 16 * s, fy + 6 * s], [x + d * 20 * s, y + 12 * s]], 0.8), { fill: 'accent', stroke: INK, strokeWidth: 5.5 * s }));
      }
      break;
    }
  }
  return shapes;
}

/* ================= РУКИ (человек) ================= */

/** @param {string} style down | raised | stubby; side: -1 левая, 1 правая */
export function makeArm(style, { x, y, side, s = 1 }) {
  const shapes = [];
  const len = style === 'stubby' ? 62 * s : 92 * s;

  if (style === 'raised') {
    // поднята вверх-наружу — приветственный жест
    const hx = x + side * 52 * s;
    const hy = y - 78 * s;
    shapes.push(shape(blob([[x - 13 * s, y], [x + 13 * s, y], [hx + 12 * s, hy + 16 * s], [hx + 4 * s, hy - 4 * s], [hx - 16 * s, hy + 10 * s]], 1), { fill: 'skin', stroke: INK, strokeWidth: 6 * s }));
    shapes.push(shape(circle(hx + side * 4 * s, hy - 6 * s, 17 * s), { fill: 'skin', stroke: INK, strokeWidth: 6 * s }));
  } else {
    shapes.push(shape(blob([[x - 13 * s, y - 6 * s], [x + 13 * s, y - 6 * s], [x + side * 4 * s + 15 * s, y + len * 0.62], [x + side * 6 * s + 12 * s, y + len], [x + side * 6 * s - 12 * s, y + len], [x - side * 2 * s - 15 * s, y + len * 0.62]], 1), { fill: 'skin', stroke: INK, strokeWidth: 6 * s }));
    shapes.push(shape(circle(x + side * 6 * s, y + len + 8 * s, 15 * s), { fill: 'skin', stroke: INK, strokeWidth: 6 * s }));
  }
  // рукав
  shapes.push(shape(blob([[x - 17 * s, y - 12 * s], [x + 17 * s, y - 12 * s], [x + 15 * s, y + 20 * s], [x - 15 * s, y + 20 * s]], 1), { fill: 'accent', stroke: INK, strokeWidth: 5.5 * s }));
  return shapes;
}

/* ================= НОГИ (человек) ================= */

export function makeLegs({ cx, y, s = 1 }) {
  const shapes = [];
  for (const dx of [-26, 22]) {
    const x = cx + dx * s;
    shapes.push(shape(roundedPoly([[x - 11 * s, y], [x + 11 * s, y], [x + 10 * s, y + 42 * s], [x - 10 * s, y + 42 * s]], 8 * s), { fill: 'skin', stroke: INK, strokeWidth: 5.5 * s }));
    // ботиночки
    shapes.push(shape(blob([[x - 15 * s, y + 40 * s], [x + 15 * s, y + 40 * s], [x + 17 * s, y + 56 * s], [x - 17 * s, y + 56 * s]], 1), { fill: 'accent', stroke: INK, strokeWidth: 5.5 * s }));
  }
  return shapes;
}
