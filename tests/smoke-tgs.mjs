/**
 * Смоук-тест TGS-экспорта в Node: для каждого персонажа строим Lottie,
 * gzip-сжимаем и валидируем по лимитам Telegram.
 * Запуск: node tests/smoke-tgs.mjs
 */
import pako from 'pako';
import { CHARACTERS } from '../src/scripts/builders/characters/index.js';
import { createDefaultState } from '../src/scripts/builders/rigEngine.js';
import { buildLottie } from '../src/scripts/builders/lottieConverter.js';
import { validateLottie, TGS_REQUIREMENTS } from '../src/scripts/builders/tgsValidator.js';
import { MOTION_IDS } from '../src/scripts/builders/motions.js';

let errors = 0;
const fail = (msg) => { console.error('✗', msg); errors++; };

for (const ch of CHARACTERS) {
  const state = createDefaultState(ch);
  const lottie = buildLottie(ch, state);
  const json = JSON.stringify(lottie);
  const gz = pako.gzip(json, { level: 9 });
  const v = validateLottie(lottie, gz.byteLength);

  const kb = (gz.byteLength / 1024).toFixed(1);
  console.log(`  ${ch.id}: слоёв ${lottie.layers.length}, raw ${(json.length / 1024).toFixed(1)}KB, gzip ${kb}KB, duration ${v.duration}s — ${v.valid ? 'OK' : 'FAIL: ' + v.errors.join('; ')}`);
  if (!v.valid) fail(`${ch.id}: invalid`);
  if (gz.byteLength > TGS_REQUIREMENTS.maxFileSize) fail(`${ch.id}: gzip too big`);
  if (lottie.layers.length > 30) fail(`${ch.id}: too many layers`);

  // Структурные проверки Lottie
  if (lottie.w !== 512 || lottie.h !== 512) fail(`${ch.id}: wrong size`);
  if (lottie.ddd !== 0) fail(`${ch.id}: ddd != 0`);
  for (const layer of lottie.layers) {
    if (layer.ty !== 4) fail(`${ch.id}/${layer.nm}: layer type ${layer.ty} != shape`);
    for (const g of layer.shapes) {
      if (g.ty !== 'gr') fail(`${ch.id}/${layer.nm}: shape item ${g.ty}`);
      for (const it of g.it) {
        if (!['sh', 'fl', 'st', 'tr'].includes(it.ty)) fail(`${ch.id}/${layer.nm}: forbidden item ${it.ty}`);
        if (it.ty === 'sh') {
          const k = it.ks.k;
          if (!k || !Array.isArray(k.v) || !Array.isArray(k.i) || !Array.isArray(k.o)) fail(`${ch.id}/${layer.nm}: bad path`);
        }
        if ((it.ty === 'fl' || it.ty === 'st') && it.c.k.some((n) => n < 0 || n > 1)) fail(`${ch.id}/${layer.nm}: color out of 0..1`);
      }
    }
    // keyframe-треки: последнее значение == первому (бесшовный цикл)
    for (const prop of ['r', 'p', 's', 'o']) {
      const ks = layer.ks[prop];
      if (ks.a === 1) {
        const first = ks.k[0].s;
        const last = ks.k[ks.k.length - 1].s;
        for (let i = 0; i < first.length; i++) {
          if (Math.abs(first[i] - last[i]) > 0.01) fail(`${ch.id}/${layer.nm}.${prop}: keyframes not looping (${first[i]} vs ${last[i]})`);
        }
        if (ks.k[ks.k.length - 1].t !== lottie.op) fail(`${ch.id}/${layer.nm}.${prop}: last key != op`);
      }
    }
  }

  // Со всеми возможными движениями тоже валидно
  for (const part of ch.parts) {
    for (const m of MOTION_IDS) {
      state.parts[part.id].motion = { type: m, amp: 1.5, speed: 3 };
    }
    const l2 = buildLottie(ch, state);
    const gz2 = pako.gzip(JSON.stringify(l2), { level: 9 });
    const v2 = validateLottie(l2, gz2.byteLength);
    if (!v2.valid) fail(`${ch.id} (all motions max): ${v2.errors.join('; ')}`);
    if (gz2.byteLength > TGS_REQUIREMENTS.maxFileSize) fail(`${ch.id} (all motions max): gzip ${(gz2.byteLength/1024).toFixed(1)}KB > 64KB`);
  }
  console.log(`  ${ch.id}: worst-case (все движения amp1.5 speed3) gzip ${(pako.gzip(JSON.stringify(buildLottie(ch, state)), { level: 9 }).byteLength / 1024).toFixed(1)}KB`);
}

console.log(errors === 0 ? '\n✓ TGS смоук-тест пройден' : `\n✗ Ошибок: ${errors}`);
process.exit(errors === 0 ? 0 : 1);
