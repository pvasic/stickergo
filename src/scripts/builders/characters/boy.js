/**
 * boy.js — аниме-мальчик (чиби). Пастельные бирюзовые волосы, синее худи.
 * Базовые 3 варианта на часть + 20 генерируемых (см. characters/index.js).
 */
import {
  ellipse, circle, egg, blob, poly, arc, roundedPoly, mirrorPath, shape
} from '../shapeLib.js';
import { makeEyes, makeBrows, makeMouth, makeBlush, makeArm, makeLegs } from '../partMakers.js';

const INK = 'ink';

const headBase = (rx, ryT, ryB) => [
  shape(egg(256, 198, rx, ryT, ryB), { fill: 'skin', stroke: INK, strokeWidth: 8 }),
  shape(circle(154, 212, 12), { fill: 'skin', stroke: INK, strokeWidth: 6 }),
  shape(circle(358, 212, 12), { fill: 'skin', stroke: INK, strokeWidth: 6 })
];

const shortHairBack = (spiky) => [
  shape(ellipse(256, 184, 124, 130), { fill: 'main', stroke: INK, strokeWidth: 8 }),
  ...(spiky
    ? [
        shape(poly([[180, 96], [206, 58], [220, 92], [250, 48], [272, 90], [304, 54], [318, 98]]), { fill: 'main', stroke: INK, strokeWidth: 6 })
      ]
    : [shape(blob([[186, 92], [222, 66], [256, 60], [292, 66], [322, 94], [256, 82]], 1), { fill: 'main', stroke: INK, strokeWidth: 6 })])
];

const hoodie = (fill, pocket = true) => {
  const sh = [
    shape(roundedPoly([[240, 250], [272, 250], [274, 298], [238, 298]], 10), { fill: 'skin', stroke: INK, strokeWidth: 6 }),
    // капюшон за спиной
    shape(blob([[214, 268], [256, 250], [298, 268], [288, 292], [224, 292]], 1), { fill: 'light', stroke: INK, strokeWidth: 6 }),
    shape(blob([[220, 288], [292, 288], [300, 380], [212, 380]], 1), { fill, stroke: INK, strokeWidth: 8 }),
    shape(blob([[216, 374], [296, 374], [298, 396], [214, 396]], 1), { fill: 'light', opacity: 0.75 })
  ];
  if (pocket) {
    sh.push(shape(blob([[232, 336], [280, 336], [284, 368], [228, 368]], 1), { fill: 'light', stroke: INK, strokeWidth: 4.5 }));
  }
  return sh;
};

