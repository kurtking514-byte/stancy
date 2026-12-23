import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header } from '@/components/ui';
import { useSpots } from '@/lib/spots';
import { useStore } from '@/lib/store';
import { L, useT } from '@/lib/text';
import { colors } from '@/lib/theme';

export default function PassportScreen() {
  const t = useT();
  const { stamps } = useStore();
  const spots = useSpots();
  const insets = useSafeAreaInsets();
  const count = spots.filter((s) => stamps[s.id]).length;

  return (
    <View style={styles.screen}>
      <Header title="Spot passport" />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        <Text style={styles.big}>{t(L('{n} of {all} spots', '{n} sa {all} spots'), { n: count, all: spots.length })}</Text>
        <Text style={styles.note}>{t(L('Open a spot, tap “Shoot this” and take a photo there to get its stamp.', 'Buksan ang spot, i-tap ang “Shoot this” at kumuha ng photo doon para makuha ang stamp.'))}</Text>
        <View style={styles.grid}>
          {spots.map((spot) => {
            const date = stamps[spot.id];
            return (
              <Pressable
                key={spot.id}
                onPress={() => router.push({ pathname: '/spots/[id]', params: { id: spot.id } })}
                accessibilityRole="button"
                style={({ pressed }) => [styles.stamp, date ? styles.stampOn : null, pressed && styles.pressed]}
              >
                <Ionicons name={date ? 'checkmark-circle' : 'location-outline'} size={26} color={date ? colors.accent : colors.muted} />
                <Text style={[styles.name, date ? styles.nameOn : null]} numberOfLines={2}>
                  {spot.name}
                </Text>
                {date ? <Text style={styles.date}>{new Date(date).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}</Text> : null}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 10 },
  big: { color: colors.text, fontSize: 25, fontWeight: '700' },
  note: { color: colors.muted, fontSize: 15, lineHeight: 21 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  stamp: { width: '31%', minHeight: 122, padding: 10, borderRadius: 18, borderWidth: 2, borderStyle: 'dashed', borderColor: '#44444D', alignItems: 'center', justifyContent: 'center', gap: 6 },
  stampOn: { borderStyle: 'solid', borderColor: colors.accent, backgroundColor: colors.surface },
  pressed: { opacity: 0.6 },
  name: { color: colors.muted, fontSize: 14, textAlign: 'center' },
  nameOn: { color: colors.text, fontWeight: '600' },
  date: { color: colors.accent, fontSize: 12 },
});
