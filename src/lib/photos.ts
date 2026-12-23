import { Directory, File, Paths } from 'expo-file-system';
import { Asset, requestPermissionsAsync } from 'expo-media-library';
import { Platform } from 'react-native';

export type Photo = {
  id: string;
  /** File name inside the app's photos folder. In the browser it is the picture itself. */
  file: string;
  /** The copy in the phone's gallery, if one was saved. */
  assetId?: string;
  createdAt: number;
  poseId?: string;
  spotId?: string;
  /** true for filtered photos and layouts. */
  edited?: boolean;
};

const web = Platform.OS === 'web';

function folder() {
  const target = new Directory(Paths.document, 'photos');
  if (!target.exists) target.create({ intermediates: true, idempotent: true });
  return target;
}

/** Works for photos, the pose guide and pictures of your own spots. */
export const fileUri = (file: string) => (web ? file : new File(folder(), file).uri);
export const photoUri = (photo: Photo) => fileUri(photo.file);

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

/** Puts a picture in the app's own folder and returns its file name. */
export async function storeFile(source: string | Uint8Array, prefix: string, move = false): Promise<string> {
  if (web) return source as string;
  const name = `${prefix}-${newId()}.${prefix === 'lines' ? 'png' : 'jpg'}`;
  const target = new File(folder(), name);
  if (typeof source !== 'string') await target.write(source);
  else if (move) await new File(source).move(target);
  else await new File(source).copy(target);
  return name;
}

export function removeFile(file: string) {
  if (web) return;
  const target = new File(folder(), file);
  if (target.exists) target.delete();
}

/** Keeps the photo in the app, so the review screen works without gallery access. */
export async function keepPhoto(source: string | Uint8Array, info: Partial<Photo> = {}): Promise<Photo> {
  return { ...info, id: newId(), createdAt: info.createdAt ?? Date.now(), file: await storeFile(source, 'pose', true) };
}

/** Adds a copy to the phone's gallery. Returns undefined if the phone did not allow it. */
export async function copyToGallery(photo: Photo): Promise<string | undefined> {
  if (web) return undefined;
  try {
    // Write-only: the app never asks to see the person's other photos.
    await requestPermissionsAsync(true, []);
    return (await Asset.create(photoUri(photo))).id;
  } catch (error) {
    console.warn('Could not save to the gallery', error);
    return undefined;
  }
}

/** Returns false if gallery copies are still there. The phone may ask the person to confirm. */
export async function deleteFromGallery(photos: Photo[]): Promise<boolean> {
  const ids = photos.flatMap((p) => (p.assetId ? [p.assetId] : []));
  if (web || ids.length === 0) return true;
  try {
    await Asset.delete(ids.map((id) => new Asset(id)));
    return true;
  } catch (error) {
    console.warn('Could not delete the gallery copies', error);
    return false;
  }
}
