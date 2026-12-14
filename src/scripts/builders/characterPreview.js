/**
 * characterPreview.js — живые анимированные превью персонажей
 * для лендинга (карточки и hero). Lazy-import риг-движка.
 */
import { getCharacter } from './characters/index.js';
import { createDefaultState, renderFrame, CANVAS_SIZE } from './rigEngine.js';

const loops = new WeakMap();

/**
 * Монтирует анимированный canvas-превью персонажа в контейнер.
 * @param {HTMLElement} slot
 * @param {string} characterId
 * @param {{animate?:boolean, background?:string|false, size?:number}} opts
 */
export function renderPreview(slot, characterId, opts = {}) {
  const character = getCharacter(characterId);
  const state = createDefaultState(character);
  const size = opts.size ?? 256;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  canvas.setAttribute('aria-hidden', 'true');
  slot.innerHTML = '';
  slot.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  const renderOpts = { size, background: opts.background ?? false };

  if (opts.animate === false) {
    renderFrame(ctx, character, state, 0, renderOpts);
    return { stop() {} };
  }

  // Останавливаем предыдущий цикл, если слот переиспользуется
  loops.get(slot)?.stop();

  // Пауза вне вьюпорта — экономим батарею мобильных
  let raf = null;
  const start = performance.now();
  let visible = true;

  const frame = (now) => {
    if (visible) {
      renderFrame(ctx, character, state, ((now - start) / 1000) % 1e9, renderOpts);
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    io.observe(slot);
  }

  const handle = {
    stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = null;
      io?.disconnect();
    }
  };
  loops.set(slot, handle);
  return handle;
}

export { CANVAS_SIZE };
