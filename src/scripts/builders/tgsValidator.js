/**
 * tgsValidator.js — проверка Lottie-анимации на соответствие лимитам
 * Telegram TGS (HELP-TGS.MD §1, §6).
 */

export const TGS_REQUIREMENTS = {
  maxWidth: 512,
  maxHeight: 512,
  maxDuration: 3,       // секунд
  minFps: 30,
  maxFps: 60,
  maxFileSize: 64 * 1024, // 64 KB
  maxLayers: 30
};

/**
 * @param {object} lottie — Lottie JSON
 * @param {number} [gzSize] — размер gzip-сжатого файла в байтах (если уже известен)
 */
export function validateLottie(lottie, gzSize = null) {
  const errors = [];
  const warnings = [];
  const R = TGS_REQUIREMENTS;

  if (!lottie || typeof lottie !== 'object') {
    return { valid: false, errors: ['Not a Lottie document'], warnings };
  }

  if (!lottie.v) errors.push('Missing Lottie version (v)');
  if (lottie.ddd !== 0) errors.push('3D layers are forbidden (ddd must be 0)');

  if (lottie.w > R.maxWidth) errors.push(`Width ${lottie.w} > ${R.maxWidth}`);
  if (lottie.h > R.maxHeight) errors.push(`Height ${lottie.h} > ${R.maxHeight}`);

  if (!lottie.fr || lottie.fr < R.minFps || lottie.fr > R.maxFps) {
    errors.push(`FPS ${lottie.fr} out of range ${R.minFps}–${R.maxFps}`);
  }

  const duration = (lottie.op - lottie.ip) / lottie.fr;
  if (duration > R.maxDuration) errors.push(`Duration ${duration.toFixed(2)}s > ${R.maxDuration}s`);

  if (!Array.isArray(lottie.layers) || lottie.layers.length === 0) {
    errors.push('Missing or empty layers');
  } else if (lottie.layers.length > R.maxLayers) {
    errors.push(`Layer count ${lottie.layers.length} > ${R.maxLayers}`);
  }

  // Запрещённые элементы TGS
  if (Array.isArray(lottie.assets) && lottie.assets.length > 0) {
    errors.push('Assets (raster images/precomps) are forbidden');
  }
  for (const layer of lottie.layers || []) {
    if (layer.ty === 5) errors.push(`Text layer forbidden: "${layer.nm}"`);
    if (layer.ty === 2) errors.push(`Image layer forbidden: "${layer.nm}"`);
    if (layer.ty === 13) errors.push(`Camera layer forbidden: "${layer.nm}"`);
    if (layer.ty === 1 || layer.ty === 3 || layer.ty === 4 === false) {
      // solid(1)/null(3) допустимы, но предупреждаем о лишних типах
    }
    if (layer.tt) errors.push(`Track matte forbidden on layer "${layer.nm}"`);
    if (layer.ddd === 1) errors.push(`3D layer flag on "${layer.nm}"`);
    if (layer.ef?.length) warnings.push(`Effects on layer "${layer.nm}" may be ignored by Telegram`);
  }

  if (gzSize !== null) {
    if (gzSize > R.maxFileSize) {
      errors.push(`Gzipped size ${(gzSize / 1024).toFixed(1)}KB > 64KB`);
    } else if (gzSize > R.maxFileSize * 0.85) {
      warnings.push(`Gzipped size ${(gzSize / 1024).toFixed(1)}KB is close to the 64KB limit`);
    }
  }

  return { valid: errors.length === 0, errors, warnings, duration, gzSize };
}
