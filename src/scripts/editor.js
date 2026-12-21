/**
 * editor.js — контроллер редактора стикеров.
 * Состояние, панели, жесты 2.5D-вида, undo/redo, экспорт TGS/PNG.
 */
import { CHARACTERS, getCharacter } from './builders/characters/index.js';
import { createDefaultState, renderFrame, CANVAS_SIZE, BASE_PALETTE } from './builders/rigEngine.js';
import { MOTION_IDS, LOOP_DURATION } from './builders/motions.js';
import { tracePath } from './builders/shapeLib.js';
import { History } from './utils/history.js';
import { exportTGS, exportPNG } from './utils/tgsExporter.js';
import { validateLottie } from './builders/tgsValidator.js';
import { buildLottie, TGS_FPS, TGS_DURATION } from './builders/lottieConverter.js';
import { i18n } from './i18n/index.js';

/* ================= Пастельные палитры ================= */
const SWATCHES = [
  '#8fc4ef', '#a8edea', '#7fd4d0', '#56b8b2', '#b5d8f7',
  '#f7b267', '#ffb3c1', '#d4a373', '#b5c7d3', '#c3aed6',
  '#ffd166', '#95d5b2'
];

const RANDOM_PALETTES = [
  { main: '#8fc4ef', accent: '#56b8b2' },
  { main: '#a8edea', accent: '#6aa9de' },
  { main: '#f7b267', accent: '#e89a6c' },
  { main: '#ffb3c1', accent: '#c3aed6' },
  { main: '#95d5b2', accent: '#56b8b2' },
  { main: '#b5c7d3', accent: '#8fb4d9' },
  { main: '#ffd166', accent: '#f7b267' },
  { main: '#c3aed6', accent: '#8fc4ef' }
];

/* ================= Глобальное состояние ================= */
const params = new URLSearchParams(location.search);
let character = getCharacter(params.get('c'));
let state = createDefaultState(character);
const history = new History();
history.reset(state);

let selectedPartId = character.parts[character.parts.length - 1]?.id ?? null;

const stage = document.getElementById('stage');
const stageCtx = stage.getContext('2d');

/* ================= Цикл отрисовки ================= */
let startTimeShift = 0; // сдвиг для продолжения после паузы
let playing = true;
let frozenTime = 0;

function currentT() {
  return playing ? ((performance.now() - startTimeShift) / 1000) % 1e6 : frozenTime;
}

function resizeStage() {
  const rect = stage.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const px = Math.max(1, Math.round(rect.width * dpr));
  if (stage.width !== px) {
    stage.width = px;
    stage.height = px;
  }
}

let rafId = null;
function tick() {
  resizeStage();
  renderFrame(stageCtx, character, state, currentT(), { size: stage.width, background: true });
  rafId = requestAnimationFrame(tick);
}
window.addEventListener('resize', resizeStage);
rafId = requestAnimationFrame(tick);

/* ================= Жесты: drag (yaw) + pinch/wheel (zoom) ================= */
const pointers = new Map();
let pinchStartDist = 0;
let pinchStartZoom = 1;
let dragged = false;

stage.addEventListener('pointerdown', (e) => {
  stage.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  dragged = false;
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    pinchStartDist = Math.hypot(a.x - b.x, a.y - b.y);
    pinchStartZoom = state.view.zoom;
  }
});

stage.addEventListener('pointermove', (e) => {
  if (!pointers.has(e.pointerId)) return;
  const prev = pointers.get(e.pointerId);
  const dx = e.clientX - prev.x;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinchStartDist > 0) {
      setZoom(pinchStartZoom * (dist / pinchStartDist));
    }
    return;
  }
  if (Math.abs(dx) > 2) dragged = true;
  state.view.yaw = Math.max(-0.7, Math.min(0.7, state.view.yaw + dx * 0.006));
});

function endPointer(e) {
  if (pointers.has(e.pointerId) && !dragged && pointers.size === 1) {
    pickPartAt(e.clientX, e.clientY);
  }
  pointers.delete(e.pointerId);
}
stage.addEventListener('pointerup', endPointer);
stage.addEventListener('pointercancel', (e) => pointers.delete(e.pointerId));

stage.addEventListener('wheel', (e) => {
  e.preventDefault();
  setZoom(state.view.zoom * (e.deltaY < 0 ? 1.08 : 0.92));
}, { passive: false });

