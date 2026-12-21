/**
 * Смоук-тест риг-движка в Node: проверяем, что все персонажи,
 * варианты частей и движения формируют корректные структуры путей.
 * Запуск: node tests/smoke-rig.mjs
 */
import { CHARACTERS, getCharacter } from '../src/scripts/builders/characters/index.js';
import { createDefaultState, partTransform } from '../src/scripts/builders/rigEngine.js';
import { MOTION_IDS } from '../src/scripts/builders/motions.js';

let errors = 0;
const fail = (msg) => {
  console.error('✗', msg);
  errors++;
};

function checkPath(p, where) {
  if (!p || !Array.isArray(p.v) || !Array.isArray(p.i) || !Array.isArray(p.o)) {
    return fail(`${where}: path missing v/i/o`);
  }
  if (p.v.length !== p.i.length || p.v.length !== p.o.length) {
    return fail(`${where}: v/i/o length mismatch (${p.v.length}/${p.i.length}/${p.o.length})`);
  }
  if (p.v.length < 2) return fail(`${where}: too few vertices`);
  for (const arr of [...p.v, ...p.i, ...p.o]) {
    for (const n of arr) {
      if (!Number.isFinite(n)) return fail(`${where}: non-finite coordinate ${n}`);
    }
  }
}

console.log(`Персонажей: ${CHARACTERS.length}`);
for (const ch of CHARACTERS) {
  let variantCount = 0;
  for (const part of ch.parts) {
    if (!Array.isArray(part.pivot) || part.pivot.length !== 2) fail(`${ch.id}/${part.id}: bad pivot`);
    if (part.variants.length !== 23) fail(`${ch.id}/${part.id}: expected 23 variants, got ${part.variants.length}`);
    part.variants.forEach((v, vi) => {
      variantCount++;
      const shapes = typeof v.shapes === 'function' ? v.shapes() : v.shapes;
      if (!Array.isArray(shapes)) return fail(`${ch.id}/${part.id}[${vi}]: shapes not array`);
      shapes.forEach((s, si) => checkPath(s.path, `${ch.id}/${part.id}[${vi}].shape[${si}]`));
    });
  }
  console.log(`  ${ch.id}: частей ${ch.parts.length}, вариантов ${variantCount}`);

  // Все движения на всех частях дают конечные трансформации и бесшовный цикл (t=0 == t=LOOP)
  const state = createDefaultState(ch);
  for (const part of ch.parts) {
    for (const m of MOTION_IDS) {
      state.parts[part.id].motion = { type: m, amp: 1, speed: 1.5 };
      for (const t of [0, 0.37, 1.1, 2, 5.5]) {
        const tr = partTransform(part, state.parts[part.id], t);
        for (const [k, v] of Object.entries(tr)) {
          if (!Number.isFinite(v)) fail(`${ch.id}/${part.id}/${m}@${t}: ${k}=${v}`);
        }
      }
      const a = partTransform(part, state.parts[part.id], 0);
      const b = partTransform(part, state.parts[part.id], 2);
      for (const k of ['rot', 'dx', 'dy', 'sx', 'sy', 'opacity']) {
        if (Math.abs(a[k] - b[k]) > 1e-6) fail(`${ch.id}/${part.id}/${m}: not looping (t=0 vs t=2: ${a[k]} vs ${b[k]})`);
      }
    }
  }
}

if (getCharacter('unknown').id !== CHARACTERS[0].id) fail('getCharacter fallback broken');

console.log(errors === 0 ? '\n✓ Смоук-тест пройден' : `\n✗ Ошибок: ${errors}`);
process.exit(errors === 0 ? 0 : 1);
