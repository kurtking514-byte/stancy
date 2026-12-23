// The orange date that old film cameras printed in the corner.
// Each digit is drawn from up to 7 short lines, so no font is needed.

type Line = [number, number, number, number];

// A digit is 1 wide and 2 tall.
const LINES: Record<string, Line> = {
  a: [0.12, 0, 0.88, 0],
  b: [1, 0.12, 1, 0.88],
  c: [1, 1.12, 1, 1.88],
  d: [0.12, 2, 0.88, 2],
  e: [0, 1.12, 0, 1.88],
  f: [0, 0.12, 0, 0.88],
  g: [0.12, 1, 0.88, 1],
};
const DIGITS = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];

/** '26 12 23, the way Japanese film cameras wrote it: year, month, day. */
export function stampText(time: number): string {
  const d = new Date(time);
  const two = (n: number) => String(n % 100).padStart(2, '0');
  return `'${two(d.getFullYear())} ${two(d.getMonth() + 1)} ${two(d.getDate())}`;
}

/** The stamp as an SVG path in the bottom right corner of a photo this big. */
export function dateStamp(time: number, width: number, height: number): { path: string; line: number } {
  const size = Math.min(width, height) * 0.02;
  const text = stampText(time);
  const widths = [...text].map((c) => (c === ' ' ? 0.9 : c === "'" ? 0.6 : 1.55));
  let x = width - size * (widths.reduce((sum, w) => sum + w, 0) + 1.6);
  const y = height - size * 4;
  let path = '';
  const add = ([x1, y1, x2, y2]: Line) => {
    path += `M${(x + x1 * size).toFixed(2)} ${(y + y1 * size).toFixed(2)}L${(x + x2 * size).toFixed(2)} ${(y + y2 * size).toFixed(2)}`;
  };
  [...text].forEach((c, i) => {
    if (c === "'") add([0.15, 0, 0.05, 0.4]);
    else if (c !== ' ') [...DIGITS[Number(c)]].forEach((name) => add(LINES[name]));
    x += widths[i] * size;
  });
  return { path, line: size * 0.24 };
}

export const STAMP_COLOR = '#FF8A3C';
export const STAMP_GLOW = 'rgba(255, 70, 0, 0.55)';
