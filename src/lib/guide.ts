import { launchImageLibraryAsync } from 'expo-image-picker';

import { encode, loadImage, shrink, traceLines } from '@/lib/edit';
import { storeFile } from '@/lib/photos';
import type { Guide } from '@/lib/store';

/** Opens the phone's photo picker. Returns null if the person cancels. */
export async function pickPhoto(): Promise<string | null> {
  const result = await launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
  return result.canceled ? null : result.assets[0].uri;
}

export async function makeGuide(uri: string): Promise<Guide> {
  const photo = shrink(await loadImage(uri), 1400);
  const lines = traceLines(photo);
  return {
    photo: await storeFile(encode(photo, 'jpg'), 'guide', true),
    lines: await storeFile(encode(lines, 'png'), 'lines', true),
    mode: 'lines',
    width: photo.width(),
    height: photo.height(),
  };
}
