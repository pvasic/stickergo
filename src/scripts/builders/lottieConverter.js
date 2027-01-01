/**
 * lottieConverter.js — конвертация 2.5D-рига в Lottie JSON (Bodymovin 5.7.4).
 *
 * Каждая часть персонажа → один shape layer (ty:4).
 * Геометрия стати́чна внутри слоя, анимация — через трансформации слоя
 * (position/rotation/scale/opacity), сэмплированные из функций движения.
 *
 * Результат удовлетворяет требованиям Telegram к TGS:
 * ровно 512×512, ≤3 с, 60 FPS, ≤30 слоёв, только вектор, без assets/текста/3D.
 */

import { CANVAS_SIZE, BASE_PALETTE, resolveColor, partTransform } from './rigEngine.js';
import { LOOP_DURATION } from './motions.js';

export const TGS_FPS = 60; // офиц. требование Telegram: «All animations must run at 60 FPS»
export const TGS_DURATION = LOOP_DURATION; // 2 с — бесшовный цикл
const SAMPLE_STEP = 2; // сэмплируем каждый 2-й кадр → 61 ключ на трек

const r2 = (n) => Math.round(n * 100) / 100;
const r3 = (n) => Math.round(n * 1000) / 1000;

/** '#rrggbb' → [r, g, b, a] (0..1) для Lottie.
 * ВАЖНО: альфа-компонента обязательна — формат Bodymovin именно [r,g,b,a];
 * rlottie (движок Telegram) при её отсутствии может трактовать цвет как прозрачный. */
export function hexToLottie(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [r3(((n >> 16) & 255) / 255), r3(((n >> 8) & 255) / 255), r3((n & 255) / 255), 1];
}

function staticProp(k) {
  return { a: 0, k };
}

function animatedProp(keys) {
  // keys: [{t, s:[...]}] — добавляем временные easing (почти линейные, плавно)
  const k = keys.map((kf, idx) => {
    if (idx === keys.length - 1) return { t: kf.t, s: kf.s };
    return {
      t: kf.t,
      s: kf.s,
      i: { x: 0.833, y: 0.833 },
      o: { x: 0.167, y: 0.167 }
    };
  });
  return { a: 1, k };
}

/**
 * Сэмплировать скалярную/векторную функцию времени в keyframes.
 * Если значения не меняются — вернуть статическое свойство (экономим байты).
 */
function sampleTrack(totalFrames, fps, getVec, eps = 1e-4) {
  const times = [];
  for (let f = 0; f <= totalFrames; f += SAMPLE_STEP) times.push(f);
  if (times[times.length - 1] !== totalFrames) times.push(totalFrames);

  const keys = times.map((f) => ({ t: f, s: getVec(f / fps).map(r2) }));

  const first = keys[0].s;
  const isStatic = keys.every((kf) =>
    kf.s.length === first.length && kf.s.every((v, i) => Math.abs(v - first[i]) < eps)
  );
  if (!isStatic) return animatedProp(keys);
  // Статика: скалярные свойства (rotation/opacity) по спеке Bodymovin — ЧИСЛО,
  // не массив. rlottie (движок Telegram) на k:[0] рисует слой полностью
  // прозрачным — стикер выглядел пустым/не отображался. Для векторных
  // свойств (position/anchor/scale) массив обязателен.
  return staticProp(first.length === 1 ? first[0] : first);
}

