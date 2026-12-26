import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { BackHandler } from 'react-native';

/** While `active`, Android's Back closes something on the screen instead of leaving it. */
export function useBackAction(active: boolean, action: () => void) {
  useFocusEffect(
    useCallback(() => {
      if (!active) return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        action();
        return true;
      });
      return () => sub.remove();
    }, [active, action]),
  );
}
