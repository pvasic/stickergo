/**
 * dog.js — весёлый пёсель с висячими ушами, пятном и языком.
 */
import { ellipse, egg, blob, circle, mirrorPath, shape } from '../shapeLib.js';
import { makeEyes, makeBrows, makeMouth, makeBlush, makeEars, makeTail } from '../partMakers.js';

const INK = 'ink';

const pawPair = (y = 424) => [
  shape(blob([[204, y], [246, y], [246, y + 38], [204, y + 38]], 1), { fill: 'light', stroke: INK, strokeWidth: 6 }),
  shape(blob([[266, y], [308, y], [308, y + 38], [266, y + 38]], 1), { fill: 'light', stroke: INK, strokeWidth: 6 })
];

const snoutBase = (w, hTop, hBottom) => [
  shape(egg(256, 256, w, hTop, hBottom), { fill: 'light', stroke: INK, strokeWidth: 5 }),
  shape(blob([[242, 240], [270, 240], [264, 256], [256, 262], [248, 256]], 1), { fill: INK })
];

export const dog = {
  id: 'dog',
  nameKey: 'characters.dog.name',
  palette: {
    main: '#d4a373',
    light: '#faebd7',
    accent: '#a97f5c'
  },
  parts: [
    {
      id: 'tail',
      nameKey: 'parts.tail',
      depth: -3,
      pivot: [326, 400],
      defaultMotion: { type: 'wag', amp: 1.2, speed: 2.5 },
      variants: [
        { id: 'thin', nameKey: 'variants.sleek', shapes: makeTail('thin', { x: 320, y: 402, dir: 1, s: 1 }) },
        { id: 'bushy', nameKey: 'variants.bushy', shapes: makeTail('bushy', { x: 320, y: 402, dir: 1, s: 1 }) },
        { id: 'ball', nameKey: 'variants.round', shapes: makeTail('ball', { x: 320, y: 402, dir: 1, s: 1.1 }) }
      ]
    },
    {
      id: 'body',
      nameKey: 'parts.body',
      depth: -1,
      pivot: [256, 380],
      defaultMotion: { type: 'breathe', amp: 1, speed: 1 },
      variants: [
        {
          id: 'plain', nameKey: 'variants.plain',
          shapes: [shape(egg(256, 372, 94, 82, 76), { fill: 'main', stroke: INK, strokeWidth: 8 }), ...pawPair()]
        },
        {
          id: 'sporty', nameKey: 'variants.sporty',
          shapes: [
            shape(egg(256, 372, 94, 82, 76), { fill: 'main', stroke: INK, strokeWidth: 8 }),
            // жилетка
            shape(blob([[186, 338], [326, 338], [320, 424], [192, 424]], 1), { fill: 'accent', stroke: INK, strokeWidth: 6 }),
            shape(blob([[240, 338], [272, 338], [272, 424], [240, 424]], 1), { fill: 'light', opacity: 0.5 }),
            ...pawPair()
          ]
        },
        {
          id: 'fluffy', nameKey: 'variants.fluffy',
          shapes: [
            shape(egg(256, 372, 96, 84, 78), { fill: 'main', stroke: INK, strokeWidth: 8 }),
            shape(blob([[176, 366], [204, 350], [224, 374], [252, 358], [280, 376], [306, 356], [332, 372], [338, 428], [172, 428]], 1), { fill: 'light', stroke: INK, strokeWidth: 5 }),
            ...pawPair(430)
          ]
        }
      ]
    },
    {
      id: 'ears',
      nameKey: 'parts.ears',
      depth: 0,
      pivot: [256, 162],
      defaultMotion: { type: 'sway', amp: 0.9, speed: 1.5 },
      variants: [
        { id: 'floppy', nameKey: 'variants.floppy', shapes: makeEars('floppy', { cx: 256, cy: 146, spread: 186, s: 1.1 }) },
        { id: 'pointy', nameKey: 'variants.pointy', shapes: makeEars('pointy', { cx: 256, cy: 136, spread: 154, s: 1.02 }) },
        { id: 'round', nameKey: 'variants.round', shapes: makeEars('round', { cx: 256, cy: 140, spread: 150 }) }
      ]
    },
    {
      id: 'head',
      nameKey: 'parts.head',
      depth: 1,
      pivot: [256, 272],
      defaultMotion: { type: 'tilt', amp: 0.9, speed: 0.5 },
      variants: [
        { id: 'round', nameKey: 'variants.round', shapes: [shape(egg(256, 205, 118, 100, 96), { fill: 'main', stroke: INK, strokeWidth: 8 })] },
        {
          id: 'fluffy', nameKey: 'variants.fluffy',
          shapes: [
            shape(egg(256, 205, 118, 100, 96), { fill: 'main', stroke: INK, strokeWidth: 8 }),
            // пух на макушке
            shape(blob([[216, 118], [236, 92], [256, 112], [276, 90], [296, 118], [256, 128]], 1), { fill: 'main', stroke: INK, strokeWidth: 6 })
          ]
        },
        { id: 'sleek', nameKey: 'variants.sleek', shapes: [shape(egg(256, 205, 110, 98, 94), { fill: 'main', stroke: INK, strokeWidth: 8 })] }
      ]
    },
    {
      id: 'spots',
      nameKey: 'parts.spots',
      depth: 2,
      pivot: [256, 190],
      defaultMotion: { type: 'none' },
      variants: [
        {
          id: 'patch', nameKey: 'variants.big',
          shapes: [shape(blob([[282, 158], [338, 150], [352, 200], [312, 224], [276, 200]], 1), { fill: 'accent', opacity: 0.9 })]
        },
        {
          id: 'freckles', nameKey: 'variants.small',
          shapes: [
            shape(circle(176, 176, 10), { fill: 'accent', opacity: 0.85 }),
            shape(circle(330, 160, 12), { fill: 'accent', opacity: 0.85 }),
            shape(circle(306, 132, 8), { fill: 'accent', opacity: 0.85 })
          ]
        },
        {
          id: 'mask', nameKey: 'variants.wide',
          shapes: [shape(blob([[196, 130], [256, 112], [316, 130], [300, 176], [256, 160], [212, 176]], 1), { fill: 'accent', opacity: 0.85 })]
        }
      ]
    },
    {
      id: 'snout',
      nameKey: 'parts.snout',
      depth: 2,
      pivot: [256, 252],
      defaultMotion: { type: 'none' },
      variants: [
        { id: 'round', nameKey: 'variants.round', shapes: snoutBase(52, 30, 34) },
        { id: 'long', nameKey: 'variants.long', shapes: snoutBase(44, 26, 44) },
        { id: 'small', nameKey: 'variants.tiny', shapes: snoutBase(36, 22, 26) }
      ]
    },
    {
      id: 'eyes',
      nameKey: 'parts.eyes',
      depth: 3,
      pivot: [256, 196],
      defaultMotion: { type: 'blink', amp: 1, speed: 0.5 },
      variants: [
        { id: 'big', nameKey: 'variants.big', shapes: makeEyes('big', { cx: 256, cy: 196, gap: 84, s: 1.08 }) },
        { id: 'closedHappy', nameKey: 'variants.happy', shapes: makeEyes('closedHappy', { cx: 256, cy: 194, gap: 84, s: 1.08 }) },
        { id: 'surprised', nameKey: 'variants.surprised', shapes: makeEyes('surprised', { cx: 256, cy: 196, gap: 84, s: 1.05 }) }
      ]
    },
    {
      id: 'brows',
      nameKey: 'parts.brows',
      depth: 3,
      pivot: [256, 152],
      defaultMotion: { type: 'none' },
      variants: [
        { id: 'arched', nameKey: 'variants.arched', shapes: makeBrows('arched', { cx: 256, cy: 154, gap: 88 }) },
        { id: 'thick', nameKey: 'variants.thick', shapes: makeBrows('thick', { cx: 256, cy: 152, gap: 88, s: 0.9 }) },
        { id: 'worried', nameKey: 'variants.surprised', shapes: makeBrows('worried', { cx: 256, cy: 152, gap: 88, s: 0.95 }) }
      ]
    },
    {
      id: 'mouth',
      nameKey: 'parts.mouth',
      depth: 3,
      pivot: [256, 266],
      defaultMotion: { type: 'none' },
      variants: [
        { id: 'smile', nameKey: 'variants.smile', shapes: makeMouth('smile', { cx: 256, cy: 266, s: 1.05 }) },
        { id: 'tongue', nameKey: 'variants.open', shapes: makeMouth('tongue', { cx: 256, cy: 264, s: 1 }) },
        { id: 'grin', nameKey: 'variants.grin', shapes: makeMouth('grin', { cx: 256, cy: 264, s: 1 }) }
      ]
    },
    {
      id: 'tongue',
      nameKey: 'parts.tongue',
      depth: 3,
      pivot: [256, 278],
      defaultMotion: { type: 'bounce', amp: 0.6, speed: 1.5 },
      variants: [
        {
          id: 'long', nameKey: 'variants.long',
          shapes: [shape(blob([[242, 276], [270, 276], [272, 310], [256, 322], [240, 310]], 1), { fill: '#ff9db0', stroke: INK, strokeWidth: 5 }),
            shape({ v: [[256, 284], [256, 312]], i: [[0, 0], [0, 0]], o: [[0, 0], [0, 0]], c: false }, { stroke: '#e86f87', strokeWidth: 3 })]
        },
        {
          id: 'short', nameKey: 'variants.short',
          shapes: [shape(blob([[246, 276], [266, 276], [266, 296], [256, 304], [246, 296]], 1), { fill: '#ff9db0', stroke: INK, strokeWidth: 5 })]
        },
        {
          id: 'heart', nameKey: 'variants.heart',
          shapes: [shape(blob([[244, 278], [268, 278], [268, 300], [256, 312], [244, 300]], 1), { fill: '#ff9db0', stroke: INK, strokeWidth: 5 }),
            shape(circle(256, 292, 5), { fill: '#e86f87', opacity: 0.7 })]
        }
      ]
    },
    {
      id: 'blush',
      nameKey: 'parts.blush',
      depth: 3,
      pivot: [256, 240],
      defaultMotion: { type: 'sparkle', amp: 0.5, speed: 1 },
      variants: [
        { id: 'soft', nameKey: 'variants.soft', shapes: makeBlush('soft', { cx: 256, cy: 240, gap: 172 }) },
        { id: 'lines', nameKey: 'variants.striped', shapes: makeBlush('lines', { cx: 256, cy: 240, gap: 172 }) },
        { id: 'heart', nameKey: 'variants.heart', shapes: makeBlush('heart', { cx: 256, cy: 238, gap: 172, s: 0.9 }) }
      ]
    }
  ]
};
