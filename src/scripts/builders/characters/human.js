/**
 * human.js — аниме-девочка (чиби-пропорции).
 * Пастельные голубые волосы, бирюзовое платье.
 */
import {
  ellipse, circle, egg, blob, roundedPoly, star, mirrorPath, shape
} from '../shapeLib.js';
import { makeEyes, makeBrows, makeMouth, makeBlush, makeArm, makeLegs } from '../partMakers.js';

const INK = 'ink';

const headBase = (rx, ryT, ryB) => [
  shape(egg(256, 200, rx, ryT, ryB), { fill: 'skin', stroke: INK, strokeWidth: 8 }),
  // маленькие ушки
  shape(circle(152, 214, 13), { fill: 'skin', stroke: INK, strokeWidth: 6 }),
  shape(circle(360, 214, 13), { fill: 'skin', stroke: INK, strokeWidth: 6 })
];

const bangsStraight = [
  shape(blob([
    [152, 186], [158, 122], [206, 88], [256, 82], [306, 88], [354, 122], [360, 186],
    [336, 152], [318, 176], [296, 148], [272, 174], [250, 146], [226, 172], [204, 146], [178, 170]
  ], 1), { fill: 'main', stroke: INK, strokeWidth: 7 })
];

const bangsMessy = [
  ...bangsStraight,
  // ахогэ — торчащий волосок
  shape(blob([[252, 84], [250, 40], [288, 52], [264, 76]], 1), { fill: 'main', stroke: INK, strokeWidth: 6 })
];

const bangsSide = [
  shape(blob([
    [150, 190], [156, 126], [208, 90], [270, 84], [332, 104], [356, 152],
    [312, 122], [252, 118], [196, 142], [170, 200]
  ], 1), { fill: 'main', stroke: INK, strokeWidth: 7 })
];

const bowLoops = (x, y, s2 = 1) => [
  shape(blob([[x, y], [x - 34 * s2, y - 20 * s2], [x - 36 * s2, y + 14 * s2]], 1), { fill: 'accent', stroke: INK, strokeWidth: 6 }),
  shape(blob([[x, y], [x + 34 * s2, y - 20 * s2], [x + 36 * s2, y + 14 * s2]], 1), { fill: 'accent', stroke: INK, strokeWidth: 6 }),
  shape(circle(x, y, 9 * s2), { fill: 'light', stroke: INK, strokeWidth: 5 })
];

