// Turns a simple description of a body (joint angles) into shapes that
// PoseOutline can draw. Angles are in degrees: 0 = straight down,
// 90 = to the right of the screen, -90 = to the left, 180 = straight up.

export type Limb = {
  /** Angle of the upper part (upper arm or thigh), then the lower part. */
  a: [number, number];
  /** Length of each part, 1 = full length. Use less when it points at the camera. */
  s?: [number, number];
  /** "body" (the default) joins the body outline. "front" is drawn over it, "back" behind it. */
  layer?: 'back' | 'body' | 'front';
};

export type Figure = {
  /** Sideways position. 0 is the middle. */
  x?: number;
  /** How far the upper body leans, in degrees. Positive = to the right. */
  lean?: number;
  /** Body width: 1 = facing the camera, about 0.4 = seen from the side. */
  turn?: number;
  /** Moves the head sideways a little. */
  headShift?: number;
  armL: Limb;
  armR: Limb;
  legL: Limb;
  legR: Limb;
  /** Direction each foot points. */
  feet?: [number, number];
  /** 1 = normal. Use a little less for people standing farther back. */
  scale?: number;
  /** Lifts the person off the ground: farther back, on a step, or jumping. */
  lift?: number;
  /** Draws a phone in this hand, for mirror selfies. */
  phone?: 'L' | 'R';
};

type Point = [number, number];
export type Stroke = { points: Point[]; width: number; closed?: boolean };
/** Shapes in one group share a single outline. Later groups cover earlier ones. */
export type FigureShape = { groups: Stroke[][]; phone?: Point; head: Point };
export type Bounds = { x: number; y: number; width: number; height: number };

const TORSO = 56;
const ARM: Point = [29, 26];
const LEG: Point = [44, 42];

function step([x, y]: Point, angle: number, length: number): Point {
  const r = (angle * Math.PI) / 180;
  return [x + Math.sin(r) * length, y + Math.cos(r) * length];
}

function limbPoints(start: Point, limb: Limb, lengths: Point): [Point, Point, Point] {
  const scale = limb.s ?? [1, 1];
  const middle = step(start, limb.a[0], lengths[0] * scale[0]);
  const end = step(middle, limb.a[1], lengths[1] * scale[1]);
  return [start, middle, end];
}

/** A limb part that gets thinner from one end to the other, with round ends. */
function taper(a: Point, b: Point, from: number, to: number): Stroke[] {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const nx = -(b[1] - a[1]) / length;
  const ny = (b[0] - a[0]) / length;
  const edge = 2; // rounding of the corners
  const p = (from - edge) / 2;
  const q = (to - edge) / 2;
  return [
    {
      points: [
        [a[0] + nx * p, a[1] + ny * p],
        [b[0] + nx * q, b[1] + ny * q],
        [b[0] - nx * q, b[1] - ny * q],
        [a[0] - nx * p, a[1] - ny * p],
      ],
      width: edge,
      closed: true,
    },
    { points: [a, a], width: from },
    { points: [b, b], width: to },
  ];
}

function buildFigure(f: Figure): FigureShape {
  const turn = f.turn ?? 1;
  const lean = ((f.lean ?? 0) * Math.PI) / 180;
  const hip: Point = [f.x ?? 0, 0];
  const up: Point = [Math.sin(lean), -Math.cos(lean)];
  const right: Point = [Math.cos(lean), Math.sin(lean)];
  const at = (along: number, side: number): Point => [
    hip[0] + up[0] * along + right[0] * side,
    hip[1] + up[1] * along + right[1] * side,
  ];

  const headAt = (along: number) => at(along, f.headShift ?? 0);
  const body: Stroke[] = [
    {
      points: [at(TORSO, -16 * turn), at(26, -9 * turn), at(0, -10 * turn), at(0, 10 * turn), at(26, 9 * turn), at(TORSO, 16 * turn), at(TORSO + 6, 2 * turn), at(TORSO + 6, -2 * turn)],
      width: 10,
      closed: true,
    },
    { points: [at(TORSO, 0), headAt(TORSO + 20)], width: 9 },
    { points: [headAt(TORSO + 21), headAt(TORSO + 28)], width: 21 },
  ];

  const back: Stroke[] = [];
  const front: Stroke[][] = [];
  const add = (limb: Limb, strokes: Stroke[]) => {
    const layer = limb.layer ?? 'body';
    if (layer === 'back') back.push(...strokes);
    else if (layer === 'body') body.push(...strokes);
    else front.push(strokes);
  };

  const feet = f.feet ?? [-35, 35];
  ([[f.legL, -1], [f.legR, 1]] as const).forEach(([limb, side], i) => {
    const [a, b, c] = limbPoints(at(0, side * 7 * turn), limb, LEG);
    add(limb, [
      ...taper(a, b, 17, 11.5),
      ...taper(b, c, 11.5, 7.5),
      { points: [c, step(c, feet[i], 8)], width: 8 },
    ]);
  });

  let phone: Point | undefined;
  ([[f.armL, -1, 'L'], [f.armR, 1, 'R']] as const).forEach(([limb, side, name]) => {
    const [a, b, c] = limbPoints(at(TORSO - 1, side * 17 * turn), limb, ARM);
    if (f.phone === name) phone = c;
    add(limb, [
      ...taper(a, b, 10.5, 8),
      ...taper(b, c, 8, 6),
      { points: [c, step(c, limb.a[1], 5)], width: 7.5 },
    ]);
  });

  return { groups: [back, body, ...front].filter((g) => g.length > 0), phone, head: headAt(TORSO + 24) };
}

function boundsOf(shapes: FigureShape[]) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const stroke of shapes.flatMap((s) => s.groups.flat())) {
    for (const [x, y] of stroke.points) {
      const r = stroke.width / 2;
      minX = Math.min(minX, x - r);
      minY = Math.min(minY, y - r);
      maxX = Math.max(maxX, x + r);
      maxY = Math.max(maxY, y + r);
    }
  }
  return { minX, minY, maxX, maxY };
}

/** Builds every person in a pose, standing on the same ground line. */
export function buildFigures(figures: Figure[]): { shapes: FigureShape[]; bounds: Bounds } {
  const shapes = figures.map((figure) => {
    const shape = buildFigure(figure);
    const scale = figure.scale ?? 1;
    const lift = figure.lift ?? 0;
    const middle = figure.x ?? 0;
    const ground = boundsOf([shape]).maxY;
    const move = ([x, y]: Point): Point => [middle + (x - middle) * scale, (y - ground) * scale - lift];
    return {
      groups: shape.groups.map((g) => g.map((s) => ({ ...s, width: s.width * scale, points: s.points.map(move) }))),
      phone: shape.phone && move(shape.phone),
      head: move(shape.head),
    };
  });
  const b = boundsOf(shapes);
  const pad = 5;
  return {
    shapes,
    bounds: { x: b.minX - pad, y: b.minY - pad, width: b.maxX - b.minX + pad * 2, height: b.maxY - b.minY + pad * 2 },
  };
}
