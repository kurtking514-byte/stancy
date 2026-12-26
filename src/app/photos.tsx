import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, goBack, Header, IconButton, type IconName } from '@/components/ui';
import { photoUri } from '@/lib/photos';
import { useStore } from '@/lib/store';
import { L, useT } from '@/lib/text';
import { colors } from '@/lib/theme';
import { useBackAction } from '@/lib/useBackAction';
import { usePhotoActions } from '@/lib/usePhotoActions';

const MAX = 10;

export default function PhotosScreen() {
  const t = useT();
  const { photos } = useStore();
  const { deleteAll } = usePhotoActions();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [selecting, setSelecting] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const columns = Math.max(3, Math.floor(width / 150));
  const size = width / columns;

  const chosen = photos.filter((p) => picked.includes(p.id));
  const togglePick = (id: string) => setPicked((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]));
  const stop = useCallback(() => {
    setSelecting(false);
    setPicked([]);
  }, []);
  useBackAction(selecting, stop);
  const open = (pathname: '/edit' | '/layout' | '/pick') => {
    router.push({ pathname, params: { ids: picked.join(',') } });
    stop();
  };

  if (photos.length === 0) {
    return (
      <View style={styles.screen}>
        <Header title={t(L('Your photos', 'Photos mo'))} />
        <View style={styles.empty}>
          <Text style={styles.emptyText}>{t(L('No photos yet. Photos you take in this app show up here.', 'Wala pang photos. Dito lalabas ang mga kuha mo sa app.'))}</Text>
          <Button title={t(L('Back to camera', 'Balik sa camera'))} icon="camera-outline" onPress={goBack} />
        </View>
      </View>
    );
  }

  const tooMany = picked.length > MAX;
  return (
    <View style={styles.screen}>
      <Header
        title={selecting ? t(L('{n} selected', '{n} napili'), { n: picked.length }) : t(L('Your photos', 'Photos mo'))}
        right={
          <IconButton
            icon={selecting ? 'close' : 'checkmark-circle-outline'}
            label={selecting ? t(L('Stop selecting', 'Itigil ang pagpili')) : t(L('Select photos', 'Pumili ng photos'))}
            onPress={() => (selecting ? stop() : setSelecting(true))}
          />
        }
      />
      <FlatList
        key={columns}
        data={photos}
        extraData={picked}
        numColumns={columns}
        keyExtractor={(p) => p.id}
        initialNumToRender={18}
        windowSize={5}
        getItemLayout={(_, i) => ({ length: size, offset: size * i, index: i })}
        contentContainerStyle={{ paddingBottom: insets.bottom + 110 }}
        renderItem={({ item, index }) => {
          const order = picked.indexOf(item.id) + 1;
          return (
            <Pressable
              onPress={() => (selecting ? togglePick(item.id) : router.push({ pathname: '/viewer', params: { id: item.id } }))}
              onLongPress={() => {
                setSelecting(true);
                if (order === 0) togglePick(item.id);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: order > 0 }}
              accessibilityLabel={`Photo ${index + 1}`}
              style={{ width: size, height: size, padding: 1.5 }}
            >
              <Image source={{ uri: photoUri(item) }} style={[styles.thumb, order > 0 && styles.thumbOn]} resizeMethod="resize" />
              {selecting ? (
                <View style={[styles.mark, order > 0 && styles.markOn]}>{order > 0 ? <Text style={styles.markText}>{order}</Text> : null}</View>
              ) : null}
            </Pressable>
          );
        }}
      />
      {selecting ? (
        <View style={[styles.bar, { paddingBottom: insets.bottom + 6 }]}>
          {tooMany ? <Text style={styles.limit}>{t(L('Filter and Layout work with up to {n} photos.', 'Hanggang {n} photos lang ang Filter at Layout.'), { n: MAX })}</Text> : null}
          <View style={styles.barRow}>
            <BarButton icon="color-filter-outline" label="Filter" disabled={picked.length === 0 || tooMany} onPress={() => open('/edit')} />
            <BarButton icon="grid-outline" label="Layout" disabled={picked.length === 0 || tooMany} onPress={() => open('/layout')} />
            <BarButton icon="thumbs-up-outline" label={t(L('Pick best', 'Piliin'))} disabled={picked.length < 2} onPress={() => open('/pick')} />
            <BarButton
              icon="trash-outline"
              label={t(L('Delete', 'I-delete'))}
              disabled={picked.length === 0}
              onPress={async () => {
                if (await deleteAll(chosen)) stop();
              }}
            />
          </View>
        </View>
      ) : (
        <View style={[styles.bar, { paddingBottom: insets.bottom + 10 }]}>
          <Text style={styles.limit}>
            <Ionicons name="information-circle-outline" size={14} /> {t(L('Select photos to add filters or make a layout', 'Pumili ng photos para lagyan ng filter o gawing layout'))}
          </Text>
        </View>
      )}
    </View>
  );
}

function BarButton(props: { icon: IconName; label: string; disabled: boolean; onPress: () => void }) {
  return <IconButton {...props} showLabel />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  thumb: { flex: 1, backgroundColor: colors.surface },
  thumbOn: { opacity: 0.6 },
  mark: { position: 'absolute', top: 8, right: 8, width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: '#FFFFFF', backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center' },
  markOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  markText: { color: colors.onAccent, fontSize: 13, fontWeight: '800' },
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 10, gap: 2, backgroundColor: colors.background },
  barRow: { flexDirection: 'row', justifyContent: 'space-around' },
  limit: { color: colors.muted, fontSize: 14, textAlign: 'center', paddingHorizontal: 16 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24, padding: 32 },
  emptyText: { color: colors.muted, fontSize: 16, lineHeight: 23, textAlign: 'center' },
});
