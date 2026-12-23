import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { useStore } from '@/lib/store';

/** The photos named in the address, in the order they were picked. */
export function usePhotosFromParams() {
  const { ids = '' } = useLocalSearchParams<{ ids: string }>();
  const { photos } = useStore();
  // Kept from the first moment, so the screen does not change while photos are saved or deleted.
  const [chosen] = useState(() => ids.split(',').flatMap((id) => photos.find((p) => p.id === id) ?? []));
  return chosen;
}