function setZoom(z) {
  state.view.zoom = Math.max(0.7, Math.min(1.7, z));
}

/* ================= Выбор части тапом по холсту ================= */
const hitCanvas = document.createElement('canvas');
hitCanvas.width = CANVAS_SIZE;
hitCanvas.height = CANVAS_SIZE;
const hitCtx = hitCanvas.getContext('2d');

function pickPartAt(clientX, clientY) {
  const rect = stage.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * CANVAS_SIZE;
  const y = ((clientY - rect.top) / rect.height) * CANVAS_SIZE;

  const t = currentT();
  const { yaw, zoom } = state.view;
  const depthShift = Math.sin(yaw) * 14;
  const faceSquash = Math.cos(yaw) * 0.35 + 0.65;

  // Сверху вниз (обратный порядок отрисовки)
  const sorted = [...character.parts].sort((a, b) => b.depth - a.depth);
  for (const part of sorted) {
    const ps = state.parts[part.id];
    if (!ps) continue;
    const variant = part.variants[ps.variant] || part.variants[0];
    const shapes = typeof variant.shapes === 'function' ? variant.shapes() : variant.shapes;

    hitCtx.save();
    hitCtx.setTransform(1, 0, 0, 1, 0, 0);
    hitCtx.translate(CANVAS_SIZE / 2, CANVAS_SIZE / 2);
    hitCtx.scale(zoom, zoom);
    hitCtx.translate(-CANVAS_SIZE / 2, -CANVAS_SIZE / 2);
    hitCtx.translate(CANVAS_SIZE / 2 + depthShift * part.depth, CANVAS_SIZE / 2);
    hitCtx.scale(part.depth >= 2 ? faceSquash : 1, 1);
    hitCtx.translate(-CANVAS_SIZE / 2, -CANVAS_SIZE / 2);

    const mt = computePartTransform(part, ps, t);
    const [px, py] = part.pivot;
    hitCtx.translate(px + mt.dx, py + mt.dy);
    hitCtx.rotate((mt.rot * Math.PI) / 180);
    hitCtx.scale(mt.sx, mt.sy);
    hitCtx.translate(-px, -py);

    let hit = false;
    for (const s of shapes) {
      const p2d = new Path2D();
      tracePath(p2d, s.path);
      if (hitCtx.isPointInPath(p2d, x, y) || (s.stroke && hitCtx.isPointInStroke(p2d, x, y))) {
        hit = true;
        break;
      }
    }
    hitCtx.restore();
    if (hit) {
      selectPart(part.id);
      return;
    }
  }
}

import { computeMotion } from './builders/motions.js';
function computePartTransform(part, ps, t) {
  const m = ps.motion || {};
  return computeMotion(m.type, t, { amp: m.amp ?? 1, speed: m.speed ?? 1, phase: part.motionPhase || 0 });
}

/* ================= История ================= */
function commit() {
  history.push(state);
}

const btnUndo = document.getElementById('btn-undo');
const btnRedo = document.getElementById('btn-redo');

function restore(snap) {
  if (!snap) return;
  // Сохраняем view (не часть «творческой» истории)
  const view = state.view;
  state = { ...snap, view };
  syncControlsToState();
}

history.onChange(() => {
  btnUndo.disabled = !history.canUndo;
  btnRedo.disabled = !history.canRedo;
});

btnUndo.addEventListener('click', () => restore(history.undo()));
btnRedo.addEventListener('click', () => restore(history.redo()));

document.getElementById('btn-play').addEventListener('click', (e) => {
  if (playing) {
    frozenTime = currentT();
    playing = false;
    e.currentTarget.textContent = '▶';
    e.currentTarget.title = i18n.t('editor.play');
  } else {
    // продолжаем с замороженной точки
    startTimeShift = performance.now() - frozenTime * 1000;
    playing = true;
    e.currentTarget.textContent = '⏸';
    e.currentTarget.title = i18n.t('editor.pause');
  }
});

