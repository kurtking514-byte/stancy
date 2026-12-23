import { memo, useId, useMemo } from 'react';
import Svg, { Circle, Defs, G, Mask, Path, Rect, Text as SvgText } from 'react-native-svg';

import type { Pose } from '@/data/poses';
import { buildFigures, type Stroke } from '@/lib/figure';
import { colors } from '@/lib/theme';

const LINE = 1.5;

const toPath = ({ points, closed }: Stroke) =>
  points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + (closed ? ' Z' : '');

function Strokes({ strokes, grow, color }: { strokes: Stroke[]; grow: number; color: string }) {
  return strokes.map((s, i) => (
    <Path
      key={i}
      d={toPath(s)}
      stroke={color}
      strokeWidth={s.width + grow * 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill={s.closed ? color : 'none'}
    />
  ));
}

type Props = {
  pose: Pose;
  width: number;
  height: number;
  color?: string;
  /** Adds a dark edge so the outline also shows on bright backgrounds. */
  edge?: boolean;
  /** Set when the outline is shown mirrored, so the group numbers stay readable. */
  flipped?: boolean;
};

/** Heads this close in height count as the same row. */
const ROW = 18;

/** Group numbers go row by row from the back, left to right, no matter which body is drawn first. */
function numberFor(heads: [number, number][], i: number) {
  const row = ([, y]: [number, number]) => heads.filter(([, other]) => other < y - ROW).length;
  const before = (a: [number, number], b: [number, number]) => row(a) < row(b) || (row(a) === row(b) && a[0] < b[0]);
  return heads.filter((h) => before(h, heads[i])).length + 1;
}

/**
 * Draws only the outline of the body. The mask paints each part white, then
 * paints a slightly thinner dark copy on top, so just a line is left.
 */
export const PoseOutline = memo(function PoseOutline({ pose, width, height, color = '#FFFFFF', edge, flipped }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const { shapes, bounds } = useMemo(() => buildFigures(pose.figures), [pose]);
  const area = { x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height };

  const heads = shapes.map((s): [number, number] => [s.head[0], s.head[1]]);

  const layer = (name: string, grow: number, inside: string) => (
    <Mask id={`${id}${name}`} maskUnits="userSpaceOnUse" {...area}>
      {shapes.map((shape, s) => (
        <G key={s}>
          {shape.groups.map((group, g) => (
            <G key={g}>
              <Strokes strokes={group} grow={grow} color="#FFFFFF" />
              <Strokes strokes={group} grow={-grow} color={inside} />
            </G>
          ))}
          {shape.phone && (
            <Rect
              x={shape.phone[0] - 6}
              y={shape.phone[1] - 15}
              width={12}
              height={22}
              rx={2.5}
              fill={inside}
              stroke="#FFFFFF"
              strokeWidth={grow * 2}
            />
          )}
        </G>
      ))}
    </Mask>
  );

  return (
    <Svg width={width} height={height} viewBox={`${area.x} ${area.y} ${area.width} ${area.height}`}>
      <Defs>
        {edge ? layer('edge', LINE * 0.95, '#000000') : null}
        {layer('line', LINE / 2, '#383838')}
      </Defs>
      {edge ? <Rect {...area} fill="#000000" opacity={0.55} mask={`url(#${id}edge)`} /> : null}
      <Rect {...area} fill={color} mask={`url(#${id}line)`} />
      {shapes.length > 2
        ? shapes.map(({ head: [x, y] }, i) => (
            <G key={i}>
              <Circle cx={x} cy={y} r={8} fill={colors.accent} />
              <SvgText x={flipped ? -x : x} y={y + 4} fontSize={11} fontWeight="bold" textAnchor="middle" fill={colors.onAccent} transform={flipped ? 'scale(-1 1)' : undefined}>
                {numberFor(heads, i)}
              </SvgText>
            </G>
          ))
        : null}
    </Svg>
  );
});
