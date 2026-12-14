/**
 * shapeLib.js — библиотека векторных форм в Lottie-совместимом формате.
 *
 * Форма пути: { v: [[x,y],...], i: [[dx,dy],...], o: [[dx,dy],...], c: bool }
 * где i/o — управляющие точки БЕЗЬЕ относительно своей вершины (как в Lottie).
 *
 * Стилизованная фигура: { path, fill, stroke, strokeWidth, opacity }
 * fill/stroke — либо роль палитры ('main','ink',...), либо '#hex'.
 */

const KAPPA = 0.5522847498;

/* ================= Базовые формы ================= */

/** Эллипс (4 безье-сегмента) */
export function ellipse(cx, cy, rx, ry) {
  const kx = rx * KAPPA;
  const ky = ry * KAPPA;
  return {
    v: [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]],
    i: [[-kx, 0], [0, -ky], [kx, 0], [0, ky]],
    o: [[kx, 0], [0, ky], [-kx, 0], [0, -ky]],
    c: true
  };
}

export function circle(cx, cy, r) {
  return ellipse(cx, cy, r, r);
}

/** «Яйцо» — эллипс с разной верхней/нижней частью (голова, тело) */
export function egg(cx, cy, rx, ryTop, ryBottom) {
  const kx = rx * KAPPA;
  return {
    v: [[cx, cy - ryTop], [cx + rx, cy], [cx, cy + ryBottom], [cx - rx, cy]],
    i: [[-kx, 0], [0, -ryTop * KAPPA], [kx, 0], [0, ryBottom * KAPPA]],
    o: [[kx, 0], [0, ryBottom * KAPPA], [-kx, 0], [0, -ryTop * KAPPA]],
    c: true
  };
}

/** Гладкая замкнутая кривая через точки (Catmull-Rom → Безье) */
export function blob(points, tension = 1, closed = true) {
  const n = points.length;
  const v = [];
  const i = [];
  const o = [];

  const at = (k) => points[closed ? ((k % n) + n) % n : Math.min(Math.max(k, 0), n - 1)];

  for (let k = 0; k < n; k++) {
    const prev = at(k - 1);
    const cur = at(k);
    const next = at(k + 1);

    v.push([cur[0], cur[1]]);

    if (closed || k < n - 1) {
      o.push([((next[0] - prev[0]) / 6) * tension, ((next[1] - prev[1]) / 6) * tension]);
    } else {
      o.push([0, 0]);
    }
    if (closed || k > 0) {
      // входящий тангенс: (P_{k-1} - P_{k+1})/6 * t
      i.push([((prev[0] - next[0]) / 6) * tension, ((prev[1] - next[1]) / 6) * tension]);
    } else {
      i.push([0, 0]);
    }
  }
  return { v, i, o, c: closed };
}

/** Полигон с прямолинейными сегментами */
export function poly(points, closed = true) {
  return {
    v: points.map((p) => [p[0], p[1]]),
    i: points.map(() => [0, 0]),
    o: points.map(() => [0, 0]),
    c: closed
  };
}

/** Полигон со скруглёнными углами (уши, лапы) */
export function roundedPoly(points, r, closed = true) {
  const n = points.length;
  const v = [];
  const i = [];
  const o = [];

  for (let k = 0; k < n; k++) {
    if (!closed && (k === 0 || k === n - 1)) {
      v.push([points[k][0], points[k][1]]);
      i.push([0, 0]);
      o.push([0, 0]);
      continue;
    }
    const prev = points[(k - 1 + n) % n];
    const cur = points[k];
    const next = points[(k + 1) % n];

    let din = [cur[0] - prev[0], cur[1] - prev[1]];
    let dout = [next[0] - cur[0], next[1] - cur[1]];
    const lin = Math.hypot(...din) || 1;
    const lout = Math.hypot(...dout) || 1;
    const rr = Math.min(r, lin / 2, lout / 2);
    din = [din[0] / lin, din[1] / lin];
    dout = [dout[0] / lout, dout[1] / lout];

    const A = [cur[0] - din[0] * rr, cur[1] - din[1] * rr];
    const B = [cur[0] + dout[0] * rr, cur[1] + dout[1] * rr];

    v.push(A);
    i.push([0, 0]);
    o.push([(cur[0] - A[0]) * (2 / 3), (cur[1] - A[1]) * (2 / 3)]);

    v.push(B);
    i.push([(cur[0] - B[0]) * (2 / 3), (cur[1] - B[1]) * (2 / 3)]);
    o.push([0, 0]);
  }
  return { v, i, o, c: closed };
}

