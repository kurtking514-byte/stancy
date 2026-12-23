import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SpotPicture } from '@/components/SpotPicture';
import { Header, IconButton } from '@/components/ui';
import { useSpots } from '@/lib/spots';
import { useStore } from '@/lib/store';
import { L, useT } from '@/lib/text';
import { colors } from '@/lib/theme';

export default function SpotsScreen() {
  const t = useT();
  const insets = useSafeAreaInsets();
  const spots = useSpots();
  const { stamps } = useStore();
  return (
    <View style={styles.screen}>
      <Header title={t(L('Photo spots', 'Photo spots'))} right={<IconButton icon="add" label={t(L('Add your own spot', 'Magdagdag ng sariling spot'))} onPress={() => router.push('/spots/new')} />} />
      <FlatList
        data={spots}
        keyExtractor={(s) => s.id}
        initialNumToRender={7}
        contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: insets.bottom + 20 }}
        renderItem={({ item }) => (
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
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderRadius: 18, backgroundColor: colors.surface },
  pressed: { opacity: 0.6 },
  text: { flex: 1, gap: 3 },
  name: { color: colors.text, fontSize: 17, fontWeight: '700' },
  detail: { color: colors.muted, fontSize: 14, lineHeight: 19 },
});
