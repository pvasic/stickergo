/**
 * tgsExporter.js — сборка .tgs (Lottie JSON + gzip) и PNG-экспорт стикера.
 */
import pako from 'pako';
import { buildLottie, TGS_FPS, TGS_DURATION } from '../builders/lottieConverter.js';
import { validateLottie } from '../builders/tgsValidator.js';
import { renderFrame, CANVAS_SIZE } from '../builders/rigEngine.js';

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Экспорт стикера в .tgs.
 * @returns {{blob: Blob, lottie: object, validation: object}}
 * @throws {Error} если валидация не прошла
 */
export function exportTGS(character, state, opts = {}) {
  const lottie = buildLottie(character, state, opts);
  const json = JSON.stringify(lottie);
  const gz = pako.gzip(json, { level: 9 });

  const validation = validateLottie(lottie, gz.byteLength);
  if (!validation.valid) {
    throw Object.assign(new Error(validation.errors.join('; ')), { validation, lottie });
  }

  const blob = new Blob([gz], { type: 'application/x-tgs' });
  if (opts.download !== false) {
    const name = (opts.name || `stickergo-${character.id}-${Date.now()}`).replace(/\s+/g, '_');
    downloadBlob(blob, `${name}.tgs`);
  }
  return { blob, lottie, validation, rawSize: json.length };
}

/**
 * Экспорт текущего кадра в PNG 512×512 (прозрачный фон).
 */
export function exportPNG(character, state, opts = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_SIZE;
  canvas.height = CANVAS_SIZE;
  const ctx = canvas.getContext('2d');
  renderFrame(ctx, character, state, opts.time ?? 0, {
    size: CANVAS_SIZE,
    background: false
  });

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (blob && opts.download !== false) {
        const name = (opts.name || `stickergo-${character.id}-${Date.now()}`).replace(/\s+/g, '_');
        downloadBlob(blob, `${name}.png`);
      }
      resolve(blob);
    }, 'image/png');
  });
}

export { TGS_FPS, TGS_DURATION };
