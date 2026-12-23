import { router, useLocalSearchParams } from 'expo-router';
import { Image, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SpotPicture } from '@/components/SpotPicture';
import { Button, goBack, Header, IconButton } from '@/components/ui';
import { confirm, notify } from '@/lib/dialogs';
import { photoUri, removeFile } from '@/lib/photos';
import { useSpots } from '@/lib/spots';
import { useStore } from '@/lib/store';
import { L, useT } from '@/lib/text';
import { colors } from '@/lib/theme';

export default function SpotScreen() {
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { photos, ownSpots, update, removeOwnSpot } = useStore();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const spot = useSpots().find((s) => s.id === id);

  if (!spot) {
    return (
      <View style={styles.screen}>
        <Header title={t(L('Spot not found', 'Hindi nahanap ang spot'))} />
      </View>
    );
  }

  const { mapSearch } = spot;
  const pictureWidth = Math.min(width - 32, 480);
  const mine = photos.filter((p) => p.spotId === spot.id);

  const openMaps = async () => {
    if (!mapSearch) return;
    const query = encodeURIComponent(mapSearch);
    const web = `https://www.google.com/maps/search/?api=1&query=${query}`;
    try {
      await Linking.openURL(Platform.OS === 'android' ? `geo:0,0?q=${query}` : web);
    } catch {
      await Linking.openURL(web).catch(() =>
        notify(t(L('No maps app found', 'Walang maps app')), t(L('Install a maps app or a browser, then try again.', 'Mag-install ng maps app o browser, tapos subukan ulit.'))),
      );
    }
  };

  const remove = async () => {
    const yes = await confirm(t(L('Delete this spot?', 'I-delete ang spot na ito?')), t(L('Photos you took there are kept.', 'Hindi mawawala ang mga photo mo doon.')), t(L('Delete', 'I-delete')), t(L('Cancel', 'Cancel')));
    if (!yes) return;
    const file = ownSpots.find((s) => s.id === spot.id)?.photo;
    goBack();
    removeOwnSpot(spot.id);
    if (file) removeFile(file);
  };

  return (
    <View style={styles.screen}>
      <Header title={spot.name} right={spot.own ? <IconButton icon="trash-outline" label={t(L('Delete spot', 'I-delete ang spot'))} onPress={remove} /> : null} />
      <ScrollView contentContainerStyle={styles.content}>
        <SpotPicture spot={spot} width={pictureWidth} height={pictureWidth * 1.05} caption />
        {spot.checked ? null : <Text style={styles.idea}>{spot.rules}</Text>}
        <Detail title={t(L('Where to stand', 'Saan tatayo'))} text={spot.whereToStand} />
        <Detail title={t(L('Best time', 'Magandang oras'))} text={spot.bestTime} />
        {spot.checked ? <Detail title={t(L('Fees and rules', 'Bayad at rules'))} text={spot.rules} /> : null}
        {mine.length > 0 ? (
          <View style={styles.detail}>
            <Text style={styles.detailTitle}>{t(L('Your versions', 'Mga version mo'))}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.mine}>
              {mine.map((p) => (
                <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={t(L('Open photo', 'Buksan ang photo'))} onPress={() => router.push({ pathname: '/viewer', params: { id: p.id } })}>
                  <Image source={{ uri: photoUri(p) }} style={styles.version} resizeMethod="resize" />
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}
      </ScrollView>
      <View style={[styles.actions, { paddingBottom: insets.bottom + 14 }]}>
        {mapSearch ? (
          <View style={styles.action}>
            <Button title={t(L('Directions', 'Directions'))} icon="navigate-outline" secondary onPress={openMaps} />
          </View>
        ) : null}
        <View style={styles.action}>
          <Button
            title="Shoot this"
            icon="camera-outline"
            onPress={() => {
              update({ poseId: spot.poseId, spotId: spot.id, guide: null });
              router.dismissTo('/');
            }}
          />
        </View>
      </View>
    </View>
  );
}

function Detail({ title, text }: { title: string; text: string }) {
  if (!text) return null;
  return (
    <View style={styles.detail}>
      <Text style={styles.detailTitle}>{title}</Text>
      <Text style={styles.detailText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 18 },
  idea: { color: colors.text, fontSize: 15, lineHeight: 21, padding: 14, borderRadius: 14, backgroundColor: colors.surface },
  detail: { gap: 4 },
  detailTitle: { color: colors.accent, fontSize: 15, fontWeight: '700' },
  detailText: { color: colors.text, fontSize: 16, lineHeight: 23 },
  mine: { gap: 8, paddingTop: 6 },
  version: { width: 90, height: 120, borderRadius: 10 },
  actions: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingTop: 12 },
  action: { flex: 1 },
});
