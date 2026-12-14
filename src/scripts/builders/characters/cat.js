/**
 * cat.js — уютная пастельная кошка (сине-серая) с усами и ошейником.
 */
import { ellipse, egg, blob, circle, arc, mirrorPath, shape } from '../shapeLib.js';
import { makeEyes, makeBrows, makeMouth, makeBlush, makeEars, makeTail } from '../partMakers.js';

const INK = 'ink';

const pawPair = (y = 424) => [
  shape(blob([[206, y], [246, y], [246, y + 38], [206, y + 38]], 1), { fill: 'light', stroke: INK, strokeWidth: 6 }),
  shape(blob([[266, y], [306, y], [306, y + 38], [266, y + 38]], 1), { fill: 'light', stroke: INK, strokeWidth: 6 })
];

const whiskerSet = (len, curly = false) => {
  const shapes = [];
  const rows = curly
    ? [[-14, 16], [0, 0], [14, -16]]
    : [[-16, 22], [0, 0], [16, -22]];
  for (const [dy, dx2] of rows) {
    const left = curly
      ? blob([[176, 250 + dy], [130, 244 + dy + dx2 * 0.2], [96, 258 + dy]], 0.8, false)
      : { v: [[176, 250 + dy], [96, 244 + dy + dx2]], i: [[0, 0], [0, 0]], o: [[0, 0], [0, 0]], c: false };
    shapes.push(shape(left, { stroke: INK, strokeWidth: 5 }));
    shapes.push(shape(mirrorPath(left, 256), { stroke: INK, strokeWidth: 5 }));
  }
  return shapes;
};

