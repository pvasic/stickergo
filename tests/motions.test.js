import { describe, it, expect } from 'vitest';
import { MOTIONS, MOTION_IDS, LOOP_DURATION, computeMotion } from '../src/scripts/builders/motions.js';

const PROPS = ['rot', 'dx', 'dy', 'sx', 'sy', 'opacity'];

describe('motions: структура', () => {
  it('все пресеты возвращают полный набор свойств', () => {
    for (const id of MOTION_IDS) {
      const tr = MOTIONS[id](0.5, { amp: 1, speed: 1 });
      for (const p of PROPS) {
        expect(tr[p], `${id}.${p}`).toBeTypeOf('number');
        expect(Number.isFinite(tr[p]), `${id}.${p} finite`).toBe(true);
      }
    }
  });

  it('none — идентичная трансформация', () => {
    const tr = computeMotion('none', 1.23);
    expect(tr).toEqual({ rot: 0, dx: 0, dy: 0, sx: 1, sy: 1, opacity: 1 });
  });

  it('неизвестное движение деградирует до none', () => {
    expect(computeMotion('unknown-motion', 1)).toEqual(computeMotion('none', 1));
  });
});

describe('motions: бесшовный цикл 2 с', () => {
  it('t=0 и t=LOOP_DURATION совпадают для всех пресетов, амплитуд и скоростей', () => {
    for (const id of MOTION_IDS) {
      for (const amp of [0, 0.5, 1, 1.5]) {
        for (const speed of [0.5, 1, 1.5, 2, 2.5, 3]) {
          for (const phase of [0, Math.PI, 2.1]) {
            const a = computeMotion(id, 0, { amp, speed, phase });
            const b = computeMotion(id, LOOP_DURATION, { amp, speed, phase });
            for (const p of PROPS) {
              expect(Math.abs(a[p] - b[p]), `${id} amp=${amp} speed=${speed} phase=${phase} prop=${p}`)
                .toBeLessThan(1e-6);
            }
          }
        }
      }
    }
  });
});

describe('motions: поведение', () => {
  it('blink сжимает глаза по Y', () => {
    let minSy = 1;
    for (let t = 0; t < 1; t += 0.005) {
      minSy = Math.min(minSy, computeMotion('blink', t, { amp: 1, speed: 1 }).sy);
    }
    expect(minSy).toBeLessThan(0.2);
  });

  it('wag отклоняет хвост в обе стороны', () => {
    let maxRot = -Infinity;
    let minRot = Infinity;
    for (let t = 0; t < 2; t += 0.01) {
      const r = computeMotion('wag', t, { amp: 1, speed: 1 }).rot;
      maxRot = Math.max(maxRot, r);
      minRot = Math.min(minRot, r);
    }
    expect(maxRot).toBeGreaterThan(5);
    expect(minRot).toBeLessThan(-5);
  });

  it('bounce поднимает часть (dy < 0)', () => {
    let minDy = 0;
    for (let t = 0; t < 2; t += 0.01) {
      minDy = Math.min(minDy, computeMotion('bounce', t, { amp: 1, speed: 1 }).dy);
    }
    expect(minDy).toBeLessThan(-5);
  });

  it('sparkle уменьшает прозрачность', () => {
    let minO = 1;
    for (let t = 0; t < 2; t += 0.01) {
      minO = Math.min(minO, computeMotion('sparkle', t, { amp: 1, speed: 1 }).opacity);
    }
    expect(minO).toBeLessThan(0.8);
    expect(minO).toBeGreaterThan(0);
  });

  it('амплитуда 0 — почти нет движения', () => {
    const tr = computeMotion('sway', 0.37, { amp: 0, speed: 1 });
    expect(Math.abs(tr.rot)).toBeLessThan(1e-9);
  });
});
