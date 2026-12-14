/**
 * fox.js — хитрая пастельная лисичка с пушистым хвостом.
 */
import { ellipse, egg, blob, roundedPoly, mirrorPath, shape } from '../shapeLib.js';
import { makeEyes, makeBrows, makeMouth, makeBlush, makeEars, makeTail } from '../partMakers.js';

const INK = 'ink';

const pawPair = (y = 424) => [
  shape(blob([[206, y], [246, y], [246, y + 38], [206, y + 38]], 1), { fill: 'light', stroke: INK, strokeWidth: 6 }),
  shape(blob([[266, y], [306, y], [306, y + 38], [266, y + 38]], 1), { fill: 'light', stroke: INK, strokeWidth: 6 })
];

const headVariants = {
  round: [shape(egg(256, 205, 118, 100, 96), { fill: 'main', stroke: INK, strokeWidth: 8 })],
  fluffy: [
    shape(egg(256, 205, 118, 100, 96), { fill: 'main', stroke: INK, strokeWidth: 8 }),
    // щёчные пучки шерсти
    shape(blob([[148, 200], [112, 214], [140, 236], [116, 252], [158, 258]], 1), { fill: 'main', stroke: INK, strokeWidth: 6 }),
    shape(mirrorPath(blob([[148, 200], [112, 214], [140, 236], [116, 252], [158, 258]], 1), 256), { fill: 'main', stroke: INK, strokeWidth: 6 })
  ],
  slim: [
    shape(egg(256, 205, 106, 104, 98), { fill: 'main', stroke: INK, strokeWidth: 8 }),
    // острая мордочка снизу
    shape(blob([[206, 250], [256, 312], [306, 250], [256, 268]], 1), { fill: 'main', stroke: INK, strokeWidth: 7 })
  ]
};

