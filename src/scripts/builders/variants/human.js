/**
 * variants/human.js — генераторы дополнительных шаблонов для человека и птицы
 * (головы, тела, руки, волосы, чёлки, аксессуары).
 */
import {
  ellipse, circle, egg, blob, poly, roundedPoly, arc, star, heart,
  mirrorPath, scalePath, rotatePath, shape
} from '../shapeLib.js';
import { wrap } from './face.js';
import { makeLegs } from '../partMakers.js';

const INK = 'ink';

/* ==========================================================================
   ГОЛОВА ЧЕЛОВЕКА  g = {cx, cy, rx}
   ========================================================================== */
export function genHeadHuman(g) {
  const { cx, cy, rx } = g;
  const out = [];
  const SKIN = 'skin';
  const head = (o = {}) => [
    shape(egg(cx, cy, o.rx ?? rx, o.ryT ?? 96, o.ryB ?? 92), { fill: SKIN, stroke: INK, strokeWidth: 8 }),
    shape(circle(cx - (o.rx ?? rx) - 4, cy + 14, 13), { fill: SKIN, stroke: INK, strokeWidth: 6 }),
    shape(circle(cx + (o.rx ?? rx) + 4, cy + 14, 13), { fill: SKIN, stroke: INK, strokeWidth: 6 })
  ];
  const noseLine = () => shape(arc(cx + 4, cy + 26, 6, Math.PI * 0.4, Math.PI * 1.1), { stroke: 'line', strokeWidth: 3.4 });

  const recipes = [
    () => head({ rx: rx + 6, ryB: 96 }),                                   // 1 круглое
    () => head({ rx: rx - 8, ryB: 100 }),                                  // 2 вытянутое
    () => [...head(), noseLine()],                                         // 3 с носиком-линией
    () => [...head({ ryB: 84 }), shape(blob([[cx - 22, cy + 78], [cx + 22, cy + 78], [cx, cy + 98]], 1), { fill: SKIN, stroke: INK, strokeWidth: 6 })], // 4 заострённый подбородок
    () => [...head({ rx: rx + 4 }), shape(ellipse(cx - rx * 0.55, cy + 30, 16, 10), { fill: 'blush', opacity: 0.5 }), shape(ellipse(cx + rx * 0.55, cy + 30, 16, 10), { fill: 'blush', opacity: 0.5 })], // 5 щёчки
    () => [...head(), shape(ellipse(cx - 10, cy + 30, 20, 13), { fill: 'blush', opacity: 0.35 }), shape(ellipse(cx + 14, cy + 34, 16, 11), { fill: 'blush', opacity: 0.35 })], // 6 лёгкий румянец
    () => [...head(), ...[-1, 1].flatMap((d) => [[-12, 34], [0, 40], [12, 34]].map(([dx, dy]) => shape(circle(cx + d * rx * 0.6 + dx * 0.4, cy + dy, 2.2), { fill: '#d98e73', opacity: 0.8 })))], // 7 веснушки
    () => head({ rx: rx + 10, ryT: 90, ryB: 88 }),                         // 8 широкое
    () => [...head(), shape(arc(cx, cy - 40, rx * 0.7, Math.PI * 1.2, Math.PI * 1.8), { stroke: 'light', strokeWidth: 6 })], // 9 блик на лбу
    () => [...head({ ryB: 96 }), shape(arc(cx, cy + 60, 26, Math.PI * 0.15, Math.PI * 0.85), { stroke: 'line', strokeWidth: 3.4 })], // 10 линия подбородка
    () => [...head(), noseLine(), shape(arc(cx, cy + 66, 18, Math.PI * 0.2, Math.PI * 0.8), { stroke: 'line', strokeWidth: 3 })], // 11 нос + подбородок
    () => head({ rx: rx - 4, ryT: 102, ryB: 90 }),                         // 12 «яйцо»
    () => [...head({ rx: rx + 2 }), shape(circle(cx - rx - 4, cy + 14, 13), { fill: SKIN, stroke: INK, strokeWidth: 6 }), shape(circle(cx + rx + 4, cy + 14, 13), { fill: SKIN, stroke: INK, strokeWidth: 6 }), shape(circle(cx + rx + 4, cy + 14, 5), { fill: 'accent' })], // 13 серьга
    () => [...head(), shape(blob([[cx - rx + 6, cy - 10], [cx - rx - 16, cy + 6], [cx - rx + 2, cy + 30]], 1), { fill: 'skin', stroke: INK, strokeWidth: 5 }), shape(mirrorPath(blob([[cx - rx + 6, cy - 10], [cx - rx - 16, cy + 6], [cx - rx + 2, cy + 30]], 1), cx), { fill: 'skin', stroke: INK, strokeWidth: 5 })], // 14 мелкие ушки-листики
    () => head({ rx: rx + 4, ryT: 92, ryB: 98 }),                          // 15 «милый овал»
    () => [...head(), shape(star(cx + rx * 0.62, cy - 40, 8, 3.4, 4), { fill: '#ffe08a' })], // 16 блёстка
    () => [...head({ ryT: 90 }), shape(arc(cx, cy - 62, rx * 0.5, Math.PI * 0.1, Math.PI * 0.9), { stroke: 'line', strokeWidth: 3 })], // 17 линия роста волос
    () => [...head(), shape(ellipse(cx, cy + 46, 12, 7), { fill: 'blush', opacity: 0.6 })], // 18 румяный носик
    () => [...head({ rx: rx - 6, ryT: 100, ryB: 88 }), noseLine()],         // 19 узкое с носиком
    () => [...head({ rx: rx + 8, ryT: 92, ryB: 92 }), shape(arc(cx, cy + 74, 34, Math.PI * 0.1, Math.PI * 0.9), { stroke: 'line', strokeWidth: 3 })] // 20 пухлое с двойным подбородком (смешно)
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, 20);
}

/* ==========================================================================
   ТЕЛО ЧЕЛОВЕКА  g = {cx, yTop, legY}
   ========================================================================== */
