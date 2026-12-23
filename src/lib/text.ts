import { useCallback } from 'react';

import { useStore } from '@/lib/store';
import type { Text } from '@/lib/words';

export { L, type Language, type Text } from '@/lib/words';

/** Returns a function that picks the right language and fills in {placeholders}. */
export function useT() {
  const { language } = useStore();
  return useCallback(
    (text: Text, values: Record<string, string | number> = {}) =>
      text[language].replace(/\{(\w+)\}/g, (all, key: string) => String(values[key] ?? all)),
    [language],
  );
}
