import { L, type Text } from '@/lib/words';

/** x, y, width and height as parts of the page, from 0 to 1. */
export type Cell = [number, number, number, number];
export type Layout = { id: string; name: Text; /** Empty for the carousel, which makes one page per photo. */ cells: Cell[] };

const T = 1 / 3;

export const LAYOUTS: Layout[] = [
  { id: 'carousel', name: L('Carousel', 'Carousel'), cells: [] },
  { id: 'side', name: L('Side by side', 'Magkatabi'), cells: [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]] },
  { id: 'stack', name: L('Top and bottom', 'Taas at baba'), cells: [[0, 0, 1, 0.5], [0, 0.5, 1, 0.5]] },
  { id: 'big-two', name: L('One big, two small', 'Isang malaki, dalawang maliit'), cells: [[0, 0, 0.62, 1], [0.62, 0, 0.38, 0.5], [0.62, 0.5, 0.38, 0.5]] },
  { id: 'strips', name: L('Three strips', 'Tatlong strip'), cells: [[0, 0, 1, T], [0, T, 1, T], [0, 2 * T, 1, T]] },
  { id: 'four', name: L('Four', 'Apat'), cells: [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]] },
  { id: 'big-three', name: L('One big, three small', 'Isang malaki, tatlong maliit'), cells: [[0, 0, 1, 0.64], [0, 0.64, T, 0.36], [T, 0.64, T, 0.36], [2 * T, 0.64, T, 0.36]] },
  { id: 'six', name: L('Six', 'Anim'), cells: [0, 1, 2].flatMap((row) => [0, 1].map((col): Cell => [col / 2, row * T, 0.5, T])) },
];

export const PAGE_SIZES = [
  { id: 'post', name: L('Post 4:5', 'Post 4:5'), width: 1080, height: 1350 },
  { id: 'square', name: L('Square', 'Square'), width: 1080, height: 1080 },
  { id: 'story', name: L('Story 9:16', 'Story 9:16'), width: 1080, height: 1920 },
];

export const FRAMES = [
  { id: 'none', name: L('No border', 'Walang border'), color: '#000000', gap: 0 },
  { id: 'white', name: L('White', 'Puti'), color: '#FFFFFF', gap: 28 },
  { id: 'cream', name: L('Cream', 'Cream'), color: '#F3E9DA', gap: 28 },
  { id: 'black', name: L('Black', 'Itim'), color: '#111113', gap: 28 },
];

/** Which part of a photo shows when it is cropped: 0 = left or top, 1 = right or bottom. */
export type Focus = { x: number; y: number };
/** A little above the middle, so heads are not cut off. */
export const START_FOCUS: Focus = { x: 0.5, y: 0.3 };

/** The size of a photo that just covers a box, and how much of it is hidden on each axis. */
export function cover(photo: { width: number; height: number }, box: { width: number; height: number }) {
  const scale = Math.max(box.width / photo.width, box.height / photo.height);
  const [width, height] = [photo.width * scale, photo.height * scale];
  return { scale, width, height, hiddenX: width - box.width, hiddenY: height - box.height };
}

/** Turns a layout into pixel boxes, with the same gap around and between photos. */
export function cellBoxes(cells: Cell[], width: number, height: number, gap: number) {
  const w = width - gap;
  const h = height - gap;
  return cells.map(([x, y, cw, ch]) => ({ x: gap + x * w, y: gap + y * h, width: cw * w - gap, height: ch * h - gap }));
}