export const fox = {
  id: 'fox',
  nameKey: 'characters.fox.name',
  palette: {
    main: '#f7b267',
    light: '#fff3e4',
    accent: '#e89a6c'
  },
  parts: [
    {
      id: 'tail',
      nameKey: 'parts.tail',
      depth: -3,
      pivot: [330, 400],
      defaultMotion: { type: 'wag', amp: 1, speed: 1.5 },
      variants: [
        { id: 'bushy', nameKey: 'variants.bushy', shapes: makeTail('bushy', { x: 322, y: 404, dir: 1, s: 1.08 }) },
        { id: 'striped', nameKey: 'variants.striped', shapes: makeTail('striped', { x: 322, y: 404, dir: 1, s: 1.08 }) },
        { id: 'ball', nameKey: 'variants.fluffy', shapes: makeTail('ball', { x: 322, y: 404, dir: 1, s: 1.2 }) }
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
          shapes: [shape(egg(256, 372, 92, 82, 76), { fill: 'main', stroke: INK, strokeWidth: 8 }), ...pawPair()]
        },
        {
          id: 'fluffy', nameKey: 'variants.fluffy',
          shapes: [
            shape(egg(256, 372, 92, 82, 76), { fill: 'main', stroke: INK, strokeWidth: 8 }),
            // пушистая спинка
            shape(blob([[186, 330], [214, 310], [240, 322], [262, 306], [290, 318], [318, 302], [328, 330], [256, 344]], 1), { fill: 'main', stroke: INK, strokeWidth: 6 }),
            ...pawPair()
          ]
        },
        {
          id: 'vest', nameKey: 'variants.sporty',
          shapes: [
            shape(egg(256, 372, 92, 82, 76), { fill: 'main', stroke: INK, strokeWidth: 8 }),
            shape(blob([[190, 340], [322, 340], [316, 420], [196, 420]], 1), { fill: 'accent', stroke: INK, strokeWidth: 6 }),
            ...pawPair()
          ]
        }
      ]
    },
    {
      id: 'chestFur',
      nameKey: 'parts.chestFur',
      depth: 0,
      pivot: [256, 330],
      defaultMotion: { type: 'breathe', amp: 0.6, speed: 1 },
      variants: [
        {
          id: 'fluffy', nameKey: 'variants.fluffy',
          shapes: [shape(blob([
            [256, 296], [300, 314], [280, 326], [304, 348], [268, 346], [256, 392],
            [244, 346], [208, 348], [232, 326], [212, 314]
          ], 1), { fill: 'light', stroke: INK, strokeWidth: 5 })]
        },
        { id: 'round', nameKey: 'variants.round', shapes: [shape(ellipse(256, 348, 56, 48), { fill: 'light', stroke: INK, strokeWidth: 5 })] },
        { id: 'small', nameKey: 'variants.tiny', shapes: [shape(ellipse(256, 340, 34, 28), { fill: 'light', stroke: INK, strokeWidth: 5 })] }
      ]
    },
    {
      id: 'ears',
      nameKey: 'parts.ears',
      depth: 0,
      pivot: [256, 158],
      defaultMotion: { type: 'twitch', amp: 0.9, speed: 1 },
      variants: [
        { id: 'pointy', nameKey: 'variants.pointy', shapes: makeEars('pointy', { cx: 256, cy: 134, spread: 152, s: 1.05 }) },
        { id: 'tufted', nameKey: 'variants.bushy', shapes: makeEars('tufted', { cx: 256, cy: 134, spread: 152, s: 1.05 }) },
        { id: 'round', nameKey: 'variants.round', shapes: makeEars('round', { cx: 256, cy: 138, spread: 148, s: 1.05 }) }
      ]
    },
    {
      id: 'head',
      nameKey: 'parts.head',
      depth: 1,
      pivot: [256, 272],
      defaultMotion: { type: 'tilt', amp: 0.8, speed: 0.5 },
      variants: [
        { id: 'round', nameKey: 'variants.round', shapes: headVariants.round },
        { id: 'fluffy', nameKey: 'variants.fluffy', shapes: headVariants.fluffy },
        { id: 'slim', nameKey: 'variants.sleek', shapes: headVariants.slim }
      ]
    },
    {
      id: 'snout',
      nameKey: 'parts.snout',
      depth: 2,
      pivot: [256, 250],
      defaultMotion: { type: 'none' },
      variants: [
        {
          id: 'round', nameKey: 'variants.round',
          shapes: [
            shape(egg(256, 254, 48, 27, 31), { fill: 'light', stroke: INK, strokeWidth: 5 }),
            shape(blob([[244, 238], [268, 238], [262, 252], [256, 258], [250, 252]], 1), { fill: INK })
          ]
        },
        {
          id: 'pointy', nameKey: 'variants.pointy',
          shapes: [
            shape(blob([[208, 244], [256, 236], [304, 244], [256, 296]], 1), { fill: 'light', stroke: INK, strokeWidth: 5 }),
            shape(blob([[244, 244], [268, 244], [262, 258], [256, 264], [250, 258]], 1), { fill: INK })
          ]
        },
        {
          id: 'small', nameKey: 'variants.tiny',
          shapes: [
            shape(ellipse(256, 256, 32, 22), { fill: 'light', stroke: INK, strokeWidth: 5 }),
            shape(blob([[248, 248], [264, 248], [260, 258], [256, 262], [252, 258]], 1), { fill: INK })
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
        { id: 'big', nameKey: 'variants.big', shapes: makeEyes('big', { cx: 256, cy: 198, gap: 82, s: 1.05 }) },
        { id: 'wink', nameKey: 'variants.wink', shapes: makeEyes('wink', { cx: 256, cy: 198, gap: 82, s: 1.05 }) },
        { id: 'surprised', nameKey: 'variants.surprised', shapes: makeEyes('surprised', { cx: 256, cy: 198, gap: 82, s: 1.05 }) }
      ]
    },
    {
      id: 'brows',
      nameKey: 'parts.brows',
      depth: 3,
      pivot: [256, 156],
      defaultMotion: { type: 'none' },
      variants: [
        { id: 'arched', nameKey: 'variants.arched', shapes: makeBrows('arched', { cx: 256, cy: 158, gap: 86 }) },
        { id: 'angry', nameKey: 'variants.angry', shapes: makeBrows('angry', { cx: 256, cy: 156, gap: 86 }) },
        { id: 'flat', nameKey: 'variants.thin', shapes: makeBrows('flat', { cx: 256, cy: 156, gap: 86, s: 0.9 }) }
      ]
    },
    {
      id: 'mouth',
      nameKey: 'parts.mouth',
      depth: 3,
      pivot: [256, 264],
      defaultMotion: { type: 'none' },
      variants: [
        { id: 'smile', nameKey: 'variants.smile', shapes: makeMouth('smile', { cx: 256, cy: 264, s: 0.95 }) },
        { id: 'fang', nameKey: 'variants.spiky', shapes: makeMouth('fang', { cx: 256, cy: 262, s: 0.95 }) },
        { id: 'open', nameKey: 'variants.open', shapes: makeMouth('open', { cx: 256, cy: 262, s: 0.9 }) }
      ]
    },
    {
      id: 'blush',
      nameKey: 'parts.blush',
      depth: 3,
      pivot: [256, 240],
      defaultMotion: { type: 'sparkle', amp: 0.5, speed: 1 },
      variants: [
        { id: 'soft', nameKey: 'variants.soft', shapes: makeBlush('soft', { cx: 256, cy: 240, gap: 168 }) },
        { id: 'lines', nameKey: 'variants.striped', shapes: makeBlush('lines', { cx: 256, cy: 240, gap: 168 }) },
        { id: 'heart', nameKey: 'variants.heart', shapes: makeBlush('heart', { cx: 256, cy: 238, gap: 168, s: 0.9 }) }
      ]
    }
  ]
};