export const human = {
  id: 'human',
  nameKey: 'characters.human.name',
  palette: {
    main: '#8fc4ef',   // волосы — пастельно-голубые
    light: '#d8ecfb',
    accent: '#56b8b2', // платье — бирюзовое
    skin: '#ffe8d6'
  },
  parts: [
    {
      id: 'backHair',
      nameKey: 'parts.backHair',
      depth: -3,
      pivot: [256, 190],
      defaultMotion: { type: 'sway', amp: 0.35, speed: 0.5 },
      variants: [
        {
          id: 'long', nameKey: 'variants.long',
          shapes: [
            shape(ellipse(256, 188, 132, 142), { fill: 'main', stroke: INK, strokeWidth: 8 }),
            shape(blob([[146, 180], [120, 300], [146, 414], [196, 400], [166, 296], [176, 180]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 }),
            shape(mirrorPath(blob([[146, 180], [120, 300], [146, 414], [196, 400], [166, 296], [176, 180]], 1), 256), { fill: 'main', stroke: INK, strokeWidth: 7 })
          ]
        },
        {
          id: 'twintails', nameKey: 'variants.twintails',
          shapes: [
            shape(ellipse(256, 185, 128, 136), { fill: 'main', stroke: INK, strokeWidth: 8 }),
            shape(blob([[142, 158], [92, 190], [80, 282], [112, 322], [142, 286], [126, 200]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 }),
            shape(mirrorPath(blob([[142, 158], [92, 190], [80, 282], [112, 322], [142, 286], [126, 200]], 1), 256), { fill: 'main', stroke: INK, strokeWidth: 7 }),
            shape(circle(130, 176, 13), { fill: 'accent', stroke: INK, strokeWidth: 5 }),
            shape(circle(382, 176, 13), { fill: 'accent', stroke: INK, strokeWidth: 5 })
          ]
        },
        {
          id: 'bob', nameKey: 'variants.bob',
          shapes: [
            shape(ellipse(256, 186, 134, 138), { fill: 'main', stroke: INK, strokeWidth: 8 }),
            shape(blob([[126, 152], [172, 142], [180, 272], [136, 264]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 }),
            shape(mirrorPath(blob([[126, 152], [172, 142], [180, 272], [136, 264]], 1), 256), { fill: 'main', stroke: INK, strokeWidth: 7 })
          ]
        }
      ]
    },
    {
      id: 'body',
      nameKey: 'parts.body',
      depth: -1,
      pivot: [256, 320],
      defaultMotion: { type: 'breathe', amp: 1, speed: 1 },
      variants: [
        {
          id: 'dress', nameKey: 'variants.fancy',
          shapes: [
            shape(roundedPoly([[240, 252], [272, 252], [274, 300], [238, 300]], 10), { fill: 'skin', stroke: INK, strokeWidth: 6 }),
            shape(blob([[228, 292], [284, 292], [302, 356], [338, 446], [174, 446], [210, 356]], 1), { fill: 'accent', stroke: INK, strokeWidth: 8 }),
            shape(blob([[214, 400], [300, 400], [338, 446], [174, 446]], 1), { fill: 'light', opacity: 0.85 }),
            ...makeLegs({ cx: 256, y: 432 })
          ]
        },
        {
          id: 'sporty', nameKey: 'variants.sporty',
          shapes: [
            shape(roundedPoly([[240, 252], [272, 252], [274, 300], [238, 300]], 10), { fill: 'skin', stroke: INK, strokeWidth: 6 }),
            shape(blob([[222, 290], [290, 290], [298, 372], [214, 372]], 1), { fill: 'light', stroke: INK, strokeWidth: 8 }),
            shape(blob([[220, 366], [292, 366], [296, 424], [262, 424], [258, 392], [254, 424], [216, 424]], 1), { fill: 'accent', stroke: INK, strokeWidth: 7 }),
            ...makeLegs({ cx: 256, y: 418 })
          ]
        },
        {
          id: 'plain', nameKey: 'variants.plain',
          shapes: [
            shape(roundedPoly([[240, 252], [272, 252], [274, 300], [238, 300]], 10), { fill: 'skin', stroke: INK, strokeWidth: 6 }),
            shape(blob([[218, 288], [294, 288], [304, 400], [208, 400]], 1), { fill: 'main', stroke: INK, strokeWidth: 8 }),
            shape(blob([[208, 380], [304, 380], [304, 400], [208, 400]], 1), { fill: 'light', opacity: 0.7 }),
            ...makeLegs({ cx: 256, y: 396 })
          ]
        }
      ]
    },
    {
      id: 'armLeft',
      nameKey: 'parts.armLeft',
      depth: 0,
      pivot: [214, 306],
      defaultMotion: { type: 'idle', amp: 0.7, speed: 0.5 },
      variants: [
        { id: 'down', nameKey: 'variants.default', shapes: makeArm('down', { x: 212, y: 306, side: -1 }) },
        { id: 'raised', nameKey: 'variants.perky', shapes: makeArm('raised', { x: 212, y: 306, side: -1 }) },
        { id: 'stubby', nameKey: 'variants.small', shapes: makeArm('stubby', { x: 212, y: 306, side: -1 }) }
      ]
    },
    {
      id: 'armRight',
      nameKey: 'parts.armRight',
      depth: 0,
      pivot: [298, 306],
      defaultMotion: { type: 'wave', amp: 1, speed: 1.5 },
      variants: [
        { id: 'down', nameKey: 'variants.default', shapes: makeArm('down', { x: 300, y: 306, side: 1 }) },
        { id: 'raised', nameKey: 'variants.perky', shapes: makeArm('raised', { x: 300, y: 306, side: 1 }) },
        { id: 'stubby', nameKey: 'variants.small', shapes: makeArm('stubby', { x: 300, y: 306, side: 1 }) }
      ]
    },
    {
      id: 'head',
      nameKey: 'parts.head',
      depth: 1,
      pivot: [256, 268],
      defaultMotion: { type: 'tilt', amp: 0.7, speed: 0.5 },
      variants: [
        { id: 'round', nameKey: 'variants.round', shapes: headBase(104, 96, 92) },
        { id: 'oval', nameKey: 'variants.sleek', shapes: headBase(98, 102, 94) },
        {
          id: 'heart', nameKey: 'variants.heart',
          shapes: [
            ...headBase(104, 94, 86),
            // мягкий подбородок-сердечко
            shape(blob([[232, 276], [256, 300], [280, 276], [256, 288]], 1), { fill: 'skin', stroke: INK, strokeWidth: 6 })
          ]
        }
      ]
    },
    {
      id: 'bangs',
      nameKey: 'parts.bangs',
      depth: 2,
      pivot: [256, 140],
      defaultMotion: { type: 'none' },
      variants: [
        { id: 'straight', nameKey: 'variants.neat', shapes: bangsStraight },
        { id: 'messy', nameKey: 'variants.messy', shapes: bangsMessy },
        { id: 'side', nameKey: 'variants.sleek', shapes: bangsSide }
      ]
    },
    {
      id: 'accessory',
      nameKey: 'parts.accessory',
      depth: 3,
      pivot: [338, 132],
      defaultMotion: { type: 'sway', amp: 0.6, speed: 1 },
      variants: [
        { id: 'bow', nameKey: 'variants.fancy', shapes: bowLoops(338, 130) },
        {
          id: 'starPin', nameKey: 'variants.star',
          shapes: [shape(star(338, 126, 22, 10, 5), { fill: '#ffe08a', stroke: INK, strokeWidth: 5 })]
        },
        {
          id: 'flower', nameKey: 'variants.heart',
          shapes: [
            shape(circle(338, 112, 10), { fill: 'blush' }),
            shape(circle(352, 124, 10), { fill: 'blush' }),
            shape(circle(346, 140, 10), { fill: 'blush' }),
            shape(circle(330, 140, 10), { fill: 'blush' }),
            shape(circle(324, 124, 10), { fill: 'blush' }),
            shape(circle(338, 126, 8), { fill: 'white', stroke: INK, strokeWidth: 3 })
          ]
        }
      ]
    },
    {
      id: 'eyes',
      nameKey: 'parts.eyes',
      depth: 3,
      pivot: [256, 200],
      defaultMotion: { type: 'blink', amp: 1, speed: 0.5 },
      variants: [
        { id: 'big', nameKey: 'variants.big', shapes: makeEyes('big', { cx: 256, cy: 202, gap: 84, s: 1.15 }) },
        { id: 'star', nameKey: 'variants.star', shapes: makeEyes('star', { cx: 256, cy: 202, gap: 84, s: 1.1 }) },
        { id: 'wink', nameKey: 'variants.wink', shapes: makeEyes('wink', { cx: 256, cy: 202, gap: 84, s: 1.15 }) }
      ]
    },
    {
      id: 'brows',
      nameKey: 'parts.brows',
      depth: 3,
      pivot: [256, 160],
      defaultMotion: { type: 'none' },
      variants: [
        { id: 'arched', nameKey: 'variants.arched', shapes: makeBrows('arched', { cx: 256, cy: 162, gap: 88, s: 1.05 }) },
        { id: 'flat', nameKey: 'variants.thin', shapes: makeBrows('flat', { cx: 256, cy: 160, gap: 88, s: 1 }) },
        { id: 'worried', nameKey: 'variants.surprised', shapes: makeBrows('worried', { cx: 256, cy: 160, gap: 88, s: 1 }) }
      ]
    },
    {
      id: 'mouth',
      nameKey: 'parts.mouth',
      depth: 3,
      pivot: [256, 250],
      defaultMotion: { type: 'none' },
      variants: [
        { id: 'smile', nameKey: 'variants.smile', shapes: makeMouth('smile', { cx: 256, cy: 252, s: 1 }) },
        { id: 'open', nameKey: 'variants.open', shapes: makeMouth('open', { cx: 256, cy: 250, s: 1 }) },
        { id: 'small', nameKey: 'variants.tiny', shapes: makeMouth('small', { cx: 256, cy: 252, s: 1 }) }
      ]
    },
    {
      id: 'blush',
      nameKey: 'parts.blush',
      depth: 3,
      pivot: [256, 238],
      defaultMotion: { type: 'sparkle', amp: 0.5, speed: 1 },
      variants: [
        { id: 'soft', nameKey: 'variants.soft', shapes: makeBlush('soft', { cx: 256, cy: 240, gap: 152, s: 1.05 }) },
        { id: 'lines', nameKey: 'variants.striped', shapes: makeBlush('lines', { cx: 256, cy: 240, gap: 152, s: 1.05 }) },
        { id: 'heart', nameKey: 'variants.heart', shapes: makeBlush('heart', { cx: 256, cy: 238, gap: 152, s: 1 }) }
      ]
    }
  ]
};