/* ================= Рандомизация ================= */
document.getElementById('btn-random').addEventListener('click', () => {
  const pal = RANDOM_PALETTES[Math.floor(Math.random() * RANDOM_PALETTES.length)];
  state.palette = { ...state.palette, ...pal };
  const funMotions = ['sway', 'wave', 'wag', 'bounce', 'nod', 'flap', 'twitch', 'hop', 'wiggle', 'tilt', 'sparkle'];
  for (const part of character.parts) {
    const ps = state.parts[part.id];
    ps.variant = Math.floor(Math.random() * part.variants.length);
    // Оставляем «смысловые» движения (моргание глаз, дыхание тела), остальное — randomly
    const keep = ['blink', 'breathe'];
    if (!keep.includes(ps.motion.type) && Math.random() < 0.6) {
      ps.motion.type = funMotions[Math.floor(Math.random() * funMotions.length)];
      ps.motion.amp = 0.5 + Math.random() * 0.8;
      ps.motion.speed = [0.5, 1, 1.5, 2, 2.5][Math.floor(Math.random() * 5)];
    }
  }
  commit();
  rebuildAll();
});

/* ================= Миниатюры вариантов ================= */
function computeBbox(shapes) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const s of shapes) {
    for (const [x, y] of s.path.v) {
      const pad = (s.strokeWidth || 0) / 2 + 2;
      minX = Math.min(minX, x - pad); maxX = Math.max(maxX, x + pad);
      minY = Math.min(minY, y - pad); maxY = Math.max(maxY, y + pad);
    }
  }
  return { minX, minY, maxX, maxY };
}

function renderThumb(canvas, shapes, palette, bg = '#f2fbfa') {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  if (bg) {
    ctx.fillStyle = bg;
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(0, 0, W, H, 8);
    } else {
      ctx.rect(0, 0, W, H);
    }
    ctx.fill();
  }
  if (!shapes.length) return;
  const { minX, minY, maxX, maxY } = computeBbox(shapes);
  const bw = Math.max(1, maxX - minX);
  const bh = Math.max(1, maxY - minY);
  const k = Math.min((W - 10) / bw, (H - 10) / bh);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(k, k);
  ctx.translate(-cx, -cy);
  const resolve = (c) => (c && c.startsWith('#') ? c : palette[c] || BASE_PALETTE[c] || '#000');
  for (const s of shapes) {
    const p2d = new Path2D();
    tracePath(p2d, s.path);
    ctx.globalAlpha = s.opacity ?? 1;
    if (s.fill) { ctx.fillStyle = resolve(s.fill); ctx.fill(p2d); }
    if (s.stroke) {
      ctx.strokeStyle = resolve(s.stroke);
      ctx.lineWidth = s.strokeWidth || 6;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke(p2d);
    }
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

/* ================= UI: выбор персонажа ================= */
const charPicker = document.getElementById('char-picker');

function buildCharPicker() {
  charPicker.innerHTML = '';
  for (const ch of CHARACTERS) {
    const btn = document.createElement('button');
    btn.className = 'char-btn' + (ch.id === character.id ? ' active' : '');
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', ch.id === character.id);
    const canvas = document.createElement('canvas');
    canvas.width = 96;
    canvas.height = 96;
    const label = document.createElement('span');
    label.textContent = i18n.t(ch.nameKey);
    btn.append(canvas, label);
    btn.addEventListener('click', () => selectCharacter(ch.id));
    charPicker.appendChild(btn);

    // статичный кадр персонажа целиком
    const st = createDefaultState(ch);
    renderFrame(canvas.getContext('2d'), ch, st, 0.4, { size: 96, background: true });
  }
}

function selectCharacter(id) {
  character = getCharacter(id);
  state = createDefaultState(character);
  history.reset(state);
  selectedPartId = null;
  // обновим URL без перезагрузки
  history_replace(id);
  rebuildAll();
}
function history_replace(id) {
  const url = new URL(location.href);
  url.searchParams.set('c', id);
  window.history.replaceState({}, '', url);
}

/* ================= UI: палитра ================= */
function buildSwatches() {
  for (const role of ['main', 'accent']) {
    const box = document.getElementById(`swatch-${role}`);
    box.innerHTML = '';
    for (const color of SWATCHES) {
      const b = document.createElement('button');
      b.className = 'swatch' + (state.palette[role]?.toLowerCase() === color.toLowerCase() ? ' active' : '');
      b.style.background = color;
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', b.classList.contains('active'));
      b.setAttribute('aria-label', color);
      b.addEventListener('click', () => {
        state.palette[role] = color;
        commit();
        buildSwatches();
        refreshThumbs();
      });
      box.appendChild(b);
    }
  }
}

/* ================= UI: части и варианты ================= */
const partsList = document.getElementById('parts-list');

function buildPartsList() {
  partsList.innerHTML = '';
  // Части лица и тела — в порядке от крупных (тело) к мелким (лицо)
  const parts = [...character.parts].sort((a, b) => a.depth - b.depth);
  const palette = { ...BASE_PALETTE, ...character.palette, ...state.palette };

  for (const part of parts) {
    const card = document.createElement('div');
    card.className = 'part-card' + (part.id === selectedPartId ? ' selected' : '');
    card.dataset.partId = part.id;

    const head = document.createElement('div');
    head.className = 'part-card-head';
    const name = document.createElement('span');
    name.className = 'part-name';
    name.textContent = i18n.t(part.nameKey);
    const motion = document.createElement('span');
    motion.className = 'part-motion';
    motion.textContent = '🕺 ' + i18n.t('motions.' + (state.parts[part.id].motion.type || 'none'));
    head.append(name, motion);

    card.addEventListener('click', (e) => {
      if (!e.target.closest('.variant-btn')) selectPart(part.id);
    });

    const row = document.createElement('div');
    row.className = 'variant-row';

    part.variants.forEach((v, vi) => {
      const btn = document.createElement('button');
      btn.className = 'variant-btn' + (state.parts[part.id].variant === vi ? ' active' : '');
      btn.setAttribute('aria-label', `${i18n.t(part.nameKey)}: ${i18n.t(v.nameKey)}`);
      btn.setAttribute('aria-pressed', state.parts[part.id].variant === vi);
      const canvas = document.createElement('canvas');
      canvas.width = 88;
      canvas.height = 88;
      const label = document.createElement('small');
      label.textContent = i18n.t(v.nameKey);
      btn.append(canvas, label);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.parts[part.id].variant = vi;
        selectPart(part.id);
        commit();
        // обновляем active-классы на месте — без перерисовки всех миниатюр
        row.querySelectorAll('.variant-btn').forEach((b, bi) => {
          b.classList.toggle('active', bi === vi);
          b.setAttribute('aria-pressed', String(bi === vi));
        });
      });
      row.appendChild(btn);
      const shapes = typeof v.shapes === 'function' ? v.shapes() : v.shapes;
      renderThumb(canvas, shapes, palette);
    });

    card.append(head, row);
    partsList.appendChild(card);
  }
}