/** Дуга (открытый путь — для улыбок, бровей, линий) */
export function arc(cx, cy, r, a0, a1) {
  const span = a1 - a0;
  const segs = Math.max(1, Math.ceil(Math.abs(span) / (Math.PI / 2)));
  const step = span / segs;
  const v = [];
  const i = [];
  const o = [];

  for (let s = 0; s <= segs; s++) {
    const a = a0 + step * s;
    const px = cx + r * Math.cos(a);
    const py = cy + r * Math.sin(a);
    const k = (4 / 3) * Math.tan(step / 4) * r;
    // касательная в точке (направление зависит от sign шага)
    const tx = -Math.sin(a) * Math.sign(step || 1);
    const ty = Math.cos(a) * Math.sign(step || 1);
    v.push([px, py]);
    o.push([tx * k, ty * k]);
    i.push([-tx * k, -ty * k]);
  }
  return { v, i, o, c: false };
}

/** Звезда (для бликов и аксессуаров) */
export function star(cx, cy, R, r, n = 5, rot = -Math.PI / 2) {
  const pts = [];
  for (let k = 0; k < n * 2; k++) {
    const rad = k % 2 === 0 ? R : r;
    const a = rot + (Math.PI * k) / n;
    pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]);
  }
  return blob(pts, 0.35, true);
}

/** Сердечко */
export function heart(cx, cy, s) {
  return blob(
    [
      [cx, cy - s * 0.25],
      [cx + s * 0.5, cy - s * 0.42],
      [cx + s * 0.52, cy + s * 0.05],
      [cx, cy + s * 0.55],
      [cx - s * 0.52, cy + s * 0.05],
      [cx - s * 0.5, cy - s * 0.42]
    ],
    1,
    true
  );
}

/* ================= Трансформации путей ================= */

export function translatePath(p, dx, dy) {
  return { ...p, v: p.v.map(([x, y]) => [x + dx, y + dy]) };
}

export function scalePath(p, sx, sy, cx = 0, cy = 0) {
  return {
    ...p,
    v: p.v.map(([x, y]) => [cx + (x - cx) * sx, cy + (y - cy) * sy]),
    i: p.i.map(([x, y]) => [x * sx, y * sy]),
    o: p.o.map(([x, y]) => [x * sx, y * sy])
  };
}

export function rotatePath(p, angDeg, cx = 0, cy = 0) {
  const a = (angDeg * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const rot = ([x, y], base) => {
    const dx = x - (base ? base[0] : 0);
    const dy = y - (base ? base[1] : 0);
    return [base ? base[0] + dx * cos - dy * sin : dx * cos - dy * sin,
            base ? base[1] + dx * sin + dy * cos : dx * sin + dy * cos];
  };
  return {
    ...p,
    v: p.v.map((pt) => rot(pt, [cx, cy])),
    i: p.i.map((d) => rot(d)),
    o: p.o.map((d) => rot(d))
  };
}

export function mirrorPath(p, axisX) {
  return {
    ...p,
    v: p.v.map(([x, y]) => [2 * axisX - x, y]),
    i: p.i.map(([x, y]) => [-x, y]),
    o: p.o.map(([x, y]) => [-x, y])
  };
}

/* ================= Стилизованные фигуры ================= */

/** Фигура с заливкой и обводкой */
export function shape(path, { fill = null, stroke = null, strokeWidth = 8, opacity = 1 } = {}) {
  return { path, fill, stroke, strokeWidth, opacity };
}

/* ================= Рендер в Canvas ================= */

export function tracePath(target, p) {
  const n = p.v.length;
  target.moveTo(p.v[0][0], p.v[0][1]);
  const last = p.c ? n : n - 1;
  for (let k = 0; k < last; k++) {
    const next = (k + 1) % n;
    target.bezierCurveTo(
      p.v[k][0] + p.o[k][0], p.v[k][1] + p.o[k][1],
      p.v[next][0] + p.i[next][0], p.v[next][1] + p.i[next][1],
      p.v[next][0], p.v[next][1]
    );
  }
  if (p.c) target.closePath();
}

export function drawShape(ctx, s, resolveColor) {
  const path2d = new Path2D();
  tracePath(path2d, s.path);

  ctx.globalAlpha = s.opacity ?? 1;
  if (s.fill) {
    ctx.fillStyle = resolveColor(s.fill);
    ctx.fill(path2d);
  }
  if (s.stroke) {
    ctx.strokeStyle = resolveColor(s.stroke);
    ctx.lineWidth = s.strokeWidth || 6;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke(path2d);
  }
  ctx.globalAlpha = 1;
}
