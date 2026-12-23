import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Sheet, SwitchRow } from '@/components/ui';
import { useStore } from '@/lib/store';
import { L, useT } from '@/lib/text';
import { colors, OUTLINE_COLORS } from '@/lib/theme';

type Props = { visible: boolean; onClose: () => void; shown: boolean; onShown: (shown: boolean) => void };

/** Everything about how the outline looks over the camera. */
export function OutlineSheet({ visible, onClose, shown, onShown }: Props) {
  const t = useT();
  const { outlineColor, flipPose, update } = useStore();
  return (
    <Sheet visible={visible} title="Outline" onClose={onClose}>
      <SwitchRow title={t(L('Show outline', 'Ipakita ang outline'))} note={t(L('It is never part of your saved photo', 'Hindi ito kasama sa saved photo'))} value={shown} onChange={onShown} />
      <SwitchRow title={t(L('Mirror the pose', 'Baliktarin ang pose'))} note={t(L('Swaps left and right', 'Nagpapalit ang kaliwa at kanan'))} value={flipPose} onChange={(v) => update({ flipPose: v })} />
      <Text style={styles.title}>{t(L('Color', 'Kulay'))}</Text>
      <View style={styles.row}>
        {OUTLINE_COLORS.map((c) => (
          <Pressable
            key={c.color}
            onPress={() => update({ outlineColor: c.color })}
            accessibilityRole="button"
            accessibilityLabel={t(c.name)}
            accessibilityState={{ selected: c.color === outlineColor }}
            style={[styles.ring, c.color === outlineColor && styles.ringOn]}
          >
            <View style={[styles.dot, { backgroundColor: c.color }]} />
          </Pressable>
        ))}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: 16, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 10 },
  ring: { width: 52, height: 52, borderRadius: 26, borderWidth: 3, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  ringOn: { borderColor: colors.text },
  dot: { width: 36, height: 36, borderRadius: 18 },
});
