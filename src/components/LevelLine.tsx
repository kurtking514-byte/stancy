import { Accelerometer } from 'expo-sensors';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors } from '@/lib/theme';

const STRAIGHT = 1.5;

/** A line that stays flat like the horizon. It turns yellow when the phone is straight. */
export function LevelLine() {
  const angle = useSharedValue(0);
  const shown = useSharedValue(0);

  useEffect(() => {
    let sub: { remove: () => void } | undefined;
    let stopped = false;
    Accelerometer.isAvailableAsync()
      .then((available) => {
        if (!available || stopped) return;
        Accelerometer.setUpdateInterval(100);
        sub = Accelerometer.addListener(({ x, y }) => {
          // Nearly flat on a table: there is no "straight", so hide the line.
          const upright = Math.hypot(x, y) > 0.35;
          shown.set(upright ? 1 : 0);
          if (upright) angle.set(withTiming((Math.atan2(x, Math.abs(y)) * 180) / Math.PI, { duration: 100 }));
        });
      })
      .catch(() => {});
    return () => {
      stopped = true;
      sub?.remove();
    };
  }, [angle, shown]);

  const style = useAnimatedStyle(() => ({
    opacity: shown.get(),
    transform: [{ rotate: `${angle.get()}deg` }],
    backgroundColor: Math.abs(angle.get()) < STRAIGHT ? colors.accent : '#FFFFFF',
  }));

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.line, style]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' },
  line: { width: '46%', height: 2, borderRadius: 1 },
});
