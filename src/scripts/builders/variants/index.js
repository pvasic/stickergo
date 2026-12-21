/**
 * variants/index.js — фасад генераторов дополнительных шаблонов.
 * Каждый генератор возвращает 20 вариантов { id, nameKey, shapes }
 * к 3 «рукотворным» базовым шаблонам каждой части.
 */
export { GEN_COUNT } from './face.js';
export {
  genEyes, genBrows, genMouth, genBlush,
  genWhiskers, genTongue, genSnout, genSpots
} from './face.js';
export {
  genEars, genTail, genHeadQuad, genBodyQuad,
  genChestFur, genWing, genCrest, genBeak, genFeet
} from './animal.js';
export {
  genHeadHuman, genBodyHuman, genArm,
  genBackHairLong, genHairShort, genBangsLong, genBangsShort,
  genAccHair, genAccNeck, genHeadBird, genBodyBird
} from './human.js';
