import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { colors } from '@/lib/theme';
import type { Tilt, Turn } from '@/lib/useTilt';

const STRAIGHT = 1.5;
const LEVEL = 3;
/** The line moves this far for each degree the camera points up or down. */
const STEP = 3;
const FARTHEST = 90;

/**
 * The long line stays flat like the horizon and turns yellow when the phone is straight.
 * It also slides up or down when the camera points down or up. The two short marks turn
 * yellow when the camera looks straight ahead.
 */
export function LevelLine({ tilt, turn }: { tilt: Tilt; turn: Turn }) {
  const { roll, pitch, upright } = tilt;
  const line = useAnimatedStyle(() => {
    const angle = roll.get() - turn;
    return {
      opacity: upright.get(),
      transform: [{ translateY: Math.max(-FARTHEST, Math.min(FARTHEST, -pitch.get() * STEP)) }, { rotate: `${angle}deg` }],
      backgroundColor: Math.abs(angle) < STRAIGHT ? colors.accent : '#FFFFFF',
    };
  });
  const marks = useAnimatedStyle(() => ({
    opacity: upright.get(),
    borderColor: Math.abs(pitch.get()) < LEVEL ? colors.accent : '#FFFFFF',
  }));

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.marks, marks]} />
      <Animated.View style={[styles.line, line]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' },
  line: { width: 170, height: 2, borderRadius: 1 },
  marks: { position: 'absolute', width: 226, height: 2, borderLeftWidth: 20, borderRightWidth: 20 },
});