export const cat = {
  id: 'cat',
  nameKey: 'characters.cat.name',
  palette: {
    main: '#b5c7d3',
    light: '#f4f7fa',
    accent: '#8fb4d9'
  },
  parts: [
    {
      id: 'tail',
      nameKey: 'parts.tail',
      depth: -3,
      pivot: [322, 408],
      defaultMotion: { type: 'wag', amp: 1.1, speed: 1 },
      variants: [
        { id: 'thin', nameKey: 'variants.sleek', shapes: makeTail('thin', { x: 316, y: 408, dir: 1, s: 1.1 }) },
        { id: 'striped', nameKey: 'variants.striped', shapes: makeTail('striped', { x: 316, y: 408, dir: 1, s: 1 }) },
        { id: 'ball', nameKey: 'variants.fluffy', shapes: makeTail('ball', { x: 316, y: 408, dir: 1, s: 1.15 }) }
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
          shapes: [shape(egg(256, 372, 90, 80, 76), { fill: 'main', stroke: INK, strokeWidth: 8 }), ...pawPair()]
        },
        {
          id: 'striped', nameKey: 'variants.striped',
          shapes: [
            shape(egg(256, 372, 90, 80, 76), { fill: 'main', stroke: INK, strokeWidth: 8 }),
            shape(blob([[206, 322], [250, 310], [296, 322], [256, 344]], 1), { fill: 'accent', opacity: 0.8 }),
            shape(blob([[186, 360], [216, 352], [226, 376], [190, 384]], 1), { fill: 'accent', opacity: 0.8 }),
            shape(mirrorPath(blob([[186, 360], [216, 352], [226, 376], [190, 384]], 1), 256), { fill: 'accent', opacity: 0.8 }),
            ...pawPair()
          ]
        },
        {
          id: 'fluffy', nameKey: 'variants.fluffy',
          shapes: [
            shape(egg(256, 372, 94, 82, 78), { fill: 'main', stroke: INK, strokeWidth: 8 }),
            shape(blob([[170, 380], [196, 366], [210, 392], [240, 378], [262, 400], [290, 380], [316, 398], [330, 424], [180, 428]], 1), { fill: 'light', stroke: INK, strokeWidth: 5 }),
            ...pawPair(430)
          ]
        }
      ]
    },
    {
      id: 'ears',
      nameKey: 'parts.ears',
      depth: 0,
      pivot: [256, 156],
      defaultMotion: { type: 'twitch', amp: 1, speed: 1.5 },
      variants: [
        { id: 'pointy', nameKey: 'variants.pointy', shapes: makeEars('pointy', { cx: 256, cy: 132, spread: 146, s: 1 }) },
        { id: 'folded', nameKey: 'variants.folded', shapes: makeEars('folded', { cx: 256, cy: 128, spread: 150, s: 1.05 }) },
        { id: 'round', nameKey: 'variants.round', shapes: makeEars('round', { cx: 256, cy: 136, spread: 144 }) }
      ]
    },
    {
      id: 'head',
      nameKey: 'parts.head',
      depth: 1,
      pivot: [256, 270],
      defaultMotion: { type: 'tilt', amp: 0.8, speed: 0.5 },
      variants: [
        { id: 'round', nameKey: 'variants.round', shapes: [shape(egg(256, 204, 116, 98, 94), { fill: 'main', stroke: INK, strokeWidth: 8 })] },
        {
          id: 'fluffy', nameKey: 'variants.fluffy',
          shapes: [
            shape(egg(256, 204, 116, 98, 94), { fill: 'main', stroke: INK, strokeWidth: 8 }),
            shape(blob([[150, 210], [118, 224], [146, 244], [124, 262], [162, 264]], 1), { fill: 'main', stroke: INK, strokeWidth: 6 }),
            shape(mirrorPath(blob([[150, 210], [118, 224], [146, 244], [124, 262], [162, 264]], 1), 256), { fill: 'main', stroke: INK, strokeWidth: 6 })
          ]
        },
        { id: 'sleek', nameKey: 'variants.sleek', shapes: [shape(egg(256, 204, 108, 100, 96), { fill: 'main', stroke: INK, strokeWidth: 8 })] }
      ]
    },
    {
      id: 'accessory',
      nameKey: 'parts.accessory',
      depth: 1,
      pivot: [256, 300],
      defaultMotion: { type: 'sway', amp: 0.3, speed: 1 },
      variants: [
        {
          id: 'bell', nameKey: 'variants.fancy',
          shapes: [
            shape(arc(256, 264, 62, Math.PI * 0.18, Math.PI * 0.82), { stroke: 'accent', strokeWidth: 13 }),
            shape(circle(256, 326, 14), { fill: '#ffd166', stroke: INK, strokeWidth: 5 }),
            shape(circle(256, 330, 3.5), { fill: INK })
          ]
        },
        {
          id: 'bowtie', nameKey: 'variants.heart',
          shapes: [
            shape(blob([[256, 306], [222, 288], [220, 320]], 1), { fill: 'accent', stroke: INK, strokeWidth: 5 }),
            shape(blob([[256, 306], [290, 288], [292, 320]], 1), { fill: 'accent', stroke: INK, strokeWidth: 5 }),
            shape(circle(256, 306, 9), { fill: 'light', stroke: INK, strokeWidth: 4 })
          ]
        },
        {
          id: 'scarf', nameKey: 'variants.soft',
          shapes: [
            shape(blob([[194, 284], [318, 284], [326, 316], [186, 316]], 1), { fill: 'accent', stroke: INK, strokeWidth: 6 }),
            shape(blob([[280, 310], [310, 310], [304, 366], [278, 356]], 1), { fill: 'accent', stroke: INK, strokeWidth: 6 })
          ]
        }
      ]
    },
    {
      id: 'eyes',
      nameKey: 'parts.eyes',
      depth: 3,
      pivot: [256, 196],
      defaultMotion: { type: 'blink', amp: 1, speed: 0.5 },
      variants: [
        { id: 'big', nameKey: 'variants.big', shapes: makeEyes('big', { cx: 256, cy: 196, gap: 78, s: 1.1 }) },
        { id: 'closedHappy', nameKey: 'variants.happy', shapes: makeEyes('closedHappy', { cx: 256, cy: 194, gap: 78, s: 1.1 }) },
        { id: 'sleepy', nameKey: 'variants.sleepy', shapes: makeEyes('sleepy', { cx: 256, cy: 198, gap: 78, s: 1.1 }) }
      ]
    },
    {
      id: 'brows',
      nameKey: 'parts.brows',
      depth: 3,
      pivot: [256, 154],
      defaultMotion: { type: 'none' },
      variants: [
        { id: 'arched', nameKey: 'variants.arched', shapes: makeBrows('arched', { cx: 256, cy: 156, gap: 82, s: 0.95 }) },
        { id: 'flat', nameKey: 'variants.thin', shapes: makeBrows('flat', { cx: 256, cy: 154, gap: 82, s: 0.85 }) },
        { id: 'angry', nameKey: 'variants.angry', shapes: makeBrows('angry', { cx: 256, cy: 152, gap: 82, s: 0.9 }) }
      ]
    },
    {
      id: 'mouth',
      nameKey: 'parts.mouth',
      depth: 3,
      pivot: [256, 254],
      defaultMotion: { type: 'none' },
      variants: [
        { id: 'cat', nameKey: 'variants.cat', shapes: [shape(ellipse(256, 246, 9, 6), { fill: 'blush' }), ...makeMouth('cat', { cx: 256, cy: 254, s: 1 })] },
        { id: 'smile', nameKey: 'variants.smile', shapes: makeMouth('smile', { cx: 256, cy: 254 }) },
        { id: 'tongue', nameKey: 'variants.open', shapes: makeMouth('tongue', { cx: 256, cy: 252, s: 0.9 }) }
      ]
    },
    {
      id: 'whiskers',
      nameKey: 'parts.whiskers',
      depth: 3,
      pivot: [256, 250],
      defaultMotion: { type: 'wiggle', amp: 0.5, speed: 1 },
      variants: [
        { id: 'long', nameKey: 'variants.long', shapes: whiskerSet(1) },
        { id: 'short', nameKey: 'variants.short', shapes: whiskerSet(0.6) },
        { id: 'curly', nameKey: 'variants.curly', shapes: whiskerSet(1, true) }
      ]
    },
    {
      id: 'blush',
      nameKey: 'parts.blush',
      depth: 3,
      pivot: [256, 238],
      defaultMotion: { type: 'sparkle', amp: 0.5, speed: 1 },
      variants: [
        { id: 'soft', nameKey: 'variants.soft', shapes: makeBlush('soft', { cx: 256, cy: 238, gap: 158 }) },
        { id: 'lines', nameKey: 'variants.striped', shapes: makeBlush('lines', { cx: 256, cy: 238, gap: 158 }) },
        { id: 'heart', nameKey: 'variants.heart', shapes: makeBlush('heart', { cx: 256, cy: 236, gap: 158, s: 0.9 }) }
      ]
    }
  ]
};
