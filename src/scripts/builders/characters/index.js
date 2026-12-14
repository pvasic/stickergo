/**
 * characters/index.js — реестр всех персонажей.
 */
import { human } from './human.js';
import { fox } from './fox.js';
import { cat } from './cat.js';
import { dog } from './dog.js';
import { bird } from './bird.js';

export const CHARACTERS = [human, fox, cat, dog, bird];

export function getCharacter(id) {
  return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
}
