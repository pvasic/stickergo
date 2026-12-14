/**
 * bird.js — круглая пастельно-мятная птичка с хохолком и машущими крыльями.
 */
import { ellipse, circle, egg, blob, roundedPoly, mirrorPath, rotatePath, shape } from '../shapeLib.js';
import { makeEyes, makeBrows, makeBlush, makeTail } from '../partMakers.js';

const INK = 'ink';
const BEAK = '#ffd166';
const FEET = '#f7b267';

const wingShape = blob([
  [180, 292], [146, 316], [136, 372], [164, 390], [192, 348], [194, 310]
], 1);

const feetPair = (toeStyle) => {
  const shapes = [];
  for (const x of [228, 284]) {
    shapes.push(shape({ v: [[x, 404], [x, 442]], i: [[0, 0], [0, 0]], o: [[0, 0], [0, 0]], c: false }, { stroke: FEET, strokeWidth: 9 }));
    if (toeStyle === 'webbed') {
      shapes.push(shape(blob([[x - 18, 448], [x + 18, 448], [x + 12, 462], [x - 12, 462]], 1), { fill: FEET, stroke: INK, strokeWidth: 4 }));
    } else {
      shapes.push(shape({ v: [[x - 16, 452], [x, 442], [x + 16, 452]], i: [[0, 0], [0, 0], [0, 0]], o: [[0, 0], [0, 0], [0, 0]], c: false }, { stroke: FEET, strokeWidth: 7 }));
    }
  }
  return shapes;
};

const crestFeather = (dx, tilt, len) =>
  shape(rotatePath(blob([[252 + dx, 116], [250 + dx, 116 - len], [264 + dx, 116 - len * 0.7], [260 + dx, 118]], 1), tilt, 256 + dx, 118), { fill: 'accent', stroke: INK, strokeWidth: 5 });

