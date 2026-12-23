import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { FlatList, Image, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { goBack, Header, IconButton } from '@/components/ui';
import { notify } from '@/lib/dialogs';
import { makeGuide } from '@/lib/guide';
import { photoUri } from '@/lib/photos';
import { useStore } from '@/lib/store';
import { L, useT } from '@/lib/text';
import { colors } from '@/lib/theme';
import { usePhotoActions } from '@/lib/usePhotoActions';

export default function ViewerScreen() {
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { photos, addGuide } = useStore();
  const { deleteAll } = usePhotoActions();
  const insets = useSafeAreaInsets();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [start] = useState(() => Math.max(0, photos.findIndex((p) => p.id === id)));
  const [position, setPosition] = useState(start);
  const [working, setWorking] = useState(false);

  // Deleting the last photo in the list moves the position back by one.
  const index = Math.min(position, photos.length - 1);
  const photo = photos[index];

  const share = async () => {
    try {
      if (!(await Sharing.isAvailableAsync())) {
        notify(t(L('Sharing is not available', 'Hindi pwede ang sharing')), t(L('This device cannot share photos from the app.', 'Hindi makapag-share ang device na ito mula sa app.')));
        return;
      }
      await Sharing.shareAsync(photoUri(photo), { mimeType: 'image/jpeg' });
    } catch (error) {
      console.warn('Share failed', error);
      notify(t(L('Could not share', 'Hindi na-share')), t(L('Please try again.', 'Subukan ulit.')));
    }
  };

  const copyPose = async () => {
    setWorking(true);
    try {
      addGuide(await makeGuide(photoUri(photo)));
      router.dismissTo('/');
    } catch (error) {
      console.warn('Guide failed', error);
      notify(t(L('Could not use this photo', 'Hindi magamit ang photo na ito')), t(L('Please try a different photo.', 'Subukan ang ibang photo.')));
    } finally {
      setWorking(false);
    }
  };

  const remove = async () => {
    setWorking(true);
    const last = photos.length === 1;
    const deleted = await deleteAll([photo]);
    setWorking(false);
    if (deleted && last) goBack();
  };

  return (
    <View style={styles.screen}>
      <Header title={photo ? t(L('{n} of {all}', '{n} sa {all}'), { n: index + 1, all: photos.length }) : ''} />
      <View style={styles.list} onLayout={(e) => setSize(e.nativeEvent.layout)}>
        {size.width > 0 && photo ? (
          <FlatList
            data={photos}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(p) => p.id}
            windowSize={3}
            initialNumToRender={1}
            initialScrollIndex={Math.min(start, photos.length - 1)}
            maxToRenderPerBatch={2}
            getItemLayout={(_, i) => ({ length: size.width, offset: size.width * i, index: i })}
            onScroll={(e) => setPosition(Math.max(0, Math.round(e.nativeEvent.contentOffset.x / size.width)))}
            scrollEventThrottle={50}
            renderItem={({ item, index: i }) => (
              <Image source={{ uri: photoUri(item) }} style={{ width: size.width, height: size.height }} resizeMode="contain" resizeMethod="resize" accessibilityLabel={`Photo ${i + 1}`} />
            )}
          />
        ) : null}
      </View>
      {photo ? (
        <View style={[styles.bar, { paddingBottom: insets.bottom + 8 }]}>
          <IconButton icon="share-social-outline" label="Share" showLabel disabled={working} onPress={share} />
          <IconButton icon="body-outline" label={t(L('Copy pose', 'Kopyahin'))} showLabel disabled={working} onPress={copyPose} />
          <IconButton icon="color-filter-outline" label="Filter" showLabel disabled={working} onPress={() => router.push({ pathname: '/edit', params: { ids: photo.id } })} />
          <IconButton icon="grid-outline" label="Layout" showLabel disabled={working} onPress={() => router.push({ pathname: '/layout', params: { ids: photo.id } })} />
          <IconButton icon="trash-outline" label={t(L('Delete', 'I-delete'))} showLabel disabled={working} onPress={remove} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { flex: 1 },
  bar: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 10 },
});