function refreshThumbs() {
  buildPartsList();
}

function selectPart(partId) {
  selectedPartId = partId;
  document.querySelectorAll('.part-card').forEach((el) => {
    el.classList.toggle('selected', el.dataset.partId === partId);
  });
  syncMotionTab();
  // На мобильных — открыть вкладку движения при выборе части тапом по холсту
  if (window.innerWidth < 900 && document.querySelector('.tab[data-tab="parts"]')?.classList.contains('active')) {
    switchTab('motion');
  }
}

/* ================= UI: движение ================= */
const motionPartsBox = document.getElementById('motion-parts');
const motionSelect = document.getElementById('motion-select');
const ampRange = document.getElementById('amp-range');
const speedRange = document.getElementById('speed-range');
const ampOut = document.getElementById('amp-out');
const speedOut = document.getElementById('speed-out');
const motionTarget = document.getElementById('motion-target');

function buildMotionChips() {
  motionPartsBox.innerHTML = '';
  for (const part of character.parts) {
    const chip = document.createElement('button');
    chip.className = 'motion-chip' + (part.id === selectedPartId ? ' active' : '');
    chip.textContent = i18n.t(part.nameKey);
    chip.addEventListener('click', () => selectPart(part.id));
    motionPartsBox.appendChild(chip);
  }
}

function buildMotionSelect() {
  motionSelect.innerHTML = '';
  for (const m of MOTION_IDS) {
    const opt = document.createElement('option');
    opt.value = m;
    opt.textContent = i18n.t('motions.' + m);
    motionSelect.appendChild(opt);
  }
}

function syncMotionTab() {
  if (!selectedPartId) {
    // выбираем первую часть с движением
    selectedPartId = character.parts[0]?.id;
  }
  const ps = state.parts[selectedPartId];
  if (!ps) return;
  const part = character.parts.find((p) => p.id === selectedPartId);
  motionTarget.textContent = i18n.t('editor.motionFor', { part: i18n.t(part.nameKey) });
  motionSelect.value = ps.motion.type;
  ampRange.value = ps.motion.amp ?? 1;
  speedRange.value = ps.motion.speed ?? 1;
  ampOut.textContent = Number(ampRange.value).toFixed(2);
  speedOut.textContent = Number(speedRange.value).toFixed(1);
  document.querySelectorAll('.motion-chip').forEach((el, i) => {
    el.classList.toggle('active', character.parts[i]?.id === selectedPartId);
  });
}

