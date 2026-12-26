import { BlurStyle, ClipOp, ImageFormat, PaintStyle, Skia, StrokeCap, FilterMode, MipmapMode, TileMode, type SkImage } from '@shopify/react-native-skia';
import { Platform } from 'react-native';

import type { ColorMatrix } from '@/data/filters';
import { cellBoxes, cover, START_FOCUS, type Cell, type Focus } from '@/data/layouts';
import { dateStamp, STAMP_COLOR, STAMP_GLOW } from '@/lib/dateStamp';

/** Edited photos are at most this wide or tall, so cheaper phones do not run out of memory. */
const MAX_SIDE = 3000;

export async function loadImage(uri: string): Promise<SkImage> {
  const image = Skia.Image.MakeImageFromEncoded(await Skia.Data.fromURI(uri));
  if (!image) throw new Error('This photo could not be opened');
  return image;
}

function newSurface(width: number, height: number) {
  const surface = Skia.Surface.Make(Math.round(width), Math.round(height));
  if (!surface) throw new Error('Not enough memory to edit this photo');
  return surface;
}

function smoothDraw(canvas: ReturnType<ReturnType<typeof newSurface>['getCanvas']>, image: SkImage, box: { x: number; y: number; width: number; height: number }, paint = Skia.Paint(), focus = START_FOCUS) {
  // Fill the box and crop what does not fit.
  const { scale, hiddenX, hiddenY } = cover({ width: image.width(), height: image.height() }, box);
  const w = box.width / scale;
  const h = box.height / scale;
  const from = Skia.XYWHRect((hiddenX / scale) * focus.x, (hiddenY / scale) * focus.y, w, h);
  canvas.drawImageRectOptions(image, from, Skia.XYWHRect(box.x, box.y, box.width, box.height), FilterMode.Linear, MipmapMode.Linear, paint);
}

/** A smaller copy, for quick previews. */
export function shrink(image: SkImage, maxSide: number): SkImage {
  const scale = Math.min(1, maxSide / Math.max(image.width(), image.height()));
  const surface = newSurface(image.width() * scale, image.height() * scale);
  smoothDraw(surface.getCanvas(), image, { x: 0, y: 0, width: surface.width(), height: surface.height() });
  surface.flush();
  return surface.makeImageSnapshot();
}

/** stampTime adds an old film camera date. Leave it out for no date. */
export function applyFilter(image: SkImage, matrix: ColorMatrix, stampTime?: number): SkImage {
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width(), image.height()));
  const surface = newSurface(image.width() * scale, image.height() * scale);
  const paint = Skia.Paint();
  paint.setColorFilter(Skia.ColorFilter.MakeMatrix(matrix));
  smoothDraw(surface.getCanvas(), image, { x: 0, y: 0, width: surface.width(), height: surface.height() }, paint);
  if (stampTime !== undefined) drawStamp(surface, stampTime);
  surface.flush();
  return surface.makeImageSnapshot();
}

function drawStamp(surface: ReturnType<typeof newSurface>, time: number) {
  const stamp = dateStamp(time, surface.width(), surface.height());
  const path = Skia.Path.MakeFromSVGString(stamp.path);
  if (!path) return;
  const paint = Skia.Paint();
  paint.setAntiAlias(true);
  paint.setStyle(PaintStyle.Stroke);
  paint.setStrokeCap(StrokeCap.Round);
  paint.setStrokeWidth(stamp.line * 2);
  paint.setColor(Skia.Color(STAMP_GLOW));
  paint.setMaskFilter(Skia.MaskFilter.MakeBlur(BlurStyle.Normal, stamp.line, true));
  surface.getCanvas().drawPath(path, paint);
  paint.setMaskFilter(null);
  paint.setStrokeWidth(stamp.line);
  paint.setColor(Skia.Color(STAMP_COLOR));
  surface.getCanvas().drawPath(path, paint);
}

type Page = { width: number; height: number; color: string; gap: number };

/** Draws one page with a photo in each cell. */
export function drawPage(images: SkImage[], cells: Cell[], page: Page, focus: Focus[]): SkImage {
  const surface = newSurface(page.width, page.height);
  const canvas = surface.getCanvas();
  canvas.drawColor(Skia.Color(page.color));
  cellBoxes(cells, page.width, page.height, page.gap).forEach((box, i) => {
    if (!images[i]) return;
    canvas.save();
    canvas.clipRect(Skia.XYWHRect(box.x, box.y, box.width, box.height), ClipOp.Intersect, true);
    smoothDraw(canvas, images[i], box, undefined, focus[i]);
    canvas.restore();
  });
  surface.flush();
  return surface.makeImageSnapshot();
}

// Finds edges: places where brightness changes quickly between neighbors.
const EDGES = `
uniform shader photo;
half light(float2 p) { return dot(photo.eval(p).rgb, half3(0.299, 0.587, 0.114)); }
half4 main(float2 p) {
  const float d = 1.5;
  half tl = light(p + float2(-d, -d)), t = light(p + float2(0, -d)), tr = light(p + float2(d, -d));
  half l = light(p + float2(-d, 0)), r = light(p + float2(d, 0));
  half bl = light(p + float2(-d, d)), b = light(p + float2(0, d)), br = light(p + float2(d, d));
  half gx = tr + 2 * r + br - tl - 2 * l - bl;
  half gy = bl + 2 * b + br - tl - 2 * t - tr;
  half a = smoothstep(0.22, 0.6, sqrt(gx * gx + gy * gy));
  return half4(a, a, a, a);
}`;

/** Turns a photo into white lines on a clear background. */
export function traceLines(photo: SkImage): SkImage {
  const effect = Skia.RuntimeEffect.Make(EDGES);
  if (!effect) throw new Error('The line drawing tool did not start');
  const small = shrink(photo, 800);
  const [w, h] = [small.width(), small.height()];

  // Blur first, so small textures like grass do not become lines.
  const soft = newSurface(w, h);
  const blur = Skia.Paint();
  blur.setImageFilter(Skia.ImageFilter.MakeBlur(2.2, 2.2, TileMode.Clamp, null));
  soft.getCanvas().drawImage(small, 0, 0, blur);
  soft.flush();

  const shader = soft.makeImageSnapshot().makeShaderOptions(TileMode.Clamp, TileMode.Clamp, FilterMode.Linear, MipmapMode.None);
  const surface = newSurface(w, h);
  const paint = Skia.Paint();
  paint.setStyle(PaintStyle.Fill);
  paint.setShader(effect.makeShaderWithChildren([], [shader]));
  surface.getCanvas().drawRect(Skia.XYWHRect(0, 0, w, h), paint);
  surface.flush();
  return surface.makeImageSnapshot();
}

/** Picture data ready to be written to a file, or shown directly in the browser. */
export function encode(image: SkImage, kind: 'jpg' | 'png'): Uint8Array | string {
  const format = kind === 'jpg' ? ImageFormat.JPEG : ImageFormat.PNG;
  if (Platform.OS === 'web') return `data:image/${kind === 'jpg' ? 'jpeg' : 'png'};base64,${image.encodeToBase64(format, 92)}`;
  return image.encodeToBytes(format, 92);
}

/** Lets the screen update between heavy steps. */
export const breathe = () => new Promise<void>((resolve) => setTimeout(resolve, 30));
