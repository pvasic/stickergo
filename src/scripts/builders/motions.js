/**
 * motions.js — пресеты движений частей персонажа.
 *
 * Каждый пресет — чистая функция: (t, {amp, speed, phase}) → трансформация
 * { rot (град), dx, dy (пиксели 512-пространства), sx, sy (масштаб), opacity }.
 *
 * Все движения периодичны с периодом, кратным LOOP_DURATION, —
 * это даёт бесшовную зацикленную анимацию и в превью, и в TGS.
 */

export const LOOP_DURATION = 2; // секунды — длительность цикла стикера

const TAU = Math.PI * 2;

/** Квантование скорости: частота кратна 0.5 Гц → бесшовный цикл на 2 с */
function freq(speed) {
  const f = Math.round((speed ?? 1) * 2) / 2;
  return Math.max(0.5, f);
}

const id = () => ({ rot: 0, dx: 0, dy: 0, sx: 1, sy: 1, opacity: 1 });

export const MOTIONS = {
  none: () => id(),

  /** Лёгкое покачивание всего тела */
  idle: (t, p = {}) => {
    const a = p.amp ?? 1;
    const w = TAU * freq(p.speed ?? 0.5) * t + (p.phase || 0);
    return { ...id(), rot: Math.sin(w) * 2.2 * a, dy: Math.sin(w * 2) * 2 * a };
  },

  /** Моргание (для глаз): быстрые сжатия по вертикали */
  blink: (t, p = {}) => {
    const a = p.amp ?? 1;
    const period = 1 / freq(p.speed ?? 1); // ≤ 2 с
    const u = ((t + (p.phase || 0)) % period) / period; // 0..1
    // короткий «хлопок» в начале периода
    let sy = 1;
    if (u < 0.09) {
      const k = u / 0.09; // 0..1..0 треугольник
      const tri = k < 0.5 ? k * 2 : (1 - k) * 2;
      sy = 1 - tri * 0.92 * a;
    } else if (u < 0.28 && a > 0.7) {
      // иногда двойное моргание
      const k = (u - 0.16) / 0.12;
      if (k > 0 && k < 1) {
        const tri = k < 0.5 ? k * 2 : (1 - k) * 2;
        sy = 1 - tri * 0.75 * a;
      }
    }
    return { ...id(), sy: Math.max(0.05, sy) };
  },

  /** Раскачивание (уши, хохолок, серьги) */
  sway: (t, p = {}) => {
    const a = p.amp ?? 1;
    const w = TAU * freq(p.speed ?? 1) * t + (p.phase || 0);
    return { ...id(), rot: Math.sin(w) * 10 * a };
  },

  /** Махание (рука): размашистое вращение */
  wave: (t, p = {}) => {
    const a = p.amp ?? 1;
    const w = TAU * freq(p.speed ?? 2) * t + (p.phase || 0);
    return { ...id(), rot: -18 * a + Math.sin(w) * 32 * a };
  },

  /** Виляние (хвост): быстро и весело */
  wag: (t, p = {}) => {
    const a = p.amp ?? 1;
    const w = TAU * freq(p.speed ?? 2.5) * t + (p.phase || 0);
    return { ...id(), rot: Math.sin(w) * 18 * a + Math.sin(w * 2) * 4 * a };
  },

  /** Пружинка: подскоки со сквошем при приземлении */
  bounce: (t, p = {}) => {
    const a = p.amp ?? 1;
    const w = TAU * freq(p.speed ?? 1.5) * t + (p.phase || 0);
    const s = Math.sin(w);
    const h = Math.abs(s); // высота подскока
    const land = Math.max(0, Math.cos(w)); // фаза приземления (сквош)
    return {
      ...id(),
      dy: -h * 14 * a,
      sx: 1 + land * land * 0.12 * a,
      sy: 1 - land * land * 0.12 * a
    };
  },

  /** Кивки (голова) */
  nod: (t, p = {}) => {
    const a = p.amp ?? 1;
    const w = TAU * freq(p.speed ?? 1) * t + (p.phase || 0);
    return { ...id(), dy: Math.sin(w) * 6 * a, rot: Math.sin(w) * 4 * a };
  },

  /** Взмахи крыльями: большие амплитуды */
  flap: (t, p = {}) => {
    const a = p.amp ?? 1;
    const w = TAU * freq(p.speed ?? 3) * t + (p.phase || 0);
    const s = Math.sin(w);
    return { ...id(), rot: s * 38 * a, dy: -Math.abs(s) * 4 * a, sy: 1 - Math.abs(s) * 0.12 * a };
  },

  /** Подёргивание (уши кота): резко, но строго периодично */
  twitch: (t, p = {}) => {
    const a = p.amp ?? 1;
    const w = TAU * freq(p.speed ?? 1) * t + (p.phase || 0);
    const spike = Math.pow(Math.max(0, Math.sin(w)), 12);
    const quick = Math.sin(w * 4) * Math.pow(Math.max(0, Math.sin(w)), 3);
    return { ...id(), rot: (spike * 14 + quick * 5) * a };
  },

  /** Прыжки (весь персонаж/лапы) */
  hop: (t, p = {}) => {
    const a = p.amp ?? 1;
    const w = TAU * freq(p.speed ?? 1) * t + (p.phase || 0);
    const s = Math.max(0, Math.sin(w)); // прыжок только в положительной полуволне
    const ground = s < 0.06 ? 1 : 0; // приземление — сквош
    return {
      ...id(),
      dy: -s * 22 * a,
      sx: ground ? 1 + 0.14 * a : 1 - s * 0.04 * a,
      sy: ground ? 1 - 0.14 * a : 1 + s * 0.04 * a
    };
  },

  /** Вихляние: поворот + горизонтальное смещение */
  wiggle: (t, p = {}) => {
    const a = p.amp ?? 1;
    const w = TAU * freq(p.speed ?? 1.5) * t + (p.phase || 0);
    return { ...id(), rot: Math.sin(w) * 9 * a, dx: Math.sin(w * 2) * 4 * a };
  },

  /** Дыхание: мягкий масштаб */
  breathe: (t, p = {}) => {
    const a = p.amp ?? 1;
    const w = TAU * freq(p.speed ?? 1) * t + (p.phase || 0);
    return { ...id(), sy: 1 + Math.sin(w) * 0.035 * a, sx: 1 - Math.sin(w) * 0.02 * a };
  },

  /** Мерцание (румянец, блёстки): прозрачность + пульс */
  sparkle: (t, p = {}) => {
    const a = p.amp ?? 1;
    const w = TAU * freq(p.speed ?? 2) * t + (p.phase || 0);
    return { ...id(), opacity: 1 - (0.35 + 0.2 * Math.sin(w * 2)) * a, sx: 1 + Math.sin(w) * 0.08 * a, sy: 1 + Math.sin(w) * 0.08 * a };
  },

  /** Наклон головы (милый «таилт») */
  tilt: (t, p = {}) => {
    const a = p.amp ?? 1;
    const w = TAU * freq(p.speed ?? 0.5) * t + (p.phase || 0);
    const s = Math.sin(w);
    return { ...id(), rot: s * 9 * a, dx: s * 5 * a, dy: Math.abs(s) * -2 * a };
  }
};

export const MOTION_IDS = Object.keys(MOTIONS);

/** Вычислить трансформацию части в момент t */
export function computeMotion(motionType, t, params = {}) {
  const fn = MOTIONS[motionType] || MOTIONS.none;
  return fn(t, params);
}
