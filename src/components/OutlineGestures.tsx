import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  GestureDetector,
  useCompetingGestures,
  useLongPressGesture,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import type { Turn } from '@/lib/useTilt';

const SWIPE = 45;
/** Small finger movements are not a swipe. */
const START: [number, number] = [-20, 20];
const WRONG_WAY: [number, number] = [-30, 30];

type Props = {
  width: number;
  height: number;
  /** Set when the phone is held sideways. Everything except the camera turns with it. */
  turn: Turn;
  onSwipe: (by: 1 | -1) => void;
  onHold: () => void;
  /** The camera, under the outline. */
  behind: ReactNode;
  outline: ReactNode;
  /** Tips and numbers, over the outline. */
  front: ReactNode;
};

/** One finger changes the pose. Two fingers resize and move it. Double tap puts it back. */
export function OutlineGestures({ width, height, turn, onSwipe, onHold, behind, outline, front }: Props) {
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const scale = useSharedValue(1);
  const startScale = useSharedValue(1);

  const swipe = usePanGesture({
    maxPointers: 1,
    activeOffsetX: turn === 0 ? START : undefined,
    failOffsetY: turn === 0 ? WRONG_WAY : undefined,
    activeOffsetY: turn === 0 ? undefined : START,
    failOffsetX: turn === 0 ? undefined : WRONG_WAY,
    runOnJS: true,
    onDeactivate: (e) => {
      if (e.canceled) return;
      const moved = turn === 0 ? e.translationX : turn === 90 ? e.translationY : -e.translationY;
      if (moved < -SWIPE) onSwipe(1);
      else if (moved > SWIPE) onSwipe(-1);
    },
  });
  const hold = useLongPressGesture({ minDuration: 450, runOnJS: true, onActivate: onHold });
  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    onDeactivate: (e) => {
      'worklet';
      if (e.canceled) return;
      x.set(withTiming(0));
      y.set(withTiming(0));
      scale.set(withTiming(1));
    },
  });
  const pinch = usePinchGesture({
    onActivate: () => {
      'worklet';
      startScale.set(scale.get());
    },
    onUpdate: (e) => {
      'worklet';
      scale.set(Math.min(2.5, Math.max(0.35, startScale.get() * e.scale)));
    },
  });
  const move = usePanGesture({
    minPointers: 2,
    averageTouches: true,
    onUpdate: (e) => {
      'worklet';
      const maxX = width * 0.45;
      const maxY = height * 0.45;
      x.set(Math.min(maxX, Math.max(-maxX, x.get() + e.changeX)));
      y.set(Math.min(maxY, Math.max(-maxY, y.get() + e.changeY)));
    },
  });
  const resizeAndMove = useSimultaneousGestures(pinch, move);
  const gestures = useCompetingGestures(resizeAndMove, swipe, hold, doubleTap);

  const outlineStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: y.get() }, { scale: scale.get() }],
  }));

  // Sideways, the content is as wide as the picture is tall, then turned around the middle.
  const turned =
    turn === 0
      ? { width, height, left: 0, top: 0 }
      : { width: height, height: width, left: (width - height) / 2, top: (height - width) / 2, transform: [{ rotate: `${turn}deg` }] };

  return (
    <GestureDetector gesture={gestures}>
      <View style={[styles.frame, { width, height }]} collapsable={false}>
        {behind}
        <Animated.View style={[styles.outline, outlineStyle]}>
          <View style={[styles.turned, styles.middle, turned]}>{outline}</View>
        </Animated.View>
        <View style={[styles.turned, turned]}>{front}</View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden', backgroundColor: '#000000' },
  outline: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
  turned: { position: 'absolute', pointerEvents: 'box-none' },
  middle: { alignItems: 'center', justifyContent: 'center' },
});