export const bird = {
  id: 'bird',
  nameKey: 'characters.bird.name',
  palette: {
    main: '#a8edea',
    light: '#f2fbfa',
    accent: '#6aa9de'
  },
  parts: [
    {
      id: 'tail',
      nameKey: 'parts.tail',
      depth: -3,
      pivot: [300, 392],
      defaultMotion: { type: 'wag', amp: 0.8, speed: 1.5 },
      variants: [
        { id: 'plume', nameKey: 'variants.feathery', shapes: makeTail('plume', { x: 298, y: 398, dir: 1, s: 1 }) },
        { id: 'fan', nameKey: 'variants.wide', shapes: makeTail('fan', { x: 296, y: 396, dir: 1, s: 1.05 }) },
        { id: 'long', nameKey: 'variants.long', shapes: makeTail('thin', { x: 298, y: 398, dir: 1, s: 0.95 }) }
      ]
    },
    {
      id: 'feet',
      nameKey: 'parts.feet',
      depth: -2,
      pivot: [256, 420],
      defaultMotion: { type: 'none' },
      variants: [
        { id: 'thin', nameKey: 'variants.thin', shapes: feetPair('thin') },
        { id: 'webbed', nameKey: 'variants.wide', shapes: feetPair('webbed') },
        { id: 'tiny', nameKey: 'variants.tiny', shapes: feetPair('thin').slice(0, 2) }
      ]
    },
    {
      id: 'body',
      nameKey: 'parts.body',
      depth: -1,
      pivot: [256, 350],
      defaultMotion: { type: 'breathe', amp: 1, speed: 1 },
      variants: [
        {
          id: 'round', nameKey: 'variants.round',
          shapes: [
            shape(egg(256, 336, 96, 92, 98), { fill: 'main', stroke: INK, strokeWidth: 8 }),
            shape(ellipse(256, 356, 62, 62), { fill: 'light', stroke: INK, strokeWidth: 5 })
          ]
        },
        {
          id: 'slim', nameKey: 'variants.sleek',
          shapes: [
            shape(egg(256, 336, 84, 94, 98), { fill: 'main', stroke: INK, strokeWidth: 8 }),
            shape(ellipse(256, 358, 52, 60), { fill: 'light', stroke: INK, strokeWidth: 5 })
          ]
        },
        {
          id: 'fluffy', nameKey: 'variants.fluffy',
          shapes: [
            shape(egg(256, 336, 100, 94, 100), { fill: 'main', stroke: INK, strokeWidth: 8 }),
            shape(ellipse(256, 358, 66, 64), { fill: 'light', stroke: INK, strokeWidth: 5 }),
            // пух по бокам
            shape(blob([[162, 322], [182, 310], [196, 334], [172, 348]], 1), { fill: 'main', stroke: INK, strokeWidth: 5 }),
            shape(mirrorPath(blob([[162, 322], [182, 310], [196, 334], [172, 348]], 1), 256), { fill: 'main', stroke: INK, strokeWidth: 5 })
          ]
        }
      ]
    },
    {
      id: 'wingLeft',
      nameKey: 'parts.wingLeft',
      depth: 0,
      pivot: [186, 300],
      motionPhase: Math.PI,
      defaultMotion: { type: 'flap', amp: 1, speed: 1.5 },
      variants: [
        { id: 'round', nameKey: 'variants.round', shapes: [shape(wingShape, { fill: 'accent', stroke: INK, strokeWidth: 7 })] },
        {
          id: 'pointy', nameKey: 'variants.pointy',
          shapes: [shape(blob([[180, 292], [138, 306], [122, 366], [158, 392], [190, 346], [194, 310]], 1), { fill: 'accent', stroke: INK, strokeWidth: 7 })]
        },
        {
          id: 'tiny', nameKey: 'variants.tiny',
          shapes: [shape(ellipse(176, 336, 26, 40), { fill: 'accent', stroke: INK, strokeWidth: 6 })]
        }
      ]
    },
    {
      id: 'wingRight',
      nameKey: 'parts.wingRight',
      depth: 0,
      pivot: [326, 300],
      defaultMotion: { type: 'flap', amp: 1, speed: 1.5 },
      variants: [
        { id: 'round', nameKey: 'variants.round', shapes: [shape(mirrorPath(wingShape, 256), { fill: 'accent', stroke: INK, strokeWidth: 7 })] },
        {
          id: 'pointy', nameKey: 'variants.pointy',
          shapes: [shape(mirrorPath(blob([[180, 292], [138, 306], [122, 366], [158, 392], [190, 346], [194, 310]], 1), 256), { fill: 'accent', stroke: INK, strokeWidth: 7 })]
        },
        {
          id: 'tiny', nameKey: 'variants.tiny',
          shapes: [shape(ellipse(336, 336, 26, 40), { fill: 'accent', stroke: INK, strokeWidth: 6 })]
        }
      ]
    },
    {
      id: 'head',
      nameKey: 'parts.head',
      depth: 1,
      pivot: [256, 240],
      defaultMotion: { type: 'nod', amp: 0.8, speed: 1 },
      variants: [
        { id: 'round', nameKey: 'variants.round', shapes: [shape(circle(256, 180, 90), { fill: 'main', stroke: INK, strokeWidth: 8 })] },
        {
          id: 'fluffy', nameKey: 'variants.fluffy',
          shapes: [
            shape(circle(256, 180, 90), { fill: 'main', stroke: INK, strokeWidth: 8 }),
            // пух на щеках
            shape(blob([[172, 188], [152, 202], [170, 220], [186, 208]], 1), { fill: 'main', stroke: INK, strokeWidth: 5 }),
            shape(mirrorPath(blob([[172, 188], [152, 202], [170, 220], [186, 208]], 1), 256), { fill: 'main', stroke: INK, strokeWidth: 5 })
          ]
        },
        { id: 'small', nameKey: 'variants.small', shapes: [shape(circle(256, 182, 82), { fill: 'main', stroke: INK, strokeWidth: 8 })] }
      ]
    },
    {
      id: 'crest',
      nameKey: 'parts.crest',
      depth: 2,
      pivot: [256, 116],
      defaultMotion: { type: 'sway', amp: 1, speed: 1.5 },
      variants: [
        {
          id: 'triple', nameKey: 'variants.feathery',
          shapes: [crestFeather(-16, -22, 44), crestFeather(0, 0, 56), crestFeather(16, 22, 44)]
        },
        { id: 'single', nameKey: 'variants.plume', shapes: [crestFeather(0, -6, 66)] },
        {
          id: 'punk', nameKey: 'variants.spiky',
          shapes: [shape(blob([[228, 118], [238, 66], [254, 100], [272, 58], [280, 104], [296, 80], [292, 122]], 0.6), { fill: 'accent', stroke: INK, strokeWidth: 5 })]
        }
      ]
    },
    {
      id: 'beak',
      nameKey: 'parts.beak',
      depth: 2,
      pivot: [256, 212],
      defaultMotion: { type: 'none' },
      variants: [
        {
          id: 'small', nameKey: 'variants.tiny',
          shapes: [shape(roundedPoly([[238, 206], [274, 206], [256, 234]], 8), { fill: BEAK, stroke: INK, strokeWidth: 5 })]
        },
        {
          id: 'long', nameKey: 'variants.long',
          shapes: [shape(roundedPoly([[242, 204], [270, 204], [256, 248]], 7), { fill: BEAK, stroke: INK, strokeWidth: 5 })]
        },
        {
          id: 'open', nameKey: 'variants.open',
          shapes: [
            shape(roundedPoly([[236, 204], [276, 204], [256, 226]], 7), { fill: BEAK, stroke: INK, strokeWidth: 5 }),
            shape(roundedPoly([[242, 230], [270, 230], [256, 248]], 6), { fill: '#f4a259', stroke: INK, strokeWidth: 4 })
          ]
        }
      ]
    },
    {
      id: 'eyes',
      nameKey: 'parts.eyes',
      depth: 3,
      pivot: [256, 170],
      defaultMotion: { type: 'blink', amp: 1, speed: 0.5 },
      variants: [
        { id: 'big', nameKey: 'variants.big', shapes: makeEyes('big', { cx: 256, cy: 170, gap: 64, s: 1.02 }) },
        { id: 'surprised', nameKey: 'variants.surprised', shapes: makeEyes('surprised', { cx: 256, cy: 170, gap: 64, s: 0.95 }) },
        { id: 'closedHappy', nameKey: 'variants.happy', shapes: makeEyes('closedHappy', { cx: 256, cy: 168, gap: 64, s: 0.95 }) }
      ]
    },
    {
      id: 'brows',
      nameKey: 'parts.brows',
      depth: 3,
      pivot: [256, 134],
      defaultMotion: { type: 'none' },
      variants: [
        { id: 'arched', nameKey: 'variants.arched', shapes: makeBrows('arched', { cx: 256, cy: 136, gap: 66, s: 0.85 }) },
        { id: 'angry', nameKey: 'variants.angry', shapes: makeBrows('angry', { cx: 256, cy: 134, gap: 66, s: 0.8 }) },
        { id: 'flat', nameKey: 'variants.thin', shapes: makeBrows('flat', { cx: 256, cy: 134, gap: 66, s: 0.75 }) }
      ]
    },
    {
      id: 'blush',
      nameKey: 'parts.blush',
      depth: 3,
      pivot: [256, 204],
      defaultMotion: { type: 'sparkle', amp: 0.5, speed: 1 },
      variants: [
        { id: 'soft', nameKey: 'variants.soft', shapes: makeBlush('soft', { cx: 256, cy: 204, gap: 128, s: 0.95 }) },
        { id: 'lines', nameKey: 'variants.striped', shapes: makeBlush('lines', { cx: 256, cy: 204, gap: 128, s: 0.95 }) },
        { id: 'heart', nameKey: 'variants.heart', shapes: makeBlush('heart', { cx: 256, cy: 202, gap: 128, s: 0.85 }) }
      ]
    }
  ]
};
