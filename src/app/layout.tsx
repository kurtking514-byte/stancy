import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Chip, ChipRow, Header } from '@/components/ui';
import { cellBoxes, FRAMES, LAYOUTS, PAGE_SIZES, type Cell } from '@/data/layouts';
import { notify } from '@/lib/dialogs';
import { breathe, drawPage, encode, loadImage, shrink } from '@/lib/edit';
import { keepPhoto, photoUri, type Photo } from '@/lib/photos';
import { L, useT } from '@/lib/text';
import { colors } from '@/lib/theme';
import { usePhotoActions } from '@/lib/usePhotoActions';
import { usePhotosFromParams } from '@/lib/usePhotosFromParams';

const WHOLE: Cell[] = [[0, 0, 1, 1]];

export default function LayoutScreen() {
  const t = useT();
  const chosen = usePhotosFromParams();
  const { saveAll } = usePhotoActions();
  const insets = useSafeAreaInsets();

  const [order, setOrder] = useState(() => chosen.map((_, i) => i));
  const [layoutId, setLayoutId] = useState(() => LAYOUTS.find((l) => l.cells.length === chosen.length)?.id ?? 'carousel');
  const [page, setPage] = useState(PAGE_SIZES[0]);
  const [frame, setFrame] = useState(FRAMES[1]);
  const [swapFrom, setSwapFrom] = useState<number | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [area, setArea] = useState({ width: 0, height: 0 });

  // Layouts that use every chosen photo come first.
  const usable = LAYOUTS.filter((l) => l.cells.length <= chosen.length);
  const fits = (l: (typeof LAYOUTS)[number]) => l.cells.length === chosen.length || l.cells.length === 0;
  const choices = [...usable.filter(fits), ...usable.filter((l) => !fits(l))];

  const layout = LAYOUTS.find((l) => l.id === layoutId) ?? LAYOUTS[0];
  const carousel = layout.cells.length === 0;
  const pages = carousel ? order.map((i) => [i]) : [order.slice(0, layout.cells.length)];
  const cells = carousel ? WHOLE : layout.cells;

  // Leave part of the next carousel page showing, so it is clear there are more.
  const scale = Math.max(0, Math.min((area.width * (pages.length > 1 ? 0.8 : 0.92)) / page.width, (area.height * 0.96) / page.height));

  const tapPhoto = (place: number) => {
    if (swapFrom === null) {
      setSwapFrom(place);
      return;
    }
    setOrder((now) => {
      const next = [...now];
      [next[swapFrom], next[place]] = [next[place], next[swapFrom]];
      return next;
    });
    setSwapFrom(null);
  };

  const save = async () => {
    const made: Photo[] = [];
    try {
      for (let i = 0; i < pages.length; i++) {
        setProgress(i + 1);
        await breathe();
        const images = [];
        for (const index of pages[i]) images.push(shrink(await loadImage(photoUri(chosen[index])), 2000));
        const picture = drawPage(images, cells, { width: page.width, height: page.height, color: frame.color, gap: frame.gap });
        made.push(await keepPhoto(encode(picture, 'jpg'), { edited: true }));
      }
    } catch (error) {
      console.warn('Layout failed', error);
      notify(t(L('Layout not saved', 'Hindi na-save ang layout')), t(L('Try again with fewer photos.', 'Subukan ulit na mas konti ang photos.')));
    }
    if (made.length > 0) {
      await saveAll(made);
      router.dismissTo('/photos');
    }
    setProgress(null);
  };

  return (
    <View style={styles.screen}>
      <Header title="Layout" />
      <View style={styles.preview} onLayout={(e) => setArea(e.nativeEvent.layout)}>
        {scale > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pages}>
            {pages.map((photos, p) => (
              <View key={p} style={{ width: page.width * scale, height: page.height * scale, backgroundColor: frame.color }}>
                {cellBoxes(cells, page.width * scale, page.height * scale, frame.gap * scale).map((box, c) => {
                  const place = carousel ? p : c;
                  const photo = chosen[photos[c]];
                  return photo ? (
                    <Pressable
                      key={c}
                      onPress={() => tapPhoto(place)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: swapFrom === place }}
                      accessibilityLabel={t(L('Move photo {n}', 'Ilipat ang photo {n}'), { n: place + 1 })}
                      style={[styles.cell, { left: box.x, top: box.y, width: box.width, height: box.height }]}
                    >
                      <Image source={{ uri: photoUri(photo) }} style={styles.fill} resizeMode="cover" resizeMethod="resize" />
                      {swapFrom === place ? <View style={styles.swap} /> : null}
                    </Pressable>
                  ) : null;
                })}
              </View>
            ))}
          </ScrollView>
        ) : null}
      </View>
      {order.length > 1 ? (
        <Text style={styles.hint}>
          {swapFrom === null ? t(L('Tap two photos to swap them', 'I-tap ang dalawang photo para magpalit')) : t(L('Now tap the photo to swap with', 'I-tap ang kapalit na photo'))}
        </Text>
      ) : null}

      <ChipRow>
        {choices.map((l) => (
          <Chip
            key={l.id}
            title={t(l.name)}
            selected={l.id === layoutId}
            onPress={() => {
              setLayoutId(l.id);
              setSwapFrom(null);
            }}
          />
        ))}
      </ChipRow>
      <ChipRow>
        {PAGE_SIZES.map((s) => (
          <Chip key={s.id} title={t(s.name)} selected={s.id === page.id} onPress={() => setPage(s)} />
        ))}
      </ChipRow>
      <ChipRow>
        {FRAMES.map((f) => (
          <Chip key={f.id} title={t(f.name)} selected={f.id === frame.id} onPress={() => setFrame(f)} />
        ))}
      </ChipRow>
      <View style={[styles.save, { paddingBottom: insets.bottom + 14 }]}>
        <Button
          title={
            progress !== null
              ? t(L('Saving {n} of {all}', 'Sine-save {n} sa {all}'), { n: progress, all: pages.length })
              : pages.length > 1
                ? t(L('Save {n} pages', 'I-save ang {n} pages'), { n: pages.length })
                : t(L('Save', 'I-save'))
          }
          disabled={progress !== null || chosen.length === 0}
          onPress={save}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  preview: { flex: 1 },
  pages: { gap: 10, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center', flexGrow: 1 },
  cell: { position: 'absolute', overflow: 'hidden' },
  fill: { width: '100%', height: '100%' },
  swap: { ...StyleSheet.absoluteFill, borderWidth: 4, borderColor: colors.accent },
  hint: { color: colors.muted, fontSize: 14, textAlign: 'center', paddingVertical: 6 },
  save: { paddingHorizontal: 16, paddingTop: 8 },
});
