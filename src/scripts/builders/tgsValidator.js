/**
 * tgsValidator.js — проверка Lottie-анимации на соответствие официальным
 * требованиям Telegram к .TGS (core.telegram.org/animated_stickers,
 * §Animation Requirements):
 *   • холст ровно 512×512;
 *   • длительность ≤ 3 с;
 *   • все анимации зациклены (первый ключ == последний);
 *   • 60 FPS (клиенты допускают 30–60, официально требуется 60);
 *   • ≤ 64 КБ после gzip;
 *   • только вектор: без растров, текста, солидов, 3D, precomp-слоёв;
 *   • запрещены: Auto-bezier keys, Expressions, Masks, Layer Effects,
 *     Images, Solids, Texts, 3D Layers, Merge Paths, Star Shapes,
 *     Gradient Strokes, Repeaters, Time Stretching, Time Remapping,
 *     Auto-Oriented Layers.
 * Требование «объекты не должны выходить за холст» проверяется
 * геометрически в тестах (tests/lottie.test.js) и рендером через rlottie.
 */

export const TGS_REQUIREMENTS = {
  maxWidth: 512,
  maxHeight: 512,
  maxDuration: 3,       // секунд
  fps: 60,              // официальное требование Telegram
  minFps: 30,           // диапазон, который допускают клиенты
  maxFps: 60,
  maxFileSize: 64 * 1024, // 64 KB
  maxLayers: 30
};

/** Запрещённые типы shape-элементов (официальный список фич AE). */
const BANNED_ITEMS = {
  mm: 'Merge Paths',
  sr: 'Star Shapes',
  rp: 'Repeaters',
  gs: 'Gradient Strokes'
};

/** Запрещённые типы слоёв (разрешены только shape-слои, ty=4). */
const BANNED_LAYER_TYPES = {
  0: 'Precomp',
  1: 'Solid',
  2: 'Image',
  3: 'Null',
  5: 'Text',
  13: 'Camera'
};

function walkItems(items, onItem) {
  for (const it of items || []) {
    if (!it || typeof it !== 'object') continue;
    onItem(it);
    if (Array.isArray(it.it)) walkItems(it.it, onItem);
  }
}

/**
 * Рекурсивный обход свойств Lottie:
 * — «x» строкой == expression (запрещены);
 * — анимированное свойство (a:1) обязано быть зацикленным: s первого
 *   ключа равно s последнего.
 */
function checkProps(node, path, errors) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    node.forEach((v, i) => checkProps(v, `${path}[${i}]`, errors));
    return;
  }
  if (typeof node.x === 'string') {
    errors.push(`Expressions are forbidden (${path}.x)`);
  }
  if (node.a === 1 && Array.isArray(node.k) && node.k.length > 1) {
    const first = node.k[0];
    const last = node.k[node.k.length - 1];
    if (Array.isArray(first?.s) && Array.isArray(last?.s)) {
      const loops = first.s.length === last.s.length &&
        first.s.every((v, i) => Math.abs(v - last.s[i]) < 1e-6);
      if (!loops) errors.push(`Animation must be looped (${path})`);
    }
  }
  for (const [key, val] of Object.entries(node)) {
    if (key !== 'x') checkProps(val, `${path}.${key}`, errors);
  }
}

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

  // Холст — ровно 512×512
  if (lottie.w !== R.maxWidth) errors.push(`Width ${lottie.w} != ${R.maxWidth}`);
  if (lottie.h !== R.maxHeight) errors.push(`Height ${lottie.h} != ${R.maxHeight}`);

  if (!lottie.fr || lottie.fr < R.minFps || lottie.fr > R.maxFps) {
    errors.push(`FPS ${lottie.fr} out of range ${R.minFps}–${R.maxFps}`);
  } else if (lottie.fr !== R.fps) {
    warnings.push(`Telegram officially requires ${R.fps} FPS (got ${lottie.fr})`);
  }

  const duration = (lottie.op - lottie.ip) / lottie.fr;
  if (duration > R.maxDuration) errors.push(`Duration ${duration.toFixed(2)}s > ${R.maxDuration}s`);

  if (!Array.isArray(lottie.layers) || lottie.layers.length === 0) {
    errors.push('Missing or empty layers');
  } else if (lottie.layers.length > R.maxLayers) {
    errors.push(`Layer count ${lottie.layers.length} > ${R.maxLayers}`);
  }

  // Растровые изображения и precomps запрещены
  if (Array.isArray(lottie.assets) && lottie.assets.length > 0) {
    errors.push('Assets (raster images/precomps) are forbidden');
  }

  for (const layer of lottie.layers || []) {
    const nm = layer.nm ?? `#${layer.ind}`;
    if (layer.ty !== 4) {
      const kind = BANNED_LAYER_TYPES[layer.ty] || `Non-shape (ty=${layer.ty})`;
      errors.push(`${kind} layer forbidden: "${nm}"`);
    }
    if (layer.ddd === 1) errors.push(`3D layer flag on "${nm}"`);
    if (layer.tt) errors.push(`Track matte forbidden on layer "${nm}"`);
    if (layer.masksProperties?.length || layer.hasMask) {
      errors.push(`Masks are forbidden on layer "${nm}"`);
    }
    if (layer.ef?.length) errors.push(`Layer Effects are forbidden on layer "${nm}"`);
    if (layer.tm !== undefined) errors.push(`Time Remapping is forbidden on layer "${nm}"`);
    if (layer.sr !== undefined && layer.sr !== 1) {
      errors.push(`Time Stretching is forbidden on layer "${nm}"`);
    }
    if (layer.ao === 1) errors.push(`Auto-Oriented Layers are forbidden: "${nm}"`);

    walkItems(layer.shapes, (it) => {
      const banned = BANNED_ITEMS[it.ty];
      if (banned) errors.push(`${banned} are forbidden in layer "${nm}"`);
    });
  }

  // Выражения и незацикленные анимации — во всём документе
  checkProps(lottie, 'doc', errors);

  if (gzSize !== null) {
    if (gzSize > R.maxFileSize) {
      errors.push(`Gzipped size ${(gzSize / 1024).toFixed(1)}KB > 64KB`);
    } else if (gzSize > R.maxFileSize * 0.85) {
      warnings.push(`Gzipped size ${(gzSize / 1024).toFixed(1)}KB is close to the 64KB limit`);
    }
  }

  return { valid: errors.length === 0, errors, warnings, duration, gzSize };
}
