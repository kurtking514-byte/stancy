import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SpotMap } from '@/components/SpotMap';
import { SpotPicture } from '@/components/SpotPicture';
import { Chip, Header, IconButton } from '@/components/ui';
import { MAP_SHAPE } from '@/data/phMap';
import { useSpots, type SpotView } from '@/lib/spots';
import { useStore } from '@/lib/store';
import { L, useT } from '@/lib/text';
import { colors } from '@/lib/theme';

export default function SpotsScreen() {
  const t = useT();
  const insets = useSafeAreaInsets();
  const spots = useSpots();
  const [asList, setAsList] = useState(false);
  const [chosen, setChosen] = useState<string[]>([]);
  const [area, setArea] = useState({ width: 0, height: 0 });
  const shown = spots.filter((s) => chosen.includes(s.id));
  const offMap = spots.filter((s) => s.lat === undefined).length;

  return (
    <View style={styles.screen}>
      <Header title={t(L('Photo spots', 'Photo spots'))} right={<IconButton icon="add" label={t(L('Add your own spot', 'Magdagdag ng sariling spot'))} onPress={() => router.push('/spots/new')} />} />
      <View style={styles.switch}>
        <Chip title={t(L('Map', 'Map'))} icon="map-outline" selected={!asList} onPress={() => setAsList(false)} />
        <Chip title={t(L('List', 'Listahan'))} icon="list-outline" selected={asList} onPress={() => setAsList(true)} />
      </View>
      {asList ? <SpotList spots={spots} /> : (
        <>
          <View style={styles.map} onLayout={(e) => setArea(e.nativeEvent.layout)}>
            {area.height > 0 ? <SpotMap spots={spots} width={Math.min(area.width - 24, area.height / MAP_SHAPE)} chosen={chosen} onChoose={setChosen} /> : null}
          </View>
          <View style={[styles.under, { paddingBottom: insets.bottom + 12 }]}>
            {shown.length > 0 ? (
              <ScrollView key={chosen.join()} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cards}>
                {shown.map((s) => (
                  <View key={s.id} style={shown.length > 1 ? styles.card : { width: area.width - 32 }}>
                    <SpotRow spot={s} />
                  </View>
                ))}
              </ScrollView>
            ) : (
              <Text style={styles.hint}>
                {t(L('Tap a pin to see the shot. Works with no signal.', 'I-tap ang pin para makita ang shot. Gumagana kahit walang signal.'))}
                {offMap > 0 ? ` ${t(L('Your spots with no location are in the list.', 'Nasa listahan ang spots mo na walang location.'))}` : ''}
              </Text>
            )}
          </View>
        </>
      )}
    </View>
  );
}

function SpotList({ spots }: { spots: SpotView[] }) {
  const insets = useSafeAreaInsets();
  return (
      <FlatList
        data={spots}
        keyExtractor={(s) => s.id}
        initialNumToRender={7}
        contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: insets.bottom + 20 }}
        renderItem={({ item }) => <SpotRow spot={item} />}
      />
  );
}

function SpotRow({ spot: item }: { spot: SpotView }) {
  const t = useT();
  const { stamps } = useStore();
  return (
          <Pressable
            onPress={() => router.push({ pathname: '/spots/[id]', params: { id: item.id } })}
            accessibilityRole="button"
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <SpotPicture spot={item} width={78} height={98} />
            <View style={styles.text}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.detail}>{item.own ? t(L('Your spot', 'Spot mo')) : item.area}</Text>
              {item.bestTime ? (
                <Text style={styles.detail} numberOfLines={2}>
                  {item.bestTime}
                </Text>
              ) : null}
            </View>
            <Ionicons name={stamps[item.id] ? 'checkmark-circle' : 'chevron-forward'} size={22} color={stamps[item.id] ? colors.accent : colors.muted} />
          </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  switch: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 6 },
  map: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  under: { minHeight: 136, justifyContent: 'center', paddingTop: 8 },
  cards: { paddingHorizontal: 16, gap: 10 },
  card: { width: 290 },
  hint: { color: colors.muted, fontSize: 15, lineHeight: 21, textAlign: 'center', paddingHorizontal: 28 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderRadius: 18, backgroundColor: colors.surface },
  pressed: { opacity: 0.6 },
  text: { flex: 1, gap: 3 },
  name: { color: colors.text, fontSize: 17, fontWeight: '700' },
  detail: { color: colors.muted, fontSize: 14, lineHeight: 19 },
});
