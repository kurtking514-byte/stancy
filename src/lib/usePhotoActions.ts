import { Platform } from 'react-native';

import { confirm, notify } from '@/lib/dialogs';
import { copyToGallery, deleteFromGallery, removeFile, type Photo } from '@/lib/photos';
import { useStore } from '@/lib/store';
import { L, useT } from '@/lib/text';

/** Photos deleted since the app opened. Saving to the gallery can still be busy with one of them. */
const deleted = new Set<string>();
/** The gallery problem is explained once, not after every photo. */
let warned = false;

/** Saving and deleting work the same way on every screen. */
export function usePhotoActions() {
  const { addPhotos, setAsset, removePhotos } = useStore();
  const t = useT();

  const saveAll = async (photos: Photo[]) => {
    addPhotos(photos);
    for (const photo of photos) {
      if (deleted.has(photo.id)) continue;
      const assetId = await copyToGallery(photo);
      if (!assetId) {
        if (Platform.OS !== 'web' && !warned) {
          warned = true;
          notify(t(L('Saved in Stancy only', 'Sa Stancy lang na-save')), t(L('The photo could not be copied to your gallery. Check your free storage and the app permissions.', 'Hindi nakopya ang photo sa gallery mo. I-check ang free storage at app permissions.')));
        }
        continue;
      }
      if (deleted.has(photo.id)) await deleteFromGallery([{ ...photo, assetId }]).catch(() => {});
      else setAsset(photo.id, assetId);
    }
  };

  /** Asks first. Returns true if the photos were deleted. */
  const deleteAll = async (photos: Photo[]): Promise<boolean> => {
    const title = photos.length === 1 ? t(L('Delete this photo?', 'I-delete ang photo na ito?')) : t(L('Delete {n} photos?', 'I-delete ang {n} photos?'), { n: photos.length });
    const cancel = t(L('Cancel', 'Cancel'));
    const from = photos.length === 1 ? L('This removes it from the app and your gallery.', 'Mawawala ito sa app at sa gallery mo.') : L('This removes them from the app and your gallery.', 'Mawawala ang mga ito sa app at sa gallery mo.');
    const yes = await confirm(title, t(from), t(L('Delete', 'I-delete')), cancel);
    if (!yes) return false;
    try {
      if (!(await deleteFromGallery(photos))) {
        const appOnly = await confirm(
          t(L('Gallery copy not deleted', 'Hindi na-delete ang nasa gallery')),
          t(L('The gallery copy could not be deleted, or was already gone. Remove from this app anyway?', 'Hindi na-delete ang nasa gallery, o wala na ito doon. Alisin pa rin sa app?')),
          t(L('Remove', 'Alisin')),
          cancel,
        );
        if (!appOnly) return false;
      }
      photos.forEach((p) => {
        deleted.add(p.id);
        removeFile(p.file);
      });
      removePhotos(photos.map((p) => p.id));
      return true;
    } catch (error) {
      console.warn('Delete failed', error);
      notify(t(L('Could not delete', 'Hindi na-delete')), t(L('Please try again.', 'Subukan ulit.')));
      return false;
    }
  };

  return { saveAll, deleteAll };
}