export const boy = {
  id: 'boy',
  nameKey: 'characters.boy.name',
  palette: {
    main: '#7fd4d0',   // волосы — пастельно-бирюзовые
    light: '#d8ecfb',
    accent: '#6aa9de', // худи — небесно-синее
    skin: '#ffe8d6'
  },
  parts: [
    {
      id: 'backHair',
      nameKey: 'parts.backHair',
      depth: -3,
      pivot: [256, 190],
      defaultMotion: { type: 'sway', amp: 0.25, speed: 0.5 },
      variants: [
        { id: 'spiky', nameKey: 'variants.spiky', shapes: shortHairBack(true) },
        { id: 'layered', nameKey: 'variants.neat', shapes: shortHairBack(false) },
        {
          id: 'buzz', nameKey: 'variants.short',
          shapes: [shape(ellipse(256, 182, 118, 122), { fill: 'main', stroke: INK, strokeWidth: 8 })]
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
        { id: 'hoodie', nameKey: 'variants.sporty', shapes: [...hoodie('accent'), ...makeLegs({ cx: 256, y: 392 })] },
        {
          id: 'tee', nameKey: 'variants.plain',
          shapes: [
            shape(roundedPoly([[240, 250], [272, 250], [274, 298], [238, 298]], 10), { fill: 'skin', stroke: INK, strokeWidth: 6 }),
            shape(blob([[220, 290], [292, 290], [298, 376], [214, 376]], 1), { fill: 'light', stroke: INK, strokeWidth: 8 }),
            shape(blob([[218, 370], [294, 370], [296, 420], [262, 420], [258, 390], [254, 420], [216, 420]], 1), { fill: 'accent', stroke: INK, strokeWidth: 7 }),
            ...makeLegs({ cx: 256, y: 414 })
          ]
        },
        {
          id: 'jersey', nameKey: 'variants.fancy',
          shapes: [
            shape(roundedPoly([[240, 250], [272, 250], [274, 298], [238, 298]], 10), { fill: 'skin', stroke: INK, strokeWidth: 6 }),
            shape(blob([[220, 288], [292, 288], [300, 384], [212, 384]], 1), { fill: 'accent', stroke: INK, strokeWidth: 8 }),
            shape(poly([[232, 292], [244, 292], [240, 382], [228, 382]]), { fill: 'light', opacity: 0.85 }),
            shape(poly([[268, 292], [280, 292], [284, 382], [272, 382]]), { fill: 'light', opacity: 0.85 }),
            ...makeLegs({ cx: 256, y: 380 })
          ]
        }
      ]
    },
    {
      id: 'armLeft',
      nameKey: 'parts.armLeft',
      depth: 0,
      pivot: [216, 306],
      defaultMotion: { type: 'idle', amp: 0.7, speed: 0.5 },
      variants: [
        { id: 'down', nameKey: 'variants.default', shapes: makeArm('down', { x: 214, y: 306, side: -1 }) },
        { id: 'raised', nameKey: 'variants.perky', shapes: makeArm('raised', { x: 214, y: 306, side: -1 }) },
        { id: 'stubby', nameKey: 'variants.small', shapes: makeArm('stubby', { x: 214, y: 306, side: -1 }) }
      ]
    },
    {
      id: 'armRight',
      nameKey: 'parts.armRight',
      depth: 0,
      pivot: [296, 306],
      defaultMotion: { type: 'wave', amp: 1, speed: 1.5 },
      variants: [
        { id: 'down', nameKey: 'variants.default', shapes: makeArm('down', { x: 298, y: 306, side: 1 }) },
        { id: 'raised', nameKey: 'variants.perky', shapes: makeArm('raised', { x: 298, y: 306, side: 1 }) },
        { id: 'stubby', nameKey: 'variants.small', shapes: makeArm('stubby', { x: 298, y: 306, side: 1 }) }
      ]
    },
    {
      id: 'head',
      nameKey: 'parts.head',
      depth: 1,
      pivot: [256, 266],
      defaultMotion: { type: 'tilt', amp: 0.6, speed: 0.5 },
      variants: [
        { id: 'round', nameKey: 'variants.round', shapes: headBase(102, 94, 90) },
        {
          id: 'square', nameKey: 'variants.wide',
          shapes: [
            shape(egg(256, 198, 104, 92, 88), { fill: 'skin', stroke: INK, strokeWidth: 8 }),
            // чуть угловатая челюсть
            shape(blob([[206, 244], [256, 240], [306, 244], [292, 278], [256, 292], [220, 278]], 1), { fill: 'skin', stroke: INK, strokeWidth: 6 }),
            shape(circle(154, 212, 12), { fill: 'skin', stroke: INK, strokeWidth: 6 }),
            shape(circle(358, 212, 12), { fill: 'skin', stroke: INK, strokeWidth: 6 })
          ]
        },
        { id: 'oval', nameKey: 'variants.sleek', shapes: headBase(96, 100, 92) }
      ]
    },
    {
      id: 'bangs',
      nameKey: 'parts.bangs',
      depth: 2,
      pivot: [256, 138],
      defaultMotion: { type: 'none' },
      variants: [
        {
          id: 'spiky', nameKey: 'variants.spiky',
          shapes: [shape(blob([
            [160, 176], [166, 122], [200, 92], [238, 82], [286, 86], [330, 112], [352, 166],
            [330, 138], [312, 164], [292, 132], [268, 160], [246, 130], [222, 158], [200, 128], [178, 152]
          ], 0.9), { fill: 'main', stroke: INK, strokeWidth: 7 })]
        },
        {
          id: 'side', nameKey: 'variants.sleek',
          shapes: [shape(blob([
            [158, 182], [166, 124], [214, 90], [276, 86], [336, 108], [354, 152],
            [306, 120], [246, 122], [196, 146], [172, 196]
          ], 1), { fill: 'main', stroke: INK, strokeWidth: 7 })]
        },
        {
          id: 'crew', nameKey: 'variants.short',
          shapes: [shape(blob([
            [168, 160], [176, 116], [216, 90], [262, 84], [312, 96], [344, 132], [348, 162],
            [310, 146], [258, 140], [206, 148]
          ], 1), { fill: 'main', stroke: INK, strokeWidth: 7 })]
        }
      ]
    },
    {
      id: 'accessory',
      nameKey: 'parts.accessory',
      depth: 3,
      pivot: [330, 122],
      defaultMotion: { type: 'sway', amp: 0.4, speed: 1 },
      variants: [
        {
          id: 'cap', nameKey: 'variants.sporty',
          shapes: [
            shape(blob([[286, 128], [296, 92], [334, 82], [366, 100], [370, 128], [328, 118]], 1), { fill: 'accent', stroke: INK, strokeWidth: 6 }),
            shape(blob([[356, 116], [398, 122], [398, 136], [354, 132]], 1), { fill: 'accent', stroke: INK, strokeWidth: 5.5 }),
            shape(circle(330, 88, 5), { fill: 'light', stroke: INK, strokeWidth: 3 })
          ]
        },
        {
          id: 'headphones', nameKey: 'variants.fancy',
          shapes: [
            shape(arc(324, 148, 44, Math.PI * 1.08, Math.PI * 1.92), { stroke: 'accent', strokeWidth: 9 }),
            shape(roundedPoly([[268, 132], [290, 132], [290, 164], [268, 164]], 9), { fill: 'accent', stroke: INK, strokeWidth: 5 }),
            shape(roundedPoly([[358, 132], [380, 132], [380, 164], [358, 164]], 9), { fill: 'accent', stroke: INK, strokeWidth: 5 })
          ]
        },
        {
          id: 'bandana', nameKey: 'variants.plain',
          shapes: [
            shape(blob([[288, 126], [312, 104], [350, 102], [372, 122], [348, 134], [312, 136]], 1), { fill: 'blush', stroke: INK, strokeWidth: 5.5 }),
            shape(poly([[366, 116], [390, 104], [384, 128]]), { fill: 'blush', stroke: INK, strokeWidth: 4.5 }),
            shape(circle(310, 118, 3.5), { fill: 'white', opacity: 0.85 }),
            shape(circle(336, 112, 3.5), { fill: 'white', opacity: 0.85 })
          ]
        }
      ]
    },
    {
      id: 'eyes',
      nameKey: 'parts.eyes',
      depth: 3,
      pivot: [256, 198],
      defaultMotion: { type: 'blink', amp: 1, speed: 0.5 },
      variants: [
        { id: 'big', nameKey: 'variants.big', shapes: makeEyes('big', { cx: 256, cy: 200, gap: 80, s: 1.08 }) },
        {
          id: 'cool', nameKey: 'variants.thin',
          shapes: [
            shape(ellipse(216, 200, 22, 13), { fill: '#35565e', stroke: INK, strokeWidth: 5 }),
            shape(circle(222, 196, 4), { fill: 'white' }),
            shape(ellipse(296, 200, 22, 13), { fill: '#35565e', stroke: INK, strokeWidth: 5 }),
            shape(circle(302, 196, 4), { fill: 'white' })
          ]
        },
        { id: 'star', nameKey: 'variants.star', shapes: makeEyes('star', { cx: 256, cy: 200, gap: 80, s: 1.05 }) }
      ]
    },
    {
      id: 'brows',
      nameKey: 'parts.brows',
      depth: 3,
      pivot: [256, 158],
      defaultMotion: { type: 'none' },
      variants: [
        { id: 'thick', nameKey: 'variants.thick', shapes: makeBrows('thick', { cx: 256, cy: 158, gap: 84, s: 1 }) },
        { id: 'flat', nameKey: 'variants.thin', shapes: makeBrows('flat', { cx: 256, cy: 158, gap: 84, s: 1 }) },
        { id: 'angled', nameKey: 'variants.angry', shapes: makeBrows('angry', { cx: 256, cy: 156, gap: 84, s: 0.95 }) }
      ]
    },
    {
      id: 'mouth',
      nameKey: 'parts.mouth',
      depth: 3,
      pivot: [256, 248],
      defaultMotion: { type: 'none' },
      variants: [
        { id: 'smile', nameKey: 'variants.smile', shapes: makeMouth('smile', { cx: 256, cy: 250, s: 1 }) },
        { id: 'grin', nameKey: 'variants.grin', shapes: makeMouth('grin', { cx: 256, cy: 248, s: 1.05 }) },
        { id: 'fang', nameKey: 'variants.spiky', shapes: makeMouth('fang', { cx: 256, cy: 248, s: 1 }) }
      ]
    },
    {
      id: 'blush',
      nameKey: 'parts.blush',
      depth: 3,
      pivot: [256, 236],
      defaultMotion: { type: 'sparkle', amp: 0.4, speed: 1 },
      variants: [
        { id: 'soft', nameKey: 'variants.soft', shapes: makeBlush('soft', { cx: 256, cy: 238, gap: 148, s: 1 }) },
        { id: 'lines', nameKey: 'variants.striped', shapes: makeBlush('lines', { cx: 256, cy: 238, gap: 148, s: 1 }) },
        { id: 'heart', nameKey: 'variants.heart', shapes: makeBlush('heart', { cx: 256, cy: 236, gap: 148, s: 0.9 }) }
      ]
    }
  ]
};
