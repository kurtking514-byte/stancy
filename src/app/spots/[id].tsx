import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SpotPicture } from '@/components/SpotPicture';
import { Button, goBack, Header, IconButton } from '@/components/ui';
import { confirm, notify } from '@/lib/dialogs';
import { makeGuide, pickPhoto } from '@/lib/guide';
import { photoUri, removeFile } from '@/lib/photos';
import { useSpots } from '@/lib/spots';
import { useStore, type Guide } from '@/lib/store';
import { L, useT } from '@/lib/text';
import { colors } from '@/lib/theme';

export default function SpotScreen() {
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { photos, ownSpots, spotShots, update, setSpotShot, removeOwnSpot } = useStore();
  const [working, setWorking] = useState(false);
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

  // Own spots may have a saved location. For the others, the name finds the right entrance.
  const place = mapSearch || (spot.own && spot.lat !== undefined ? `${spot.lat},${spot.lon}` : '');

  const shoot = (guide: Guide | null) => {
    update({ poseId: spot.poseId, spotId: spot.id, spotSince: Date.now(), guide });
    router.dismissTo('/');
  };

  const cannotUse = (error: unknown) => {
    console.warn('Spot photo failed', error);
    notify(t(L('Could not use this photo', 'Hindi magamit ang photo na ito')), t(L('Please try a different photo.', 'Subukan ang ibang photo.')));
  };

  const removeShot = () => {
    const old = spotShots[spot.id];
    if (old) [old.photo, old.lines].forEach(removeFile);
  };

  const chooseShot = async () => {
    try {
      const uri = await pickPhoto();
      if (!uri) return;
      setWorking(true);
      const shot = await makeGuide(uri);
      setSpotShot(spot.id, { ...shot, mode: 'photo' });
      removeShot();
    } catch (error) {
      cannotUse(error);
    } finally {
      setWorking(false);
    }
  };

  /** Puts the spot's photo over the camera, see-through, so the new one can be lined up with it. */
  const recreate = async () => {
    const saved = spotShots[spot.id];
    if (saved) return shoot(saved);
    if (!spot.photo) return;
    setWorking(true);
    try {
      const { uri } = Image.resolveAssetSource(spot.photo) ?? {};
      if (!uri) throw new Error('The photo is missing');
      const made: Guide = { ...(await makeGuide(uri)), mode: 'photo' };
      // Kept for your own spots, so the lines are drawn only once.
      if (spot.own) setSpotShot(spot.id, made);
      shoot(made);
    } catch (error) {
      cannotUse(error);
      setWorking(false);
    }
  };

  const openMaps = async () => {
    if (!place) return;
    const query = encodeURIComponent(place);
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
    removeShot();
  };

  return (
    <View style={styles.screen}>
      <Header title={spot.name} right={spot.own ? <IconButton icon="trash-outline" label={t(L('Delete spot', 'I-delete ang spot'))} onPress={remove} /> : null} />
      <ScrollView contentContainerStyle={styles.content}>
        <SpotPicture spot={spot} width={pictureWidth} height={pictureWidth * 1.05} caption />
        <View style={styles.shot}>
          {spot.photo ? <Button title={t(L('Recreate this photo', 'Gayahin ang photo na ito'))} icon="layers-outline" disabled={working} onPress={recreate} /> : null}
          <Button title={spot.photo ? t(L('Change photo', 'Palitan ang photo')) : t(L('Add a photo to recreate', 'Magdagdag ng photo na gagayahin'))} icon="image-outline" secondary disabled={working} onPress={chooseShot} />
          <Text style={styles.note}>{t(L('Use a photo you took or have permission to use.', 'Gamitin ang sarili mong photo o may permission ka.'))}</Text>
        </View>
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
        {place ? (
          <View style={styles.action}>
            <Button title={t(L('Directions', 'Directions'))} icon="navigate-outline" secondary onPress={openMaps} />
          </View>
        ) : null}
        <View style={styles.action}>
          <Button
            title="Shoot this"
            icon="camera-outline"
            onPress={() => shoot(null)}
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
  shot: { gap: 10 },
  note: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  detail: { gap: 4 },
  detailTitle: { color: colors.accent, fontSize: 15, fontWeight: '700' },
  detailText: { color: colors.text, fontSize: 16, lineHeight: 23 },
  mine: { gap: 8, paddingTop: 6 },
  version: { width: 90, height: 120, borderRadius: 10 },
  actions: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingTop: 12 },
  action: { flex: 1 },
});