motionSelect.addEventListener('change', () => {
  if (!selectedPartId) return;
  state.parts[selectedPartId].motion.type = motionSelect.value;
  commit();
  buildPartsList();
});

let sliderTimer = null;
function onSlider() {
  if (!selectedPartId) return;
  const ps = state.parts[selectedPartId];
  ps.motion.amp = Number(ampRange.value);
  ps.motion.speed = Number(speedRange.value);
  ampOut.textContent = ps.motion.amp.toFixed(2);
  speedOut.textContent = ps.motion.speed.toFixed(1);
  // debounce истории, чтобы не плодить снимки на каждый пиксель
  clearTimeout(sliderTimer);
  sliderTimer = setTimeout(() => commit(), 400);
}
ampRange.addEventListener('input', onSlider);
speedRange.addEventListener('input', onSlider);

/* ================= UI: экспорт ================= */
const validationBox = document.getElementById('validation-box');
const specsEl = document.getElementById('specs');
const tgsPreview = document.getElementById('tgs-preview');
let lottieAnim = null;

function showValidation(v) {
  validationBox.classList.toggle('ok', v.valid);
  validationBox.classList.toggle('err', !v.valid);
  if (v.valid) {
    validationBox.textContent = i18n.t('editor.valid') +
      (v.warnings?.length ? ' ⚠ ' + v.warnings.join('; ') : '');
  } else {
    validationBox.textContent = i18n.t('editor.invalid', { errors: v.errors.join('; ') });
  }
}

document.getElementById('btn-tgs').addEventListener('click', () => {
  try {
    const { blob, lottie, validation } = exportTGS(character, state, {
      name: `stickergo-${character.id}`
    });
    showValidation(validation);
    specsEl.textContent = i18n.t('editor.specs', {
      fps: lottie.fr,
      duration: TGS_DURATION,
      layers: lottie.layers.length
    }) + ' · ' + i18n.t('editor.fileSize', { size: (blob.size / 1024).toFixed(1) });
    previewLottie(lottie);
  } catch (err) {
    showValidation(err.validation || { valid: false, errors: [err.message] });
  }
});

document.getElementById('btn-png').addEventListener('click', () => {
  exportPNG(character, state, { name: `stickergo-${character.id}`, time: currentT() });
});

async function previewLottie(lottieData) {
  try {
    const lottie = (await import('lottie-web')).default;
    lottieAnim?.destroy();
    tgsPreview.innerHTML = '';
    lottieAnim = lottie.loadAnimation({
      container: tgsPreview,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      animationData: lottieData
    });
  } catch {
    tgsPreview.innerHTML = '';
  }
}

/* ================= Вкладки ================= */
function switchTab(name) {
  document.querySelectorAll('.tab').forEach((t) => {
    const active = t.dataset.tab === name;
    t.classList.toggle('active', active);
    t.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.tab-page').forEach((p) => {
    p.classList.toggle('active', p.id === `page-${name}`);
  });
}

document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => switchTab(tab.dataset.tab));
});

/* ================= Синхронизация контролов ================= */
function syncControlsToState() {
  buildSwatches();
  buildPartsList();
  buildMotionChips();
  syncMotionTab();
}

function rebuildAll() {
  buildCharPicker();
  syncControlsToState();
}

/* ================= i18n ================= */
async function initI18n() {
  const selector = document.getElementById('language-selector');
  try {
    await i18n.init();
    selector.value = i18n.currentLocale;
    i18n.onChange(() => {
      rebuildAll();
      buildMotionSelect();
      syncMotionTab();
    });
  } catch { /* остаётся английский */ }
  selector.addEventListener('change', (e) => i18n.setLocale(e.target.value));
}

/* ================= Клавиатура (a11y) ================= */
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
    e.preventDefault();
    restore(history.undo());
  }
  if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
    e.preventDefault();
    restore(history.redo());
  }
});

/* ================= Старт ================= */
buildMotionSelect();
rebuildAll();
selectPart(selectedPartId || character.parts[0].id);
btnUndo.disabled = true;
btnRedo.disabled = true;
initI18n();

// Плавная пауза, когда вкладка скрыта (экономия батареи)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  } else if (!rafId) {
    rafId = requestAnimationFrame(tick);
  }
});
