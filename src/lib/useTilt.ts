import { Accelerometer } from 'expo-sensors';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';

/** How far to turn things on the screen so they look upright: 90 or -90 when the phone is held sideways. */
export type Turn = 0 | 90 | -90;
export type Tilt = {
  /** Degrees the horizon is turned on the screen. */
  roll: SharedValue<number>;
  /** Degrees the camera points down. Below 0 it points up. */
  pitch: SharedValue<number>;
  /** 1 when the phone is held up, 0 when it lies nearly flat. */
  upright: SharedValue<number>;
};

const EVERY = 150;

/** Reads how the phone is being held, using its motion sensor. */
export function useTilt(on: boolean): { turn: Turn; tilt: Tilt } {
  const [turn, setTurn] = useState<Turn>(0);
  const roll = useSharedValue(0);
  const pitch = useSharedValue(0);
  const upright = useSharedValue(0);

  useEffect(() => {
    if (!on) return;
    let sub: { remove: () => void } | undefined;
    let stopped = false;
    // iPhones report the same movement with the opposite sign.
    const sign = Platform.OS === 'ios' ? -1 : 1;
    Accelerometer.isAvailableAsync()
      .then((available) => {
        if (!available || stopped) return;
        Accelerometer.setUpdateInterval(EVERY);
        sub = Accelerometer.addListener((now) => {
          const [x, y, z] = [now.x * sign, now.y * sign, now.z * sign];
          const up = Math.hypot(x, y);
          upright.set(up > 0.35 ? 1 : 0);
          if (up <= 0.35) return;
          roll.set(withTiming((Math.atan2(x, Math.abs(y)) * 180) / Math.PI, { duration: EVERY }));
          pitch.set(withTiming((Math.atan2(z, up) * 180) / Math.PI, { duration: EVERY }));
          // The gap between the two limits stops the outline from jumping back and forth.
          if (Math.abs(x) > up * 0.87) setTurn(x > 0 ? 90 : -90);
          else if (Math.abs(x) < up * 0.5) setTurn(0);
        });
      })
      .catch(() => {});
    return () => {
      stopped = true;
      sub?.remove();
    };
  }, [on, roll, pitch, upright]);

  return { turn, tilt: { roll, pitch, upright } };
}
