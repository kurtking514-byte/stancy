import { L, type Text } from '@/lib/words';

/** A color matrix: 4 rows (red, green, blue, alpha) of 5 numbers. */
export type ColorMatrix = number[];
export type Filter = { id: string; name: Text; matrix: ColorMatrix };

const NONE: ColorMatrix = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0];

/** saturation and contrast: 1 = no change. lift and tints: -1 to 1. */
function make({ saturation = 1, contrast = 1, lift = 0, red = 1, green = 1, blue = 1 }): ColorMatrix {
  const [lr, lg, lb] = [0.2126 * (1 - saturation), 0.7152 * (1 - saturation), 0.0722 * (1 - saturation)];
  const base = 0.5 * (1 - contrast) + lift;
  const row = (gain: number, r: number, g: number, b: number) => [gain * contrast * (lr + r), gain * contrast * (lg + g), gain * contrast * (lb + b), 0, base * gain];
  return [
    ...row(red, saturation, 0, 0),
    ...row(green, 0, saturation, 0),
    ...row(blue, 0, 0, saturation),
    0, 0, 0, 1, 0,
  ];
}

export const FILTERS: Filter[] = [
  { id: 'none', name: L('Original', 'Original'), matrix: NONE },
  { id: 'warm', name: L('Warm', 'Warm'), matrix: make({ saturation: 1.08, contrast: 1.03, lift: 0.01, red: 1.08, green: 1.01, blue: 0.88 }) },
  { id: 'soft', name: L('Soft', 'Soft'), matrix: make({ saturation: 0.9, contrast: 0.86, lift: 0.05, red: 1.02, blue: 0.99 }) },
  { id: 'bright', name: L('Bright', 'Bright'), matrix: make({ saturation: 1.12, contrast: 1.05, lift: 0.07 }) },
  { id: 'film', name: L('Film', 'Film'), matrix: make({ saturation: 0.78, contrast: 0.92, lift: 0.03, red: 1.04, green: 1.01, blue: 0.93 }) },
  { id: 'cool', name: L('Cool', 'Cool'), matrix: make({ saturation: 0.98, contrast: 1.04, red: 0.93, blue: 1.09 }) },
  { id: 'mono', name: L('Black & white', 'Black & white'), matrix: make({ saturation: 0, contrast: 1.12 }) },
];

/** amount 0 = original, 1 = full filter. */
export const blend = (matrix: ColorMatrix, amount: number): ColorMatrix => matrix.map((v, i) => NONE[i] + (v - NONE[i]) * amount);
