import { describe, it, expect } from 'vitest';
import {
  ellipse, circle, egg, blob, poly, roundedPoly, arc, star, heart,
  translatePath, scalePath, rotatePath, mirrorPath
} from '../src/scripts/builders/shapeLib.js';

const finite = (p) =>
  [...p.v, ...p.i, ...p.o].every((pt) => pt.length === 2 && pt.every(Number.isFinite));

describe('shapeLib: базовые формы', () => {
  it('ellipse — 4 вершины, замкнут, конечные координаты', () => {
    const p = ellipse(100, 100, 50, 30);
    expect(p.v).toHaveLength(4);
    expect(p.c).toBe(true);
    expect(finite(p)).toBe(true);
    // вершины на осях эллипса
    expect(p.v[0]).toEqual([100, 70]);
    expect(p.v[1]).toEqual([150, 100]);
  });

  it('circle — частный случай ellipse', () => {
    const p = circle(0, 0, 10);
    expect(p.v[1][0]).toBeCloseTo(10);
  });

  it('egg — асимметричный эллипс', () => {
    const p = egg(256, 200, 100, 90, 70);
    expect(p.v[0][1]).toBeCloseTo(110); // cy - ryTop
    expect(p.v[2][1]).toBeCloseTo(270); // cy + ryBottom
  });

  it('blob — проходит через все точки', () => {
    const pts = [[0, 0], [10, 0], [10, 10], [0, 10]];
    const p = blob(pts, 1, true);
    expect(p.v).toHaveLength(4);
    expect(p.v[2]).toEqual([10, 10]);
    expect(finite(p)).toBe(true);
  });

  it('poly — прямолинейные сегменты (нулевые тангенсы)', () => {
    const p = poly([[0, 0], [5, 5], [10, 0]], true);
    expect(p.i.every((d) => d[0] === 0 && d[1] === 0)).toBe(true);
    expect(p.o.every((d) => d[0] === 0 && d[1] === 0)).toBe(true);
  });

  it('roundedPoly — удваивает вершины (A/B на угол)', () => {
    const p = roundedPoly([[0, 0], [100, 0], [100, 100]], 10);
    expect(p.v.length).toBe(6);
    expect(finite(p)).toBe(true);
  });

  it('arc — открытый путь', () => {
    const p = arc(0, 0, 10, 0, Math.PI);
    expect(p.c).toBe(false);
    expect(finite(p)).toBe(true);
  });

  it('star и heart — конечные замкнутые пути', () => {
    expect(finite(star(0, 0, 20, 9, 5))).toBe(true);
    expect(heart(0, 0, 20).c).toBe(true);
  });
});

describe('shapeLib: трансформации', () => {
  it('translatePath сдвигает только вершины', () => {
    const p = translatePath(circle(0, 0, 10), 5, 7);
    expect(p.v[0][0]).toBeCloseTo(5);
    expect(p.v[0][1]).toBeCloseTo(-3); // 0-10+7
  });

  it('scalePath масштабирует вершины и тангенсы', () => {
    const p = scalePath(circle(0, 0, 10), 2, 2, 0, 0);
    expect(p.v[1][0]).toBeCloseTo(20);
  });

  it('rotatePath на 90° поворачивает вершину', () => {
    const p = rotatePath(poly([[10, 0]]), 90, 0, 0);
    expect(p.v[0][0]).toBeCloseTo(0);
    expect(p.v[0][1]).toBeCloseTo(10);
  });

  it('mirrorPath отражает относительно оси X', () => {
    const p = mirrorPath(poly([[10, 5], [20, 5]]), 15);
    expect(p.v[0][0]).toBeCloseTo(20);
    expect(p.v[1][0]).toBeCloseTo(10);
  });
});
