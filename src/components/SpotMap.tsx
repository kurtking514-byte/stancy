import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { landPath, MAP_SHAPE, onMap } from '@/data/phMap';
import type { SpotView } from '@/lib/spots';
import { useStore } from '@/lib/store';
import { L, useT } from '@/lib/text';
import { colors } from '@/lib/theme';

/** Pins closer than this would cover each other, so they share one pin with a number. */
const TOUCHING = 30;
const PIN = 34;
const TAP = 48;

type Pin = { x: number; y: number; spots: SpotView[] };

function makePins(spots: SpotView[], width: number): Pin[] {
  const pins: Pin[] = [];
  for (const spot of spots) {
    const at = spot.lat !== undefined && spot.lon !== undefined ? onMap(spot.lat, spot.lon, width) : null;
    if (!at) continue;
    const near = pins.find((p) => Math.hypot(p.x - at.x, p.y - at.y) < TOUCHING);
    if (near) near.spots.push(spot);
    else pins.push({ ...at, spots: [spot] });
  }
  return pins;
}

type Props = { spots: SpotView[]; width: number; chosen: string[]; onChoose: (ids: string[]) => void };

/** The whole country with a pin for each spot. Drawn by the app, so it needs no signal. */
export function SpotMap({ spots, width, chosen, onChoose }: Props) {
  const t = useT();
  const { stamps } = useStore();
  const height = width * MAP_SHAPE;
  const land = useMemo(() => landPath(width), [width]);
  const pins = makePins(spots, width);

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Path d={land} fill="#3A3A42" stroke="#6A6A75" strokeWidth={1} />
      </Svg>
      {pins.map((pin) => {
        const on = pin.spots.some((s) => chosen.includes(s.id));
        const done = pin.spots.every((s) => stamps[s.id]);
        const names = pin.spots.map((s) => s.name).join(', ');
        const tint = on ? colors.onAccent : colors.accent;
        return (
          <Pressable
            key={pin.spots[0].id}
            onPress={() => onChoose(pin.spots.map((s) => s.id))}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={t(L('On the map: {names}', 'Nasa map: {names}'), { names })}
            style={[styles.tap, { left: pin.x - TAP / 2, top: pin.y - TAP / 2, zIndex: on ? 1 : 0 }]}
          >
            <View style={[styles.pin, on && styles.pinOn]}>
              {pin.spots.length > 1 ? <Text style={[styles.number, { color: tint }]}>{pin.spots.length}</Text> : <Ionicons name={done ? 'checkmark' : 'camera'} size={17} color={tint} />}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tap: { position: 'absolute', width: TAP, height: TAP, alignItems: 'center', justifyContent: 'center' },
  pin: { width: PIN, height: PIN, borderRadius: PIN / 2, borderWidth: 2, borderColor: colors.accent, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  pinOn: { backgroundColor: colors.accent, borderColor: colors.text },
  number: { fontSize: 15, fontWeight: '800' },
});