export function genBodyHuman(g) {
  const { cx, yTop, legY = 432 } = g;
  const out = [];
  const neck = () => shape(roundedPoly([[cx - 16, yTop - 40], [cx + 16, yTop - 40], [cx + 18, yTop + 8], [cx - 18, yTop + 8]], 10), { fill: 'skin', stroke: INK, strokeWidth: 6 });
  const torso = (fill = 'accent') => shape(blob([[cx - 28, yTop], [cx + 28, yTop], [cx + 44, yTop + 70], [cx + 62, yTop + 154], [cx - 62, yTop + 154], [cx - 44, yTop + 70]], 1), { fill, stroke: INK, strokeWidth: 8 });
  const tee = (fill = 'light') => shape(blob([[cx - 34, yTop - 2], [cx + 34, yTop - 2], [cx + 42, yTop + 84], [cx - 42, yTop + 84]], 1), { fill, stroke: INK, strokeWidth: 7 });
  const shorts = (fill = 'accent') => shape(blob([[cx - 40, yTop + 78], [cx + 40, yTop + 78], [cx + 44, yTop + 134], [cx + 8, yTop + 134], [cx + 4, yTop + 100], [cx - 4, yTop + 134], [cx - 44, yTop + 134]], 1), { fill, stroke: INK, strokeWidth: 7 });

  const recipes = [
    () => [neck(), torso(), shape(blob([[cx - 52, yTop + 112], [cx + 52, yTop + 112], [cx + 62, yTop + 154], [cx - 62, yTop + 154]], 1), { fill: 'light', opacity: 0.85 }), ...makeLegs({ cx, y: legY })], // 1 платье с оборкой
    () => [neck(), torso(), shape(arc(cx, yTop + 18, 26, Math.PI * 0.15, Math.PI * 0.85), { stroke: 'light', strokeWidth: 6 }), ...makeLegs({ cx, y: legY })], // 2 платье с воротничком
    () => [neck(), torso(), shape(roundedPoly([[cx - 62, yTop + 138], [cx + 62, yTop + 138], [cx + 62, yTop + 154], [cx - 62, yTop + 154]], 6), { fill: 'accent' }), ...makeLegs({ cx, y: legY })], // 3 платье с каймой
    () => [neck(), tee(), shorts(), ...makeLegs({ cx, y: legY - 14 })],    // 4 футболка + шорты
    () => [neck(), tee('accent'), shape(blob([[cx - 44, yTop + 78], [cx + 44, yTop + 78], [cx + 56, yTop + 140], [cx - 56, yTop + 140]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 }), ...makeLegs({ cx, y: legY - 8 })], // 5 футболка + юбка
    () => [neck(), tee(), shape(poly([[cx - 10, yTop + 4], [cx + 10, yTop + 4], [cx + 6, yTop + 74], [cx - 6, yTop + 74]]), { fill: 'accent', opacity: 0.9 }), shorts(), ...makeLegs({ cx, y: legY - 14 })], // 6 с галстуком
    () => [neck(), shape(blob([[cx - 36, yTop - 6], [cx + 36, yTop - 6], [cx + 44, yTop + 96], [cx - 44, yTop + 96]], 1), { fill: 'accent', stroke: INK, strokeWidth: 8 }), shape(arc(cx, yTop - 8, 30, Math.PI * 1.1, Math.PI * 1.9), { stroke: 'accent', strokeWidth: 12 }), shape(blob([[cx - 16, yTop + 56], [cx + 16, yTop + 56], [cx + 16, yTop + 84], [cx - 16, yTop + 84]], 1), { fill: 'light', stroke: INK, strokeWidth: 4 }), shorts(), ...makeLegs({ cx, y: legY - 14 })], // 7 худи с карманом
    () => [neck(), tee('main'), ...[0, 1, 2].map((k) => shape(roundedPoly([[cx - 42, yTop + 16 + k * 22], [cx + 42, yTop + 16 + k * 22], [cx + 42, yTop + 26 + k * 22], [cx - 42, yTop + 26 + k * 22]], 4), { fill: 'light', opacity: 0.8 })), shorts('main'), ...makeLegs({ cx, y: legY - 14 })], // 8 полосатая футболка
    () => [neck(), shape(blob([[cx - 30, yTop], [cx + 30, yTop], [cx + 38, yTop + 120], [cx - 38, yTop + 120]], 1), { fill: 'main', stroke: INK, strokeWidth: 8 }), shape(roundedPoly([[cx - 38, yTop + 114], [cx + 38, yTop + 114], [cx + 38, yTop + 130], [cx - 38, yTop + 130]], 5), { fill: 'light' }), ...makeLegs({ cx, y: legY - 28 })], // 9 свитер с каймой
    () => [neck(), torso('main'), shape(blob([[cx - 20, yTop + 10], [cx + 20, yTop + 10], [cx + 26, yTop + 150], [cx - 26, yTop + 150]], 1), { fill: 'light', opacity: 0.5 }), ...makeLegs({ cx, y: legY })], // 10 сарафан с полосой
    () => [neck(), tee(), shape(blob([[cx - 30, yTop + 6], [cx + 30, yTop + 6], [cx + 24, yTop + 46], [cx - 24, yTop + 46]], 1), { fill: 'accent', opacity: 0.85 }), shorts(), ...makeLegs({ cx, y: legY - 14 })], // 11 фартук-нагрудник
    () => [neck(), shape(blob([[cx - 30, yTop - 2], [cx + 30, yTop - 2], [cx + 36, yTop + 40], [cx + 52, yTop + 150], [cx - 52, yTop + 150], [cx - 36, yTop + 40]], 1), { fill: 'accent', stroke: INK, strokeWidth: 8 }), shape(poly([[cx - 26, yTop + 4], [cx, yTop + 34], [cx + 26, yTop + 4], [cx, yTop + 18]]), { fill: 'light', stroke: INK, strokeWidth: 4 }), ...makeLegs({ cx, y: legY })], // 12 кимоно-воротник
    () => [neck(), tee('accent'), shape(circle(cx, yTop + 40, 16), { fill: 'light', stroke: INK, strokeWidth: 4 }), shape(star(cx, yTop + 40, 9, 4, 5), { fill: '#ffe08a' }), shorts('accent'), ...makeLegs({ cx, y: legY - 14 })], // 13 с эмблемой-звездой
    () => [neck(), tee(), shape(heart(cx, yTop + 44, 22), { fill: 'blush', stroke: INK, strokeWidth: 4 }), shorts(), ...makeLegs({ cx, y: legY - 14 })], // 14 с сердечком
    () => [neck(), torso(), shape(blob([[cx - 62, yTop + 150], [cx + 62, yTop + 150], [cx + 62, yTop + 158], [cx - 62, yTop + 158]], 1), { fill: INK, opacity: 0.25 }), ...makeLegs({ cx, y: legY })], // 15 платье с тенью подола
    () => [neck(), tee('light'), shape(blob([[cx - 42, yTop + 60], [cx + 42, yTop + 60], [cx + 42, yTop + 84], [cx - 42, yTop + 84]], 1), { fill: 'accent', opacity: 0.9 }), shorts('light'), ...makeLegs({ cx, y: legY - 14 })], // 16 с поясом
    () => [neck(), shape(blob([[cx - 40, yTop - 4], [cx + 40, yTop - 4], [cx + 46, yTop + 130], [cx - 46, yTop + 130]], 1), { fill: 'main', stroke: INK, strokeWidth: 8 }), shape(poly([[cx, yTop + 2], [cx, yTop + 128]], false), { stroke: INK, strokeWidth: 4 }), shape(circle(cx - 8, yTop + 34, 4), { fill: 'light' }), shape(circle(cx - 8, yTop + 64, 4), { fill: 'light' }), shape(circle(cx - 8, yTop + 94, 4), { fill: 'light' }), ...makeLegs({ cx, y: legY - 26 })], // 17 пальто на пуговицах
    () => [neck(), tee(), shape(blob([[cx - 20, yTop + 76], [cx + 20, yTop + 76], [cx + 34, yTop + 140], [cx - 34, yTop + 140]], 1), { fill: 'main', stroke: INK, strokeWidth: 6 }), ...makeLegs({ cx, y: legY - 8 })], // 18 футболка + расклешённая юбка
    () => [neck(), torso('light'), ...[-1, 1].map((d) => shape(blob([[cx + d * 20, yTop + 6], [cx + d * 34, yTop - 6], [cx + d * 40, yTop + 20]], 1), { fill: 'accent', stroke: INK, strokeWidth: 4 })), ...makeLegs({ cx, y: legY })], // 19 с погонами/бантиками на плечах
    () => [neck(), tee('accent'), shape(arc(cx, yTop + 8, 34, Math.PI * 0.15, Math.PI * 0.85), { stroke: 'light', strokeWidth: 10 }), shorts('accent'), ...makeLegs({ cx, y: legY - 14 })] // 20 спортивная дуга
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, 20);
}

/* ==========================================================================
   РУКА  g = {x, y, side}
   ========================================================================== */
export function genArm(g) {
  const { x, y, side } = g;
  const d = side;
  const out = [];

  const armDown = (len = 92, o = {}) => {
    const sh = [shape(blob([[x - 13, y - 6], [x + 13, y - 6], [x + d * 4 + 15, y + len * 0.62], [x + d * 6 + 12, y + len], [x + d * 6 - 12, y + len], [x - d * 2 - 15, y + len * 0.62]], 1), { fill: 'skin', stroke: INK, strokeWidth: 6 })];
    if (o.fist) sh.push(shape(circle(x + d * 6, y + len + 12, 16), { fill: 'skin', stroke: INK, strokeWidth: 6 }), shape(poly([[x + d * 6 - 8, y + len + 10], [x + d * 6 + 8, y + len + 10]], false), { stroke: 'line', strokeWidth: 3 }));
    else sh.push(shape(circle(x + d * 6, y + len + 8, 15), { fill: 'skin', stroke: INK, strokeWidth: 6 }));
    return sh;
  };
  const armRaised = (o = {}) => {
    const hx = x + d * 52, hy = y - 78;
    const sh = [shape(blob([[x - 13, y], [x + 13, y], [hx + 12, hy + 16], [hx + 4, hy - 4], [hx - 16, hy + 10]], 1), { fill: 'skin', stroke: INK, strokeWidth: 6 })];
    if (o.peace) {
      sh.push(shape(circle(hx + d * 4, hy - 6, 15), { fill: 'skin', stroke: INK, strokeWidth: 6 }));
      sh.push(shape(poly([[hx, hy - 16], [hx - 8, hy - 40]], false), { stroke: 'skin', strokeWidth: 9 }));
      sh.push(shape(poly([[hx + 8, hy - 16], [hx + 12, hy - 40]], false), { stroke: 'skin', strokeWidth: 9 }));
      sh.push(shape(poly([[hx, hy - 16], [hx - 8, hy - 40]], false), { stroke: INK, strokeWidth: 3 }));
      sh.push(shape(poly([[hx + 8, hy - 16], [hx + 12, hy - 40]], false), { stroke: INK, strokeWidth: 3 }));
    } else {
      sh.push(shape(circle(hx + d * 4, hy - 6, 17), { fill: 'skin', stroke: INK, strokeWidth: 6 }));
    }
    return sh;
  };
  const sleeve = (fill = 'accent', h = 32) => shape(blob([[x - 17, y - 12], [x + 17, y - 12], [x + 15, y + h], [x - 15, y + h]], 1), { fill, stroke: INK, strokeWidth: 5.5 });

  const recipes = [
    () => [...armDown(), sleeve()],
    () => [...armDown(104), sleeve()],                                      // длинная
    () => [...armDown(72), sleeve()],                                       // короткая
    () => [...armDown(92, { fist: true }), sleeve()],                       // кулачок
    () => [...armDown(), sleeve('main')],                                   // рукав в цвет волос
    () => [...armDown(), sleeve('light', 22)],                              // короткий рукавчик
    () => [...armDown(), sleeve(), shape(roundedPoly([[x - 16, y + 24], [x + 16, y + 24], [x + 15, y + 34], [x - 15, y + 34]], 4), { fill: 'light' })], // манжет
    () => [...armDown(), sleeve(), shape(circle(x + d * 6, y + 60, 6), { fill: 'accent', stroke: INK, strokeWidth: 3 })], // браслет
    () => armRaised(),                                                      // поднята
    () => [...armRaised(), sleeve()],
    () => [...armRaised({ peace: true })],                                  // «пис» (смешно)
    () => { // рука вбок (рука на бедре)
      return [
        shape(blob([[x - 13, y], [x + 13, y], [x + d * 34, y + 34], [x + d * 40, y + 66], [x + d * 22, y + 72], [x + d * 18, y + 40], [x - d * 12, y + 16]], 1), { fill: 'skin', stroke: INK, strokeWidth: 6 }),
        shape(circle(x + d * 32, y + 70, 14), { fill: 'skin', stroke: INK, strokeWidth: 6 }),
        sleeve()
      ];
    },
    () => { // согнута к груди
      return [
        shape(blob([[x - 13, y], [x + 13, y], [x + d * 26, y + 40], [x + d * 8, y + 56], [x - d * 6, y + 40], [x - d * 10, y + 14]], 1), { fill: 'skin', stroke: INK, strokeWidth: 6 }),
        shape(circle(x + d * 14, y + 54, 14), { fill: 'skin', stroke: INK, strokeWidth: 6 }),
        sleeve()
      ];
    },
    () => [...armDown(86), sleeve('accent', 46)],                           // длинный рукав
    () => [...armDown(), sleeve(), shape(roundedPoly([[x - 18, y + 26], [x + 18, y + 26], [x + 16, y + 40], [x - 16, y + 40]], 5), { fill: 'light', stroke: INK, strokeWidth: 3.5 })], // кружевной манжет
    () => [...armDown(92), shape(blob([[x - 13, y - 6], [x + 13, y - 6], [x + 15, y + 20], [x - 15, y + 20]], 1), { fill: 'accent', stroke: INK, strokeWidth: 5.5 }), shape(blob([[x - 15, y + 18], [x + 15, y + 18], [x + 13, y + 30], [x - 13, y + 30]], 1), { fill: 'light', stroke: INK, strokeWidth: 4 })], // двойной рукав
    () => { // машет (поднята и раскрытая ладонь)
      const hx = x + d * 56, hy = y - 70;
      return [
        shape(blob([[x - 13, y], [x + 13, y], [hx + 10, hy + 18], [hx + 2, hy - 2], [hx - 16, hy + 12]], 1), { fill: 'skin', stroke: INK, strokeWidth: 6 }),
        shape(circle(hx + d * 2, hy - 6, 16), { fill: 'skin', stroke: INK, strokeWidth: 6 }),
        ...[-1, 0, 1].map((k) => shape(poly([[hx + d * 2 + k * 7, hy - 16], [hx + d * 2 + k * 9, hy - 30]], false), { stroke: 'skin', strokeWidth: 6 })),
        ...[-1, 0, 1].map((k) => shape(poly([[hx + d * 2 + k * 7, hy - 16], [hx + d * 2 + k * 9, hy - 30]], false), { stroke: INK, strokeWidth: 2 })),
        sleeve()
      ];
    },
    () => [...armDown(96), sleeve('main'), shape(roundedPoly([[x - 15, y + 40], [x + 15, y + 40], [x + 14, y + 50], [x - 14, y + 50]], 4), { fill: 'light', opacity: 0.9 })], // рукав с полоской
    () => [...armDown(80, { fist: true }), sleeve('light', 26)],            // короткая с кулачком
    () => [...armRaised(), sleeve('main', 26)]                              // поднята, короткий рукав
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, 20);
}

/* ==========================================================================
   ЗАДНИЕ ВОЛОСЫ (длинные)  g = {cx, cy}
   ========================================================================== */
export function genBackHairLong(g) {
  const { cx, cy } = g;
  const out = [];
  const cap = (rx = 132, ry = 142) => shape(ellipse(cx, cy - 2, rx, ry), { fill: 'main', stroke: INK, strokeWidth: 8 });
  const strand = (dx, len, w, curl = 0) => blob([
    [cx + dx - w, cy - 30], [cx + dx - w - 10, cy + len * 0.5], [cx + dx - w * 0.4 + curl, cy + len], [cx + dx + w * 0.5, cy + len - 8], [cx + dx + w * 0.4 - curl * 0.5, cy + len * 0.45], [cx + dx + w, cy - 30]
  ], 1);

  const recipes = [
    () => [cap(), shape(strand(-100, 224, 30), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(mirrorPath(strand(-100, 224, 30), cx), { fill: 'main', stroke: INK, strokeWidth: 7 })],
    () => [cap(), shape(strand(-96, 240, 34), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(mirrorPath(strand(-96, 240, 34), cx), { fill: 'main', stroke: INK, strokeWidth: 7 })], // длинные пряди
    () => [cap(), shape(strand(-96, 190, 30, 18), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(mirrorPath(strand(-96, 190, 30, 18), cx), { fill: 'main', stroke: INK, strokeWidth: 7 })], // волнистые
    () => [cap(), shape(strand(-92, 260, 26, -14), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(mirrorPath(strand(-92, 260, 26, -14), cx), { fill: 'main', stroke: INK, strokeWidth: 7 })], // очень длинные
    () => [cap(126, 136), shape(blob([[cx - 128, cy - 40], [cx - 160, cy + 20], [cx - 150, cy + 110], [cx - 116, cy + 96], [cx - 122, cy + 20]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(mirrorPath(blob([[cx - 128, cy - 40], [cx - 160, cy + 20], [cx - 150, cy + 110], [cx - 116, cy + 96], [cx - 122, cy + 20]], 1), cx), { fill: 'main', stroke: INK, strokeWidth: 7 })], // хвосты по бокам
    () => [cap(128, 138), shape(blob([[cx - 120, cy - 70], [cx - 172, cy - 30], [cx - 176, cy + 66], [cx - 138, cy + 96], [cx - 112, cy + 40], [cx - 118, cy - 20]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(mirrorPath(blob([[cx - 120, cy - 70], [cx - 172, cy - 30], [cx - 176, cy + 66], [cx - 138, cy + 96], [cx - 112, cy + 40], [cx - 118, cy - 20]], 1), cx), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(circle(cx - 128, cy - 44, 12), { fill: 'accent', stroke: INK, strokeWidth: 5 }), shape(circle(cx + 128, cy - 44, 12), { fill: 'accent', stroke: INK, strokeWidth: 5 })], // твинтейлы с резиночками
    () => [cap(130, 134), shape(ellipse(cx, cy - 150, 44, 38), { fill: 'main', stroke: INK, strokeWidth: 7 })], // пучок сверху
    () => [cap(130, 134), shape(circle(cx - 108, cy - 96, 30), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(circle(cx + 108, cy - 96, 30), { fill: 'main', stroke: INK, strokeWidth: 7 })], // два пучка (оданго)
    () => [cap(126, 132), shape(blob([[cx - 40, cy - 138], [cx + 40, cy - 138], [cx + 52, cy - 40], [cx + 30, cy + 60], [cx - 30, cy + 60], [cx - 52, cy - 40]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 })], // высокий хвост сзади
    () => [cap(136, 146)],                                                   // просто объёмные
    () => [cap(124, 130), shape(strand(-104, 150, 24), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(mirrorPath(strand(-104, 150, 24), cx), { fill: 'main', stroke: INK, strokeWidth: 7 })], // каре-удлинение
    () => [cap(), shape(blob([[cx - 110, cy + 60], [cx - 130, cy + 140], [cx - 90, cy + 190], [cx - 70, cy + 140], [cx - 86, cy + 80]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(mirrorPath(blob([[cx - 110, cy + 60], [cx - 130, cy + 140], [cx - 90, cy + 190], [cx - 70, cy + 140], [cx - 86, cy + 80]], 1), cx), { fill: 'main', stroke: INK, strokeWidth: 7 })], // локоны-«бананы»
    () => [cap(130, 138), shape(strand(-98, 230, 32), { fill: 'accent', stroke: INK, strokeWidth: 7 }), shape(mirrorPath(strand(-98, 230, 32), cx), { fill: 'accent', stroke: INK, strokeWidth: 7 })], // цветные пряди
    () => [cap(), shape(blob([[cx - 132, cy - 20], [cx - 150, cy + 60], [cx - 140, cy + 130], [cx - 100, cy + 150], [cx - 108, cy + 60], [cx - 112, cy - 10]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(mirrorPath(blob([[cx - 132, cy - 20], [cx - 150, cy + 60], [cx - 140, cy + 130], [cx - 100, cy + 150], [cx - 108, cy + 60], [cx - 112, cy - 10]], 1), cx), { fill: 'main', stroke: INK, strokeWidth: 7 })], // с подкрученными концами
    () => [cap(128, 140), ...[-1, 0, 1].map((k) => shape(circle(cx + k * 60, cy + 150, 24), { fill: 'main', stroke: INK, strokeWidth: 6 }))], // кудряшки внизу
    () => [cap(122, 128), shape(blob([[cx - 96, cy - 60], [cx - 150, cy + 10], [cx - 160, cy + 130], [cx - 120, cy + 160], [cx - 104, cy + 60], [cx - 100, cy - 10]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(mirrorPath(blob([[cx - 96, cy - 60], [cx - 150, cy + 10], [cx - 160, cy + 130], [cx - 120, cy + 160], [cx - 104, cy + 60], [cx - 100, cy - 10]], 1), cx), { fill: 'main', stroke: INK, strokeWidth: 7 })], // супер-объём
    () => [cap(130, 136), shape(blob([[cx - 120, cy + 40], [cx - 132, cy + 130], [cx - 96, cy + 170], [cx - 84, cy + 120], [cx - 100, cy + 60]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 })], // коса на одну сторону
    () => [cap(134, 140), shape(arc(cx, cy - 10, 122, Math.PI * 1.15, Math.PI * 1.85), { stroke: 'light', strokeWidth: 7 })], // блик-дуга
    () => [cap(130, 134), shape(star(cx + 96, cy + 120, 12, 5, 5), { fill: '#ffe08a', stroke: INK, strokeWidth: 3.5 }), shape(star(cx - 104, cy + 90, 8, 3.4, 5), { fill: '#ffe08a', stroke: INK, strokeWidth: 3 })], // со звёздочками в волосах
    () => [cap(126, 132), shape(strand(-100, 210, 30), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(mirrorPath(strand(-100, 210, 30), cx), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(arc(cx - 100, cy + 120, 26, 0, Math.PI * 2), { stroke: 'accent', strokeWidth: 6 }), shape(arc(cx + 100, cy + 120, 26, 0, Math.PI * 2), { stroke: 'accent', strokeWidth: 6 })] // с кольцами-резинками
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, 20);
}

/* ==========================================================================
   КОРОТКИЕ ВОЛОСЫ (мальчик)  g = {cx, cy}
   ========================================================================== */
export function genHairShort(g) {
  const { cx, cy } = g;
  const out = [];
  const cap = (rx = 122, ry = 128) => shape(ellipse(cx, cy - 4, rx, ry), { fill: 'main', stroke: INK, strokeWidth: 8 });
  const spikes = (n, h, w = 22, y0 = -120) => Array.from({ length: n }, (_, k) => {
    const t = n === 1 ? 0.5 : k / (n - 1);
    const px = cx - w * (n - 1) * 0.55 + t * w * (n - 1) * 1.1;
    return shape(poly([[px - w * 0.5, cy + y0 + 16], [px + (t - 0.5) * 10, cy + y0 - h * (1 - Math.abs(t - 0.5) * 0.6)], [px + w * 0.5, cy + y0 + 16]]), { fill: 'main', stroke: INK, strokeWidth: 5.5 });
  });

  const recipes = [
    () => [cap()],
    () => [cap(126, 132)],
    () => [cap(118, 124)],
    () => [cap(), ...spikes(3, 34)],
    () => [cap(), ...spikes(5, 26, 18)],
    () => [cap(124, 130), shape(blob([[cx - 60, cy - 118], [cx - 30, cy - 150], [cx - 6, cy - 122], [cx + 24, cy - 156], [cx + 52, cy - 118], [cx, cy - 100]], 0.7), { fill: 'main', stroke: INK, strokeWidth: 6 })], // рваные пряди
    () => [cap(), shape(blob([[cx - 8, cy - 124], [cx + 6, cy - 172], [cx + 34, cy - 150], [cx + 12, cy - 118]], 1), { fill: 'main', stroke: INK, strokeWidth: 6 })], // ахогэ
    () => [cap(124, 126), shape(blob([[cx - 118, cy - 30], [cx - 132, cy + 20], [cx - 112, cy + 30], [cx - 104, cy - 10]], 1), { fill: 'main', stroke: INK, strokeWidth: 6 }), shape(mirrorPath(blob([[cx - 118, cy - 30], [cx - 132, cy + 20], [cx - 112, cy + 30], [cx - 104, cy - 10]], 1), cx), { fill: 'main', stroke: INK, strokeWidth: 6 })], // с бакенбардами
    () => [cap(), shape(arc(cx, cy - 16, 108, Math.PI * 1.18, Math.PI * 1.82), { stroke: 'light', strokeWidth: 8 })], // с бликом
    () => [cap(120, 122), shape(roundedPoly([[cx - 60, cy - 128], [cx + 60, cy - 128], [cx + 64, cy - 104], [cx - 64, cy - 104]], 8), { fill: 'main', stroke: INK, strokeWidth: 6 })], // «площадка»
    () => [cap(), shape(blob([[cx + 40, cy - 116], [cx + 96, cy - 140], [cx + 104, cy - 96], [cx + 56, cy - 88]], 1), { fill: 'main', stroke: INK, strokeWidth: 6 })], // мини-хвостик сзади-сбоку
    () => [cap(126, 134), ...spikes(4, 20, 20, -124)],
    () => [cap(), shape(blob([[cx - 100, cy - 60], [cx - 60, cy - 100], [cx, cy - 116], [cx + 60, cy - 100], [cx + 100, cy - 60], [cx, cy - 80]], 1), { fill: 'accent', opacity: 0.6 })], // цветная шапочка-слой
    () => [cap(116, 120), shape(circle(cx - 84, cy - 66, 20), { fill: 'main', stroke: INK, strokeWidth: 6 }), shape(circle(cx + 84, cy - 66, 20), { fill: 'main', stroke: INK, strokeWidth: 6 })], // кудряшки по бокам
    () => [cap(), ...spikes(6, 18, 14, -118), shape(circle(cx + 40, cy - 150, 5), { fill: 'main', stroke: INK, strokeWidth: 3 })], // ёжик
    () => [cap(124, 130), shape(blob([[cx - 112, cy - 40], [cx - 90, cy + 10], [cx - 70, cy - 20]], 1), { fill: 'main', stroke: INK, strokeWidth: 6 }), shape(mirrorPath(blob([[cx - 112, cy - 40], [cx - 90, cy + 10], [cx - 70, cy - 20]], 1), cx), { fill: 'main', stroke: INK, strokeWidth: 6 })], // с чёлками-перьями
    () => [cap(), shape(star(cx + 88, cy - 84, 10, 4.4, 5), { fill: '#ffe08a', stroke: INK, strokeWidth: 3.5 })], // со звёздочкой
    () => [cap(128, 124), shape(blob([[cx - 124, cy - 20], [cx - 140, cy + 30], [cx - 116, cy + 44], [cx - 104, cy]], 1), { fill: 'main', stroke: INK, strokeWidth: 6 }), shape(mirrorPath(blob([[cx - 124, cy - 20], [cx - 140, cy + 30], [cx - 116, cy + 44], [cx - 104, cy]], 1), cx), { fill: 'main', stroke: INK, strokeWidth: 6 })], // уши прикрыты
    () => [cap(), shape(arc(cx + 30, cy - 96, 30, Math.PI * 0.9, Math.PI * 1.7), { stroke: 'light', strokeWidth: 6 })], // боковой блик
    () => [cap(124, 128), ...spikes(2, 40, 26, -118)]
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, 20);
}

/* ==========================================================================
   ЧЁЛКА (длинные волосы)  g = {cx, cy}
   ========================================================================== */
export function genBangsLong(g) {
  const { cx, cy } = g;
  const out = [];
  const base = blob([
    [cx - 104, cy + 46], [cx - 98, cy - 18], [cx - 50, cy - 52], [cx, cy - 58], [cx + 50, cy - 52], [cx + 98, cy - 18], [cx + 104, cy + 46]
  ], 1, false);
  const closed = (bottom) => ({
    ...base,
    v: [...base.v, ...bottom],
    i: [...base.i, ...bottom.map(() => [0, 0])],
    o: [...base.o, ...bottom.map(() => [0, 0])],
    c: true
  });

  const recipes = [
    () => [shape(closed([[cx + 80, cy + 12], [cx + 62, cy + 36], [cx + 40, cy + 6], [cx + 18, cy + 34], [cx - 4, cy + 8], [cx - 26, cy + 36], [cx - 48, cy + 8], [cx - 68, cy + 32], [cx - 86, cy + 14]]), { fill: 'main', stroke: INK, strokeWidth: 7 })], // зубчатая
    () => [shape(closed([[cx + 70, cy + 20], [cx + 30, cy + 34], [cx - 20, cy + 30], [cx - 70, cy + 16]]), { fill: 'main', stroke: INK, strokeWidth: 7 })], // ровная
    () => [shape(blob([[cx - 104, cy + 40], [cx - 96, cy - 20], [cx - 40, cy - 54], [cx + 30, cy - 56], [cx + 96, cy - 16], [cx + 104, cy + 40], [cx + 40, cy + 8], [cx - 30, cy + 16], [cx - 80, cy + 44]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 })], // косой sweeping
    () => [shape(closed([[cx + 84, cy + 6], [cx + 40, cy + 26], [cx, cy + 12], [cx - 44, cy + 30], [cx - 84, cy + 4]]), { fill: 'main', stroke: INK, strokeWidth: 7 })], // волнистая
    () => [shape(closed([[cx + 74, cy + 40], [cx + 36, cy + 6], [cx + 10, cy + 44], [cx - 20, cy + 8], [cx - 54, cy + 46], [cx - 80, cy + 12]]), { fill: 'main', stroke: INK, strokeWidth: 7 })], // рваная длинная
    () => { // шторка (пробор)
      return [
        shape(blob([[cx - 104, cy + 46], [cx - 98, cy - 18], [cx - 50, cy - 52], [cx - 6, cy - 56], [cx - 30, cy - 10], [cx - 66, cy + 20], [cx - 84, cy + 50]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 }),
        shape(blob([[cx + 104, cy + 46], [cx + 98, cy - 18], [cx + 50, cy - 52], [cx + 6, cy - 56], [cx + 30, cy - 10], [cx + 66, cy + 20], [cx + 84, cy + 50]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 })
      ];
    },
    () => [shape(closed([[cx + 78, cy + 16], [cx + 44, cy + 30], [cx + 8, cy + 14], [cx - 28, cy + 30], [cx - 70, cy + 12]]), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(blob([[cx - 6, cy - 58], [cx - 2, cy - 96], [cx + 26, cy - 84], [cx + 10, cy - 56]], 1), { fill: 'main', stroke: INK, strokeWidth: 6 })], // с ахогэ
    () => [shape(closed([[cx + 90, cy + 60], [cx + 50, cy + 24], [cx, cy + 34], [cx - 50, cy + 24], [cx - 90, cy + 60]]), { fill: 'main', stroke: INK, strokeWidth: 7 })], // длинные боковые пряди
    () => [shape(closed([[cx + 60, cy - 4], [cx + 20, cy + 10], [cx - 24, cy - 6], [cx - 62, cy + 6]]), { fill: 'main', stroke: INK, strokeWidth: 7 })], // короткая микро-чёлка
    () => [shape(closed([[cx + 84, cy + 34], [cx + 30, cy + 4], [cx - 24, cy + 40], [cx - 78, cy + 8]]), { fill: 'main', stroke: INK, strokeWidth: 7 })], // асимметрия
    () => [shape(closed([[cx + 76, cy + 22], [cx + 40, cy + 40], [cx + 4, cy + 22], [cx - 34, cy + 40], [cx - 74, cy + 20]]), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(arc(cx, cy + 8, 60, Math.PI * 1.2, Math.PI * 1.8), { stroke: 'light', strokeWidth: 5 })], // с бликом
    () => [shape(blob([[cx - 100, cy + 30], [cx - 80, cy - 30], [cx - 20, cy - 56], [cx + 60, cy - 44], [cx + 100, cy + 4], [cx + 60, cy + 30], [cx + 20, cy - 6], [cx - 40, cy + 6], [cx - 76, cy + 40]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 })], // сильно зачёсана набок
    () => [shape(closed([[cx + 82, cy + 2], [cx + 44, cy + 18], [cx + 6, cy], [cx - 30, cy + 20], [cx - 72, cy + 2], [cx - 92, cy + 40]]), { fill: 'main', stroke: INK, strokeWidth: 7 })], // с удлинённым левым краем
    () => [shape(closed([[cx + 70, cy + 26], [cx + 24, cy + 2], [cx - 22, cy + 28], [cx - 68, cy + 4]]), { fill: 'accent', stroke: INK, strokeWidth: 7 })], // цветная чёлка
    () => [shape(closed([[cx + 88, cy + 20], [cx + 48, cy + 48], [cx + 16, cy + 14], [cx - 18, cy + 48], [cx - 52, cy + 14], [cx - 88, cy + 44]]), { fill: 'main', stroke: INK, strokeWidth: 7 })], // «пильная»
    () => [shape(blob([[cx - 104, cy + 40], [cx - 96, cy - 20], [cx - 40, cy - 54], [cx + 40, cy - 54], [cx + 96, cy - 20], [cx + 104, cy + 40], [cx + 70, cy + 24], [cx + 40, cy - 8], [cx - 40, cy - 8], [cx - 70, cy + 24]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 })], // густая с просветом
    () => [shape(closed([[cx + 80, cy + 10], [cx + 36, cy + 30], [cx - 8, cy + 8], [cx - 52, cy + 32], [cx - 84, cy + 12]]), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(star(cx + 66, cy - 20, 8, 3.4, 4), { fill: '#ffe08a', stroke: INK, strokeWidth: 3 })], // с блёсткой
    () => [shape(closed([[cx + 66, cy + 56], [cx + 34, cy + 18], [cx, cy + 50], [cx - 34, cy + 18], [cx - 66, cy + 56]]), { fill: 'main', stroke: INK, strokeWidth: 7 })], // пряди-«перья»
    () => [shape(blob([[cx - 100, cy + 44], [cx - 92, cy - 22], [cx - 30, cy - 52], [cx + 34, cy - 50], [cx + 94, cy - 14], [cx + 100, cy + 44], [cx + 56, cy + 30], [cx + 30, cy - 2], [cx - 30, cy], [cx - 58, cy + 34]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 })], // объёмная layered
    () => [shape(closed([[cx + 72, cy + 34], [cx + 28, cy + 12], [cx - 16, cy + 36], [cx - 62, cy + 10]]), { fill: 'main', stroke: INK, strokeWidth: 7 }), shape(blob([[cx + 40, cy - 40], [cx + 74, cy - 66], [cx + 84, cy - 30], [cx + 54, cy - 20]], 1), { fill: 'main', stroke: INK, strokeWidth: 5.5 })] // с заколкой-прядью
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, 20);
}

/* ==========================================================================
   ЧЁЛКА (короткая стрижка, мальчик)  g = {cx, cy}
   ========================================================================== */
export function genBangsShort(g) {
  const { cx, cy } = g;
  const out = [];
  const band = (bottom) => {
    const top = [[cx - 96, cy + 20], [cx - 88, cy - 30], [cx - 40, cy - 58], [cx + 8, cy - 60], [cx + 62, cy - 44], [cx + 92, cy - 4], [cx + 96, cy + 24]];
    return shape(blob([...top, ...bottom], 1), { fill: 'main', stroke: INK, strokeWidth: 7 });
  };

  const recipes = [
    () => [band([[cx + 60, cy + 2], [cx + 20, cy + 18], [cx - 24, cy], [cx - 66, cy + 16]])],
    () => [band([[cx + 66, cy + 20], [cx + 30, cy - 4], [cx - 6, cy + 22], [cx - 42, cy - 2], [cx - 74, cy + 18]])], // зубцы
    () => [band([[cx + 50, cy + 26], [cx + 10, cy + 4], [cx - 30, cy + 28], [cx - 70, cy + 6]])],
    () => [band([[cx + 70, cy + 10], [cx + 20, cy + 24], [cx - 30, cy + 8], [cx - 76, cy + 22]])],
    () => { // набок
      return [shape(blob([[cx - 96, cy + 18], [cx - 84, cy - 32], [cx - 20, cy - 58], [cx + 56, cy - 40], [cx + 90, cy + 2], [cx + 40, cy + 6], [cx - 10, cy - 8], [cx - 60, cy + 26]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 })];
    },
    () => { // набок в другую сторону
      return [shape(blob([[cx + 96, cy + 18], [cx + 84, cy - 32], [cx + 20, cy - 58], [cx - 56, cy - 40], [cx - 90, cy + 2], [cx - 40, cy + 6], [cx + 10, cy - 8], [cx + 60, cy + 26]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 })];
    },
    () => [band([[cx + 62, cy + 16], [cx + 26, cy - 6], [cx - 10, cy + 18], [cx - 48, cy - 4], [cx - 78, cy + 14]]), shape(blob([[cx + 20, cy - 56], [cx + 30, cy - 88], [cx + 56, cy - 70], [cx + 38, cy - 46]], 1), { fill: 'main', stroke: INK, strokeWidth: 6 })], // с ахогэ
    () => [band([[cx + 40, cy + 34], [cx + 6, cy + 6], [cx - 30, cy + 36], [cx - 64, cy + 8]])], // длинные перья
    () => [band([[cx + 74, cy - 6], [cx + 30, cy + 14], [cx - 16, cy - 6], [cx - 62, cy + 12]])], // короткая
    () => [shape(blob([[cx - 92, cy + 16], [cx - 80, cy - 34], [cx - 20, cy - 58], [cx + 44, cy - 44], [cx + 88, cy + 0], [cx + 30, cy + 24], [cx - 20, cy + 4], [cx - 60, cy + 26]], 1), { fill: 'accent', stroke: INK, strokeWidth: 7 })], // цветная
    () => [band([[cx + 66, cy + 12], [cx + 24, cy + 30], [cx - 18, cy + 10], [cx - 60, cy + 28]]), shape(arc(cx + 10, cy - 16, 52, Math.PI * 1.15, Math.PI * 1.7), { stroke: 'light', strokeWidth: 6 })], // с бликом
    () => { // шторка
      return [
        shape(blob([[cx - 96, cy + 22], [cx - 86, cy - 30], [cx - 30, cy - 56], [cx - 4, cy - 58], [cx - 26, cy - 8], [cx - 62, cy + 14]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 }),
        shape(blob([[cx + 96, cy + 22], [cx + 86, cy - 30], [cx + 30, cy - 56], [cx + 4, cy - 58], [cx + 26, cy - 8], [cx + 62, cy + 14]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 })
      ];
    },
    () => [band([[cx + 70, cy + 18], [cx + 34, cy - 2], [cx - 2, cy + 20], [cx - 38, cy - 2], [cx - 72, cy + 16]]), shape(star(cx - 54, cy - 26, 8, 3.4, 4), { fill: '#ffe08a', stroke: INK, strokeWidth: 3 })], // со звездой
    () => [band([[cx + 56, cy + 40], [cx + 18, cy + 12], [cx - 20, cy + 42], [cx - 58, cy + 10]])], // ультра-зубцы
    () => [band([[cx + 64, cy + 8], [cx + 22, cy + 26], [cx - 20, cy + 6], [cx - 62, cy + 24]]), shape(poly([[cx + 30, cy + 10], [cx + 44, cy + 34], [cx + 18, cy + 28]]), { fill: 'main', stroke: INK, strokeWidth: 5 })], // с торчащим пером
    () => [band([[cx + 68, cy + 14], [cx + 26, cy + 32], [cx - 14, cy + 12], [cx - 56, cy + 30], [cx - 80, cy + 8]])], // волна
    () => [band([[cx + 58, cy + 22], [cx + 22, cy], [cx - 14, cy + 24], [cx - 50, cy + 2], [cx - 78, cy + 20]]), shape(blob([[cx - 40, cy - 50], [cx - 54, cy - 84], [cx - 24, cy - 70], [cx - 26, cy - 46]], 1), { fill: 'main', stroke: INK, strokeWidth: 5.5 })], // двойной ахогэ
    () => [band([[cx + 72, cy + 2], [cx + 36, cy + 20], [cx, cy + 2], [cx - 36, cy + 20], [cx - 72, cy + 2]])], // зигзаг
    () => [band([[cx + 46, cy + 30], [cx + 12, cy + 8], [cx - 22, cy + 32], [cx - 56, cy + 10]]), shape(arc(cx - 6, cy + 2, 46, Math.PI * 1.2, Math.PI * 1.8), { stroke: 'light', strokeWidth: 5 })], // лёгкая + блик
    () => [band([[cx + 66, cy + 24], [cx + 28, cy + 2], [cx - 10, cy + 26], [cx - 48, cy + 4], [cx - 76, cy + 22]])]
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, 20);
}

/* ==========================================================================
   АКСЕССУАР НА ВОЛОСАХ  g = {x, y}
   ========================================================================== */
export function genAccHair(g) {
  const { x, y } = g;
  const out = [];
  const bow = (sc = 1, fill = 'accent') => [
    shape(blob([[x, y], [x - 34 * sc, y - 20 * sc], [x - 36 * sc, y + 14 * sc]], 1), { fill, stroke: INK, strokeWidth: 6 }),
    shape(blob([[x, y], [x + 34 * sc, y - 20 * sc], [x + 36 * sc, y + 14 * sc]], 1), { fill, stroke: INK, strokeWidth: 6 }),
    shape(circle(x, y, 9 * sc), { fill: 'light', stroke: INK, strokeWidth: 5 })
  ];

  const recipes = [
    () => bow(1),
    () => bow(0.7),
    () => bow(1.4),
    () => bow(1, 'blush'),
    () => [shape(star(x, y - 4, 22, 10, 5), { fill: '#ffe08a', stroke: INK, strokeWidth: 5 })],
    () => [shape(heart(x, y, 24), { fill: '#f2789f', stroke: INK, strokeWidth: 5 })],
    () => [
      ...[[0, -14], [13, -4], [8, 12], [-8, 12], [-13, -4]].map(([dx, dy]) => shape(circle(x + dx, y + dy, 10), { fill: 'blush' })),
      shape(circle(x, y, 7), { fill: 'white', stroke: INK, strokeWidth: 3.5 })
    ], // цветок
    () => [
      shape(blob([[x - 40, y + 6], [x - 20, y - 30], [x + 14, y - 38], [x + 42, y - 14], [x + 44, y + 12], [x - 6, y - 2], [x - 34, y + 18]], 1), { fill: 'accent', stroke: INK, strokeWidth: 6 })
    ], // берет
    () => [ // кепка
      shape(blob([[x - 42, y + 4], [x - 34, y - 30], [x + 6, y - 40], [x + 40, y - 22], [x + 42, y + 2], [x, y - 6]], 1), { fill: 'accent', stroke: INK, strokeWidth: 6 }),
      shape(blob([[x + 30, y - 8], [x + 68, y - 2], [x + 70, y + 10], [x + 28, y + 6]], 1), { fill: 'accent', stroke: INK, strokeWidth: 5.5 })
    ],
    () => [ // наушники
      shape(arc(x - 6, y + 26, 46, Math.PI * 1.05, Math.PI * 1.95), { stroke: 'accent', strokeWidth: 10 }),
      shape(roundedPoly([[x - 62, y + 8], [x - 38, y + 8], [x - 38, y + 44], [x - 62, y + 44]], 10), { fill: 'accent', stroke: INK, strokeWidth: 5 }),
      shape(roundedPoly([[x + 26, y + 8], [x + 50, y + 8], [x + 50, y + 44], [x + 26, y + 44]], 10), { fill: 'accent', stroke: INK, strokeWidth: 5 })
    ],
    () => [ // корона
      shape(poly([[x - 30, y + 8], [x - 30, y - 16], [x - 15, y - 4], [x, y - 24], [x + 15, y - 4], [x + 30, y - 16], [x + 30, y + 8]]), { fill: '#ffd166', stroke: INK, strokeWidth: 5 }),
      shape(circle(x, y - 2, 4), { fill: '#f2789f' })
    ],
    () => [ // обруч с бантом
      shape(arc(x - 4, y + 34, 44, Math.PI * 1.1, Math.PI * 1.9), { stroke: 'accent', strokeWidth: 7 }),
      ...bow(0.6).map((s) => s)
    ],
    () => [shape(circle(x, y, 16), { fill: '#ffd166', stroke: INK, strokeWidth: 5 }), shape(poly([[x - 5, y - 4], [x + 5, y - 4], [x, y + 6]]), { fill: INK })], // значок-монетка
    () => [ // заколки-крестики
      shape(poly([[x - 18, y - 8], [x + 2, y + 8]], false), { stroke: 'accent', strokeWidth: 7 }),
      shape(poly([[x + 2, y - 8], [x - 18, y + 8]], false), { stroke: 'accent', strokeWidth: 7 }),
      shape(poly([[x + 8, y - 10], [x + 26, y + 6]], false), { stroke: 'blush', strokeWidth: 7 }),
      shape(poly([[x + 26, y - 10], [x + 8, y + 6]], false), { stroke: 'blush', strokeWidth: 7 })
    ],
    () => [shape(blob([[x - 30, y], [x - 10, y - 30], [x + 20, y - 26], [x + 34, y - 4], [x + 10, y + 10], [x - 16, y + 12]], 1), { fill: 'light', stroke: INK, strokeWidth: 5 }), shape(circle(x + 2, y - 8, 7), { fill: 'accent' })], // облачко-заколка
    () => [shape(rotatePath(ellipse(x, y - 20, 10, 26, ), 24, x, y), { fill: 'accent', stroke: INK, strokeWidth: 4.5 }), shape(circle(x + 6, y - 40, 5), { fill: 'light', stroke: INK, strokeWidth: 3 })], // перышко
    () => [shape(arc(x, y + 40, 42, Math.PI * 1.15, Math.PI * 1.85), { stroke: '#ffd166', strokeWidth: 6 }), shape(circle(x, y - 6, 6), { fill: '#ffd166', stroke: INK, strokeWidth: 3 })], // диадема
    () => [ // платок-бандана
      shape(blob([[x - 40, y + 2], [x - 20, y - 22], [x + 16, y - 26], [x + 40, y - 2], [x + 16, y + 8], [x - 16, y + 10]], 1), { fill: 'blush', stroke: INK, strokeWidth: 5.5 }),
      shape(poly([[x + 34, y - 6], [x + 56, y - 18], [x + 50, y + 4]]), { fill: 'blush', stroke: INK, strokeWidth: 4.5 })
    ],
    () => [shape(circle(x, y, 13), { fill: 'white', stroke: INK, strokeWidth: 5 }), shape(circle(x, y, 4.5), { fill: 'accent' }), shape(poly([[x + 9, y - 9], [x + 20, y - 20]], false), { stroke: INK, strokeWidth: 4 })], // «антеннка»
    () => [shape(star(x - 14, y, 12, 5, 5), { fill: '#ffe08a', stroke: INK, strokeWidth: 4 }), shape(star(x + 12, y + 6, 9, 4, 5), { fill: '#ffd166', stroke: INK, strokeWidth: 3.5 })] // двойная звезда
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, 20);
}

/* ==========================================================================
   АКСЕССУАР НА ШЕЕ (кошка)  g = {cx, y}
   ========================================================================== */
export function genAccNeck(g) {
  const { cx, y } = g;
  const out = [];
  const band = (color = 'accent', w = 13) => shape(arc(cx, y - 26, 62, Math.PI * 0.18, Math.PI * 0.82), { stroke: color, strokeWidth: w });
  const bell = (fill = '#ffd166') => [
    shape(circle(cx, y + 36, 14), { fill, stroke: INK, strokeWidth: 5 }),
    shape(poly([[cx - 8, y + 38], [cx + 8, y + 38]], false), { stroke: INK, strokeWidth: 3 }),
    shape(circle(cx, y + 43, 3.4), { fill: INK })
  ];

  const recipes = [
    () => [band(), ...bell()],
    () => [band('blush'), ...bell()],
    () => [band(), shape(blob([[cx, y + 20], [cx - 26, y + 6], [cx - 26, y + 38]], 1), { fill: 'accent', stroke: INK, strokeWidth: 5 }), shape(blob([[cx, y + 20], [cx + 26, y + 6], [cx + 26, y + 38]], 1), { fill: 'accent', stroke: INK, strokeWidth: 5 }), shape(circle(cx, y + 20, 8), { fill: 'light', stroke: INK, strokeWidth: 4 })], // бант
    () => [shape(blob([[cx - 66, y - 6], [cx + 66, y - 6], [cx + 72, y + 26], [cx - 72, y + 26]], 1), { fill: 'accent', stroke: INK, strokeWidth: 6 }), shape(blob([[cx + 24, y + 20], [cx + 52, y + 20], [cx + 44, y + 72], [cx + 22, y + 62]], 1), { fill: 'accent', stroke: INK, strokeWidth: 6 })], // шарф
    () => [band('light', 8), ...[[-40, 22], [-14, 32], [14, 32], [40, 22]].map(([dx, dy]) => shape(circle(cx + dx, y + dy - 16, 7), { fill: 'white', stroke: INK, strokeWidth: 3.5 }))], // жемчуг
    () => [shape(poly([[cx - 58, y - 8], [cx + 58, y - 8], [cx, y + 44]]), { fill: 'blush', stroke: INK, strokeWidth: 5.5 })], // бандана
    () => [band(), shape(poly([[cx - 12, y + 12], [cx + 12, y + 12], [cx + 7, y + 56], [cx - 7, y + 56]]), { fill: 'accent', stroke: INK, strokeWidth: 4.5 }), shape(poly([[cx - 16, y + 8], [cx + 16, y + 8], [cx + 10, y + 20], [cx - 10, y + 20]]), { fill: 'light', stroke: INK, strokeWidth: 4 })], // галстук
    () => [band('#ffd166', 10), ...bell('#f4a259')],
    () => [band(), ...bell(), shape(circle(cx - 34, y + 16, 5), { fill: '#ffd166', stroke: INK, strokeWidth: 2.6 }), shape(circle(cx + 34, y + 16, 5), { fill: '#ffd166', stroke: INK, strokeWidth: 2.6 })], // с шипами
    () => [shape(blob([[cx - 70, y - 4], [cx - 30, y - 16], [cx + 20, y - 14], [cx + 66, y + 2], [cx + 40, y + 26], [cx - 10, y + 20], [cx - 52, y + 22]], 1), { fill: 'light', stroke: INK, strokeWidth: 5 })], // боа
    () => [band(), shape(heart(cx, y + 34, 18), { fill: '#f2789f', stroke: INK, strokeWidth: 4.5 })], // кулон-сердце
    () => [band(), shape(star(cx, y + 36, 15, 6.5, 5), { fill: '#ffe08a', stroke: INK, strokeWidth: 4.5 })], // кулон-звезда
    () => [band('main', 18), band('accent', 8)], // двойной ошейник
    () => [shape(blob([[cx - 64, y - 8], [cx + 64, y - 8], [cx + 56, y + 18], [cx - 56, y + 18]], 1), { fill: 'accent', stroke: INK, strokeWidth: 5.5 }), shape(blob([[cx + 30, y + 12], [cx + 54, y + 12], [cx + 46, y + 64], [cx + 26, y + 54]], 1), { fill: 'accent', stroke: INK, strokeWidth: 5.5 })], // длинный шарф
    () => [band('light', 16), shape(poly([[cx - 20, y + 14], [cx + 20, y + 14], [cx + 8, y + 40], [cx - 8, y + 40]]), { fill: 'accent', stroke: INK, strokeWidth: 4 })], // аскот
    () => [...[[-44, 4], [-16, 14], [16, 14], [44, 4]].map(([dx, dy]) => shape(circle(cx + dx, y + dy + 10, 11), { fill: 'blush', stroke: INK, strokeWidth: 3.5 }))], // лея из цветов
    () => [band(), ...bell(), shape(arc(cx, y + 10, 20, Math.PI * 0.2, Math.PI * 0.8), { stroke: 'blush', strokeWidth: 5 })], // бант + колокольчик
    () => [...[0, 1, 2, 3, 4, 5].map((k) => shape(poly([[cx - 52 + k * 21, y + 4 + (k % 2) * 6], [cx - 44 + k * 21, y + 16 + (k % 2) * 6]], false), { stroke: 'line', strokeWidth: 4 }))], // цепочка-штрихи
    () => [shape(blob([[cx - 58, y - 10], [cx + 58, y - 10], [cx + 50, y + 30], [cx - 50, y + 30]], 1), { fill: 'main', stroke: INK, strokeWidth: 5.5 }), shape(arc(cx, y - 4, 40, Math.PI * 0.15, Math.PI * 0.85), { stroke: 'light', strokeWidth: 5 })], // воротник-стойка
    () => [band(), shape(circle(cx - 24, y + 30, 6), { fill: 'light', stroke: INK, strokeWidth: 3 }), shape(circle(cx, y + 38, 8), { fill: 'light', stroke: INK, strokeWidth: 3.4 }), shape(circle(cx + 24, y + 30, 6), { fill: 'light', stroke: INK, strokeWidth: 3 })] // подвески
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, 20);
}

/* ==========================================================================
   ГОЛОВА ПТИЦЫ  g = {cx, cy, r}
   ========================================================================== */
export function genHeadBird(g) {
  const { cx, cy, r } = g;
  const out = [];
  const base = (o = {}) => shape(circle(cx, cy, o.r ?? r), { fill: o.fill ?? 'main', stroke: INK, strokeWidth: 8 });
  const tuft = () => [
    shape(blob([[cx - r + 4, cy + 10], [cx - r - 18, cy + 26], [cx - r + 2, cy + 40]], 1), { fill: 'main', stroke: INK, strokeWidth: 5 }),
    shape(mirrorPath(blob([[cx - r + 4, cy + 10], [cx - r - 18, cy + 26], [cx - r + 2, cy + 40]], 1), cx), { fill: 'main', stroke: INK, strokeWidth: 5 })
  ];

  const recipes = [
    () => [base()],
    () => [base({ r: r + 8 })],
    () => [base({ r: r - 8 })],
    () => [base(), shape(ellipse(cx, cy + r * 0.34, r * 0.72, r * 0.5), { fill: 'light', opacity: 0.75 })], // светлое лицо
    () => [base(), ...tuft()],
    () => [base(), shape(ellipse(cx, cy - r * 0.5, r * 0.5, r * 0.2), { fill: 'light', opacity: 0.55 })], // блик на лбу
    () => [base({ fill: 'light' }), shape(arc(cx, cy - r * 0.1, r * 0.92, Math.PI * 1.12, Math.PI * 1.88), { stroke: 'main', strokeWidth: 14 })], // «шапочка»
    () => [base(), shape(blob([[cx - 30, cy - r + 2], [cx, cy - r - 14], [cx + 30, cy - r + 2], [cx, cy - r + 14]], 1), { fill: 'main', stroke: INK, strokeWidth: 5.5 })], // хохолок-ромб
    () => [base(), shape(circle(cx - r * 0.62, cy + r * 0.4, 8), { fill: 'accent', opacity: 0.85 }), shape(circle(cx + r * 0.62, cy + r * 0.4, 8), { fill: 'accent', opacity: 0.85 })], // щёчки-пятнышки
    () => [base({ r: r + 4 }), shape(ellipse(cx, cy + r * 0.46, r * 0.6, r * 0.34), { fill: 'light', opacity: 0.7 })], // «щечки» снизу
    () => [base(), shape(star(cx + r * 0.5, cy - r * 0.62, 10, 4.4, 5), { fill: '#ffe08a', stroke: INK, strokeWidth: 3.4 })], // со звездой
    () => [base(), shape(heart(cx - r * 0.52, cy - r * 0.58, 14), { fill: 'blush', stroke: INK, strokeWidth: 3.4 })], // с сердечком
    () => [base(), shape(poly([[cx - r * 0.7, cy - r * 0.3], [cx - r * 0.2, cy - r * 0.5], [cx - r * 0.3, cy - r * 0.1]]), { fill: 'accent', opacity: 0.85 }), shape(poly([[cx + r * 0.7, cy - r * 0.3], [cx + r * 0.2, cy - r * 0.5], [cx + r * 0.3, cy - r * 0.1]]), { fill: 'accent', opacity: 0.85 })], // «маска»
    () => [base({ r: r - 4 }), shape(ellipse(cx, cy - r * 0.2, r * 0.9, r * 0.7), { fill: 'main' }), shape(arc(cx, cy + r * 0.1, r * 0.8, Math.PI * 0.25, Math.PI * 0.75), { stroke: 'light', strokeWidth: 5 })], // с «челкой»-дугой
    () => [base(), shape(blob([[cx - r, cy - 6], [cx - r - 10, cy + 14], [cx - r + 8, cy + 20]], 1), { fill: 'accent', stroke: INK, strokeWidth: 4 }), shape(mirrorPath(blob([[cx - r, cy - 6], [cx - r - 10, cy + 14], [cx - r + 8, cy + 20]], 1), cx), { fill: 'accent', stroke: INK, strokeWidth: 4 })], // «ушки-перышки»
    () => [base({ r: r + 6 }), shape(ellipse(cx, cy + 6, r * 0.8, r * 0.72), { fill: 'light', opacity: 0.4 })], // двойной тон
    () => [base(), shape(arc(cx, cy + r * 0.62, r * 0.4, Math.PI * 1.1, Math.PI * 1.9), { stroke: 'accent', strokeWidth: 6 })], // «бородка»
    () => [base(), shape(poly([[cx - 8, cy - r - 4], [cx + 8, cy - r - 4], [cx, cy - r - 24]]), { fill: 'accent', stroke: INK, strokeWidth: 4.5 })], // мини-рог (смешно)
    () => [base({ fill: 'light' }), shape(circle(cx, cy, r * 0.92), { fill: 'main', opacity: 0.0 }), shape(ellipse(cx, cy + r * 0.2, r * 0.78, r * 0.6), { fill: 'light' })], // светлая голова
    () => [base(), ...tuft(), shape(ellipse(cx, cy + r * 0.34, r * 0.72, r * 0.5), { fill: 'light', opacity: 0.7 })]
  ];
  for (const r2 of recipes) out.push(wrap(out.length + 1, r2()));
  return out.slice(0, 20);
}

/* ==========================================================================
   ТЕЛО ПТИЦЫ  g = {cx, cy, rx}
   ========================================================================== */
export function genBodyBird(g) {
  const { cx, cy, rx } = g;
  const out = [];
  const body = (o = {}) => shape(egg(cx, cy, o.rx ?? rx, o.ryT ?? 92, o.ryB ?? 98), { fill: o.fill ?? 'main', stroke: INK, strokeWidth: 8 });
  const belly = (o = {}) => shape(ellipse(cx, cy + 20, o.rx ?? rx * 0.64, o.ry ?? 62), { fill: 'light', stroke: INK, strokeWidth: 5 });

  const recipes = [
    () => [body(), belly()],
    () => [body(), belly(), shape(arc(cx, cy + 34, 40, Math.PI * 0.2, Math.PI * 0.8), { stroke: 'accent', strokeWidth: 6 })], // «улыбка» на животе
    () => [body({ rx: rx + 10 }), belly({ rx: rx * 0.7, ry: 66 })], // толстячок
    () => [body({ rx: rx - 10, ryT: 96 }), belly({ rx: rx * 0.55 })], // стройный
    () => [body(), belly(), shape(heart(cx, cy + 16, 26), { fill: 'blush', stroke: INK, strokeWidth: 4 })],
    () => [body(), belly(), shape(star(cx, cy + 16, 18, 8, 5), { fill: '#ffe08a', stroke: INK, strokeWidth: 4 })],
    () => [body(), belly(), ...[-1, 1].map((d) => shape(ellipse(cx + d * rx * 0.62, cy - 10, 14, 26), { fill: 'accent', opacity: 0.8 }))], // «крылышки» по бокам
    () => [body(), shape(ellipse(cx, cy + 24, rx * 0.5, 52), { fill: 'light' }), ...[0, 1, 2].map((k) => shape(arc(cx, cy + k * 22, rx * (0.5 - k * 0.08), Math.PI * 0.25, Math.PI * 0.75), { stroke: 'accent', strokeWidth: 4 }))], // чешуйчатый живот
    () => [body(), belly(), shape(blob([[cx - 30, cy - 40], [cx + 30, cy - 40], [cx + 22, cy - 20], [cx - 22, cy - 20]], 1), { fill: 'accent', opacity: 0.85 })], // «манишка»
    () => [body({ fill: 'light' }), shape(egg(cx, cy - 8, rx * 0.94, 84, 40), { fill: 'main' }), belly()], // тёмная спинка
    () => [body(), belly(), ...[[-24, -6], [10, 6], [30, -14]].map(([dx, dy]) => shape(circle(cx + dx, cy + 40 + dy, 5), { fill: 'accent', opacity: 0.8 }))], // в крапинку
    () => [body(), belly(), shape(roundedPoly([[cx - rx * 0.86, cy + 40], [cx + rx * 0.86, cy + 40], [cx + rx * 0.8, cy + 56], [cx - rx * 0.8, cy + 56]], 6), { fill: 'accent', opacity: 0.85 })], // «поясок»
    () => [body(), belly({ rx: rx * 0.7, ry: 70 })], // большой живот
    () => [body(), belly(), shape(poly([[cx, cy - 46], [cx + 14, cy - 24], [cx - 14, cy - 24]]), { fill: 'accent', opacity: 0.9 })], // треугольник на груди
    () => [body(), belly(), shape(blob([[cx - 44, cy - 6], [cx - 10, cy - 20], [cx + 24, cy - 4], [cx + 46, cy - 22], [cx + 40, cy + 8], [cx, cy - 2], [cx - 38, cy + 10]], 1), { fill: 'accent', opacity: 0.45 })], // волнистый узор
    () => [body(), belly(), shape(circle(cx, cy + 60, 12), { fill: 'accent', stroke: INK, strokeWidth: 4 })], // «пуговка»
    () => [body({ rx: rx + 4 }), belly(), shape(arc(cx, cy - 30, rx * 0.6, Math.PI * 1.25, Math.PI * 1.75), { stroke: 'light', strokeWidth: 6 })], // блик сверху
    () => [body(), belly(), shape(blob([[cx - 56, cy + 60], [cx - 20, cy + 44], [cx + 14, cy + 62], [cx + 50, cy + 44], [cx + 40, cy + 84], [cx - 46, cy + 84]], 1), { fill: 'light', stroke: INK, strokeWidth: 5 })], // «штанишки»
    () => [body(), belly(), shape(star(cx - 30, cy - 6, 7, 3, 4), { fill: '#ffe08a' }), shape(star(cx + 26, cy + 30, 5.5, 2.4, 4), { fill: '#ffe08a' }), shape(circle(cx + 40, cy - 16, 3.4), { fill: '#ffe08a' })], // звездная пыль
    () => [body(), belly(), shape(arc(cx - rx * 0.5, cy, 18, Math.PI * 0.3, Math.PI * 1.4), { stroke: 'accent', strokeWidth: 5 }), shape(arc(cx + rx * 0.5, cy, 18, Math.PI * 1.6, Math.PI * 0.7), { stroke: 'accent', strokeWidth: 5 })] // «ручки-дуги»
  ];
  for (const r of recipes) out.push(wrap(out.length + 1, r()));
  return out.slice(0, 20);
}
