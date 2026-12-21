/**
 * characters/index.js — реестр персонажей + подключение генераторов шаблонов.
 *
 * У каждой части 3 «рукотворных» варианта (определены в файле персонажа)
 * и 20 сгенерированных (variants/*), всего 23 шаблона на часть.
 */
import { human } from './human.js';
import { boy } from './boy.js';
import { fox } from './fox.js';
import { cat } from './cat.js';
import { dog } from './dog.js';
import { bird } from './bird.js';
import * as VG from '../variants/index.js';

/** Карта «персонаж.часть» → [генератор, геометрия] */
const GEN = {
  human: {
    backHair: ['genBackHairLong', { cx: 256, cy: 188 }],
    body: ['genBodyHuman', { cx: 256, yTop: 292, legY: 432 }],
    armLeft: ['genArm', { x: 212, y: 306, side: -1 }],
    armRight: ['genArm', { x: 300, y: 306, side: 1 }],
    head: ['genHeadHuman', { cx: 256, cy: 200, rx: 104 }],
    bangs: ['genBangsLong', { cx: 256, cy: 140 }],
    accessory: ['genAccHair', { x: 338, y: 130 }],
    eyes: ['genEyes', { cx: 256, cy: 202, gap: 84, s: 1.15 }],
    brows: ['genBrows', { cx: 256, cy: 160, gap: 88, s: 1.05 }],
    mouth: ['genMouth', { cx: 256, cy: 252, s: 1 }],
    blush: ['genBlush', { cx: 256, cy: 240, gap: 152, s: 1.05 }]
  },
  boy: {
    backHair: ['genHairShort', { cx: 256, cy: 186 }],
    body: ['genBodyHuman', { cx: 256, yTop: 292, legY: 400 }],
    armLeft: ['genArm', { x: 214, y: 306, side: -1 }],
    armRight: ['genArm', { x: 298, y: 306, side: 1 }],
    head: ['genHeadHuman', { cx: 256, cy: 198, rx: 102 }],
    bangs: ['genBangsShort', { cx: 256, cy: 138 }],
    accessory: ['genAccHair', { x: 330, y: 118 }],
    eyes: ['genEyes', { cx: 256, cy: 200, gap: 80, s: 1.1 }],
    brows: ['genBrows', { cx: 256, cy: 158, gap: 84, s: 1.05 }],
    mouth: ['genMouth', { cx: 256, cy: 250, s: 1 }],
    blush: ['genBlush', { cx: 256, cy: 238, gap: 148, s: 1 }]
  },
  fox: {
    tail: ['genTail', { x: 322, y: 404, dir: 1, s: 1.08 }],
    body: ['genBodyQuad', { cx: 256, cy: 372, rx: 92, pawY: 424 }],
    chestFur: ['genChestFur', { cx: 256, cy: 330, s: 1 }],
    ears: ['genEars', { cx: 256, cy: 134, spread: 152, s: 1.05 }],
    head: ['genHeadQuad', { cx: 256, cy: 205, rx: 118, ryT: 100, ryB: 96 }],
    snout: ['genSnout', { cx: 256, cy: 254, s: 1 }],
    eyes: ['genEyes', { cx: 256, cy: 198, gap: 82, s: 1.05 }],
    brows: ['genBrows', { cx: 256, cy: 156, gap: 86, s: 1 }],
    mouth: ['genMouth', { cx: 256, cy: 262, s: 0.95 }],
    blush: ['genBlush', { cx: 256, cy: 240, gap: 168, s: 1 }]
  },
  cat: {
    tail: ['genTail', { x: 316, y: 408, dir: 1, s: 1 }],
    body: ['genBodyQuad', { cx: 256, cy: 372, rx: 90, pawY: 424 }],
    ears: ['genEars', { cx: 256, cy: 132, spread: 146, s: 1 }],
    head: ['genHeadQuad', { cx: 256, cy: 204, rx: 116, ryT: 98, ryB: 94 }],
    accessory: ['genAccNeck', { cx: 256, y: 290 }],
    eyes: ['genEyes', { cx: 256, cy: 196, gap: 78, s: 1.1 }],
    brows: ['genBrows', { cx: 256, cy: 154, gap: 82, s: 0.95 }],
    mouth: ['genMouth', { cx: 256, cy: 254, s: 1 }],
    whiskers: ['genWhiskers', { cx: 256, cy: 250, s: 1 }],
    blush: ['genBlush', { cx: 256, cy: 238, gap: 158, s: 1 }]
  },
  dog: {
    tail: ['genTail', { x: 320, y: 402, dir: 1, s: 1 }],
    body: ['genBodyQuad', { cx: 256, cy: 372, rx: 94, pawY: 424 }],
    ears: ['genEars', { cx: 256, cy: 146, spread: 186, s: 1.1 }],
    head: ['genHeadQuad', { cx: 256, cy: 205, rx: 118, ryT: 100, ryB: 96 }],
    spots: ['genSpots', { cx: 256, cy: 190, s: 1 }],
    snout: ['genSnout', { cx: 256, cy: 256, s: 1 }],
    eyes: ['genEyes', { cx: 256, cy: 196, gap: 84, s: 1.08 }],
    brows: ['genBrows', { cx: 256, cy: 152, gap: 88, s: 1 }],
    mouth: ['genMouth', { cx: 256, cy: 266, s: 1.05 }],
    tongue: ['genTongue', { cx: 256, cy: 278, s: 1 }],
    blush: ['genBlush', { cx: 256, cy: 240, gap: 172, s: 1 }]
  },
  bird: {
    tail: ['genTail', { x: 298, y: 398, dir: 1, s: 1 }],
    feet: ['genFeet', { cx: 256, y: 404, s: 1 }],
    body: ['genBodyBird', { cx: 256, cy: 336, rx: 96 }],
    wingLeft: ['genWing', { x: 180, y: 300, side: -1, s: 1 }],
    wingRight: ['genWing', { x: 332, y: 300, side: 1, s: 1 }],
    head: ['genHeadBird', { cx: 256, cy: 180, r: 90 }],
    crest: ['genCrest', { cx: 256, y: 116, s: 1 }],
    beak: ['genBeak', { cx: 256, cy: 212, s: 1 }],
    eyes: ['genEyes', { cx: 256, cy: 170, gap: 64, s: 1.02 }],
    brows: ['genBrows', { cx: 256, cy: 136, gap: 66, s: 0.9 }],
    blush: ['genBlush', { cx: 256, cy: 204, gap: 128, s: 0.95 }]
  }
};

/** Добавляем к каждой части 20 сгенерированных вариантов */
for (const ch of [human, boy, fox, cat, dog, bird]) {
  const genMap = GEN[ch.id] || {};
  for (const part of ch.parts) {
    const spec = genMap[part.id];
    if (!spec) continue;
    const [fnName, geo] = spec;
    const gen = VG[fnName];
    if (!gen) {
      console.warn(`Generator ${fnName} not found for ${ch.id}.${part.id}`);
      continue;
    }
    part.variants = [...part.variants, ...gen(geo)];
  }
}

export const CHARACTERS = [human, boy, fox, cat, dog, bird];

export function getCharacter(id) {
  return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
}