/** Одна фигура рига → группа элементов слоя Lottie (path + fill + stroke) */
function shapeToItems(s, palette) {
  const items = [];
  const p = s.path;

  items.push({
    ty: 'sh',
    d: 1,
    nm: 'Path',
    ks: {
      a: 0,
      k: {
        i: p.i.map(([x, y]) => [r2(x), r2(y)]),
        o: p.o.map(([x, y]) => [r2(x), r2(y)]),
        v: p.v.map(([x, y]) => [r2(x), r2(y)]),
        c: !!p.c
      }
    }
  });

  if (s.fill) {
    items.push({
      ty: 'fl',
      nm: 'Fill',
      c: staticProp(hexToLottie(resolveColor(palette, s.fill))),
      o: staticProp(Math.round((s.opacity ?? 1) * 100)),
      r: 1
    });
  }
  if (s.stroke) {
    items.push({
      ty: 'st',
      nm: 'Stroke',
      c: staticProp(hexToLottie(resolveColor(palette, s.stroke))),
      o: staticProp(100),
      w: staticProp(s.strokeWidth ?? 6),
      lc: 2, // round cap
      lj: 2  // round join
    });
  }
  return items;
}

function partToLayer(character, state, part, ind, totalFrames, fps) {
  const ps = state.parts[part.id];
  const variant = part.variants[ps.variant] || part.variants[0];
  const shapes = typeof variant.shapes === 'function' ? variant.shapes() : variant.shapes;
  const palette = { ...BASE_PALETTE, ...character.palette, ...state.palette };

  const [px, py] = part.pivot;

  // Группы — по одной на фигуру (fill/stroke применяются к своему пути).
  // ВАЖНО: в Lottie первый элемент shapes рисуется ПОВЕРХ остальных
  // (стандарт AE/Bodymovin; rlottie в Telegram и lottie-web следуют тому же),
  // а canvas-рендер рисует фигуры по порядку — каждая следующая поверх
  // предыдущей. Поэтому переворачиваем порядок групп: последняя фигура
  // рига (например, блики/зрачок глаза) становится первой группой слоя.
  const groups = shapes.map((s, gi) => ({
    ty: 'gr',
    nm: `g${gi}`,
    it: [
      ...shapeToItems(s, palette),
      { ty: 'tr', p: staticProp([0, 0]), a: staticProp([0, 0]), s: staticProp([100, 100]), r: staticProp(0), o: staticProp(100) }
    ]
  })).reverse();

  const tf = (t) => partTransform(part, ps, t);

  return {
    ddd: 0,
    ind,
    ty: 4,
    nm: part.id,
    sr: 1,
    ks: {
      o: sampleTrack(totalFrames, fps, (t) => [tf(t).opacity * 100], 0.01),
      r: sampleTrack(totalFrames, fps, (t) => [tf(t).rot]),
      p: sampleTrack(totalFrames, fps, (t) => [px + tf(t).dx, py + tf(t).dy, 0]),
      a: staticProp([px, py, 0]),
      s: sampleTrack(totalFrames, fps, (t) => [tf(t).sx * 100, tf(t).sy * 100, 100], 0.01)
    },
    ao: 0,
    shapes: groups,
    ip: 0,
    op: totalFrames,
    st: 0,
    bm: 0
  };
}

/**
 * Построить полный Lottie JSON стикера.
 * @returns {object} lottie-документ 512×512, 60 fps, 2 с
 */
export function buildLottie(character, state, opts = {}) {
  const fps = opts.fps ?? TGS_FPS;
  const duration = opts.duration ?? TGS_DURATION;
  const totalFrames = Math.round(fps * duration);

  // Lottie: первый слой — верхний. Рендер рисуем по возрастанию depth,
  // значит слои сортируем по убыванию depth.
  const ordered = [...character.parts]
    .map((part, origIdx) => ({ part, origIdx }))
    .sort((a, b) => b.part.depth - a.part.depth || b.origIdx - a.origIdx)
    .filter(({ part }) => state.parts[part.id]);

  const layers = ordered.map(({ part }, i) =>
    partToLayer(character, state, part, i + 1, totalFrames, fps)
  );

  return {
    v: '5.7.4',
    fr: fps,
    ip: 0,
    op: totalFrames,
    w: CANVAS_SIZE,
    h: CANVAS_SIZE,
    nm: opts.name || `stickergo-${character.id}`,
    ddd: 0,
    assets: [],
    layers
  };
}
