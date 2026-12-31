/**
 * rigEngine.js — ядро 2.5D-рига персонажей.
 *
 * Персонаж = набор частей (part), каждая часть:
 *   { id, nameKey, depth, pivot, defaultMotion, variants: [{id, nameKey, shapes}] }
 *
 * Состояние (state):
 *   { parts: { partId: { variant, motion: {type, amp, speed} } },
 *     palette: { main, accent, light, ... },
 *     view: { yaw, zoom } }
 *
 * 2.5D: при вращении вида (yaw) части смещаются по X пропорционально depth —
 * получается параллакс-объём без тяжёлого WebGL.
 */

import { drawShape } from './shapeLib.js';
import { computeMotion } from './motions.js';

export const CANVAS_SIZE = 512;

/** Палитры по умолчанию — пастельные сине-бирюзовые + тёплые штрихи */
export const BASE_PALETTE = {
  ink: '#2c6e6a',
  white: '#ffffff',
  blush: '#ffb3c1',
  line: '#5d7f88'
};

export function createDefaultState(character) {
  const parts = {};
  for (const part of character.parts) {
    parts[part.id] = {
      variant: 0,
      motion: {
        type: part.defaultMotion?.type ?? 'none',
        amp: part.defaultMotion?.amp ?? 1,
        speed: part.defaultMotion?.speed ?? 1
      }
    };
  }
  return {
    characterId: character.id,
    parts,
    palette: { ...character.palette },
    view: { yaw: 0, zoom: 1 }
  };
}

export function resolveColor(palette, roleOrHex) {
  if (!roleOrHex) return null;
  if (roleOrHex.startsWith('#')) return roleOrHex;
  return palette[roleOrHex] || BASE_PALETTE[roleOrHex] || '#000000';
}

/**
 * Трансформация части в момент времени t.
 * Чистая функция — используется и рендерером, и Lottie-экспортёром.
 */
export function partTransform(part, partState, t) {
  const m = partState.motion || {};
  const mt = computeMotion(m.type, t, {
    amp: m.amp ?? 1,
    speed: m.speed ?? 1,
    phase: part.motionPhase || 0
  });
  return mt;
}

/**
 * Отрисовать кадр персонажа в canvas-контекст.
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} character — определение персонажа
 * @param {object} state — состояние стикера
 * @param {number} t — время в секундах
 * @param {object} opts — { size, background }
 */
export function renderFrame(ctx, character, state, t, opts = {}) {
  const size = opts.size ?? CANVAS_SIZE;
  const scale = size / CANVAS_SIZE;

  ctx.save();
  ctx.scale(scale, scale);
  ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  if (opts.background !== false) {
    // background: true — пастельный фон по умолчанию; строка — конкретный цвет.
    // Boolean нельзя присваивать fillStyle (canvas молча оставит предыдущий
    // цвет, поэтому превью редактора рисовало чёрный круг).
    ctx.fillStyle = typeof opts.background === 'string' ? opts.background : '#e0f6f4';
    ctx.beginPath();
    ctx.arc(CANVAS_SIZE / 2, CANVAS_SIZE / 2, CANVAS_SIZE / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  const { yaw = 0, zoom = 1 } = state.view || {};
  const parallaxK = Math.sin(yaw);
  const depthShift = parallaxK * 14;
  const faceSquash = Math.cos(yaw) * 0.35 + 0.65; // лёгкое сжатие при повороте

  // Части отрисовываются по возрастанию depth (дальние первые)
  const sorted = [...character.parts].sort((a, b) => a.depth - b.depth);

  ctx.translate(CANVAS_SIZE / 2, CANVAS_SIZE / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-CANVAS_SIZE / 2, -CANVAS_SIZE / 2);

  for (const part of sorted) {
    const ps = state.parts[part.id];
    if (!ps) continue;
    const variant = part.variants[ps.variant] || part.variants[0];
    if (!variant) continue;

    const mt = partTransform(part, ps, t);
    const [px, py] = part.pivot;

    ctx.save();

    // 2.5D параллакс по глубине + глобальное сжатие лица при повороте
    const shiftX = depthShift * part.depth;
    ctx.translate(CANVAS_SIZE / 2 + shiftX, CANVAS_SIZE / 2);
    ctx.scale(part.depth >= 2 ? faceSquash : 1, 1);
    ctx.translate(-CANVAS_SIZE / 2, -CANVAS_SIZE / 2);

    // Трансформация движения вокруг pivot
    ctx.translate(px + mt.dx, py + mt.dy);
    ctx.rotate((mt.rot * Math.PI) / 180);
    ctx.scale(mt.sx, mt.sy);
    ctx.translate(-px, -py);

    ctx.globalAlpha = mt.opacity;
    const shapes = typeof variant.shapes === 'function' ? variant.shapes() : variant.shapes;
    for (const s of shapes) {
      drawShape(ctx, s, (c) => resolveColor(state.palette, c));
    }
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Цикл анимации: непрерывно рисует кадры через requestAnimationFrame.
 * Возвращает объект управления { stop, setTime, isPlaying, toggle }.
 */
export function startAnimationLoop(canvas, character, getState, opts = {}) {
  const ctx = canvas.getContext('2d');
  let raf = null;
  let playing = true;
  let manualTime = 0;
  const start = performance.now();

  function frame(now) {
    const state = getState();
    const t = playing ? ((now - start) / 1000) % 1e9 : manualTime;
    renderFrame(ctx, character, state, t, opts);
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  return {
    stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = null;
    },
    toggle() {
      playing = !playing;
      return playing;
    },
    get isPlaying() {
      return playing;
    },
    setTime(t) {
      manualTime = t;
    },
    drawOnce(t = 0) {
      renderFrame(ctx, character, getState(), t, opts);
    }
  };
}
