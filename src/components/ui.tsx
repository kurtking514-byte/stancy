import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { L, useT } from '@/lib/text';
import { colors } from '@/lib/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

type IconButtonProps = {
  icon: IconName;
  /** Read aloud by screen readers. Also shown under the icon when showLabel is set. */
  label: string;
  onPress: () => void;
  showLabel?: boolean;
  /** Short text shown in place of the label, for example "5s". */
  value?: string;
  active?: boolean;
  disabled?: boolean;
  color?: string;
};

export function IconButton({ icon, label, onPress, showLabel, value, active, disabled, color }: IconButtonProps) {
  const tint = color ?? (active ? colors.accent : colors.text);
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      accessibilityState={{ disabled, selected: active }}
      hitSlop={4}
      style={({ pressed }) => [styles.iconButton, (pressed || disabled) && styles.dim]}
    >
      <Ionicons name={icon} size={24} color={tint} />
      {showLabel ? (
        <Text style={[styles.iconLabel, { color: tint }]} numberOfLines={1}>
          {value ?? label}
        </Text>
      ) : null}
    </Pressable>
  );
}

type ButtonProps = { title: string; onPress: () => void; icon?: IconName; secondary?: boolean; disabled?: boolean };

export function Button({ title, onPress, icon, secondary, disabled }: ButtonProps) {
  const tint = secondary ? colors.text : colors.onAccent;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        secondary ? styles.buttonSecondary : styles.buttonPrimary,
        (pressed || disabled) && styles.dim,
      ]}
    >
      {icon ? <Ionicons name={icon} size={20} color={tint} /> : null}
      <Text style={[styles.buttonText, { color: tint }]}>{title}</Text>
    </Pressable>
  );
}

export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export function Header({ title, right }: { title: string; right?: ReactNode }) {
  const insets = useSafeAreaInsets();
  const t = useT();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 4 }]}>
      <IconButton icon="chevron-back" label={t(L('Back', 'Bumalik'))} onPress={goBack} />
      <Text style={styles.headerTitle} numberOfLines={1} accessibilityRole="header">
        {title}
      </Text>
      <View style={styles.headerRight}>{right}</View>
    </View>
  );
}

type SheetProps = { visible: boolean; title: string; onClose: () => void; children: ReactNode };

/** A panel that slides up over the camera. */
export function Sheet({ visible, title, onClose, children }: SheetProps) {
  const insets = useSafeAreaInsets();
  const t = useT();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.sheetWrap}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={t(L('Close panel', 'Isara ang panel'))} />
        <View style={styles.sheet}>
          <View style={styles.sheetTop}>
            <Text style={styles.sheetTitle} accessibilityRole="header">
              {title}
            </Text>
            <IconButton icon="close" label={t(L('Close', 'Isara'))} onPress={onClose} />
          </View>
          <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, paddingBottom: insets.bottom + 20, gap: 12 }}>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

type ChipProps = { title: string; selected?: boolean; onPress: () => void; icon?: IconName };

export function Chip({ title, selected, onPress, icon }: ChipProps) {
  const tint = selected ? colors.onAccent : colors.text;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected }} style={({ pressed }) => [styles.chip, selected && styles.chipOn, pressed && styles.dim]}>
      {icon ? <Ionicons name={icon} size={17} color={tint} /> : null}
      <Text style={[styles.chipText, { color: tint }, selected && styles.chipTextOn]}>{title}</Text>
    </Pressable>
  );
}

/** A row of chips that scrolls sideways. */
export function ChipRow({ children }: { children: ReactNode }) {
  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        {children}
      </ScrollView>
    </View>
  );
}

export function SwitchRow({ title, note, value, onChange }: { title: string; note: string; value: boolean; onChange: (value: boolean) => void }) {
  return (
    // Tapping the words works too. Screen readers only meet the switch itself.
    <Pressable style={styles.switchRow} accessible={false} onPress={() => onChange(!value)}>
      <View style={styles.switchText}>
        <Text style={styles.switchTitle}>{title}</Text>
        <Text style={styles.switchNote}>{note}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} accessibilityLabel={title} trackColor={{ true: colors.accent, false: '#55555E' }} thumbColor="#FFFFFF" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 56 },
  switchText: { flex: 1, gap: 2 },
  switchTitle: { color: colors.text, fontSize: 16, fontWeight: '600' },
  switchNote: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  chip: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 15, borderRadius: 22, backgroundColor: colors.surface },
  chipOn: { backgroundColor: colors.accent },
  chipText: { fontSize: 15, fontWeight: '500' },
  chipTextOn: { fontWeight: '700' },
  chipRow: { paddingHorizontal: 16, paddingVertical: 6, gap: 8 },
  dim: { opacity: 0.45 },
  iconButton: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', gap: 2 },
  iconLabel: { fontSize: 12, fontWeight: '500' },
  button: {
    minHeight: 50,
    borderRadius: 14,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonPrimary: { backgroundColor: colors.accent },
  buttonSecondary: { backgroundColor: colors.surfaceHigh },
  buttonText: { fontSize: 16, fontWeight: '600' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 4 },
  headerTitle: { flex: 1, color: colors.text, fontSize: 20, fontWeight: '700' },
  headerRight: { minWidth: 48, flexDirection: 'row', justifyContent: 'flex-end' },
  sheetWrap: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: { maxHeight: '80%', backgroundColor: colors.surface, borderTopLeftRadius: 22, borderTopRightRadius: 22 },
  sheetTop: { flexDirection: 'row', alignItems: 'center', paddingLeft: 20, paddingRight: 8, paddingTop: 8 },
  sheetTitle: { flex: 1, color: colors.text, fontSize: 19, fontWeight: '700' },
});
