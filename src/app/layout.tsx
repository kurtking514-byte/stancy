import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Chip, ChipRow, Header } from '@/components/ui';
import { cellBoxes, cover, FRAMES, LAYOUTS, PAGE_SIZES, START_FOCUS, type Cell, type Focus } from '@/data/layouts';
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
  /** Which part of each photo shows, by its place in `chosen`. */
  const [focus, setFocus] = useState<Record<number, Focus>>({});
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
        const picture = drawPage(images, cells, { width: page.width, height: page.height, color: frame.color, gap: frame.gap }, pages[i].map((index) => focus[index] ?? START_FOCUS));
        made.push(await keepPhoto(encode(picture, 'jpg'), { edited: true }));
      }
    } catch (error) {
      console.warn('Layout failed', error);
      notify(t(L('Layout not saved', 'Hindi na-save ang layout')), t(L('Try again with fewer photos.', 'Subukan ulit na mas konti ang photos.')));
    }
    if (made.length > 0) {
      await saveAll(made);
      router.dismissTo('/photos');
      // One picture opens right away, so it can be shared with one tap.
      if (made.length === 1) router.push({ pathname: '/viewer', params: { id: made[0].id } });
    }
    setProgress(null);
  };

  return (
    <View style={styles.screen}>
      <Header title="Layout" />
      <View style={styles.preview} onLayout={(e) => setArea(e.nativeEvent.layout)}>
        {scale > 0 ? (
          <ScrollView horizontal scrollEnabled={pages.length > 1 && swapFrom === null} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pages}>
            {pages.map((photos, p) => (
              <View key={p} style={{ width: page.width * scale, height: page.height * scale, backgroundColor: frame.color }}>
                {cellBoxes(cells, page.width * scale, page.height * scale, frame.gap * scale).map((box, c) => {
                  const place = carousel ? p : c;
                  const photo = chosen[photos[c]];
                  return photo ? (
                    <PhotoCell
                      key={c}
                      photo={photo}
                      box={box}
                      number={place + 1}
                      selected={swapFrom === place}
                      focus={focus[photos[c]] ?? START_FOCUS}
                      onFocus={(f) => setFocus((now) => ({ ...now, [photos[c]]: f }))}
                      onPress={() => tapPhoto(place)}
                    />
                  ) : null;
                })}
              </View>
            ))}
          </ScrollView>
        ) : null}
      </View>
      <Text style={styles.hint}>
        {swapFrom === null
          ? t(L('Tap a photo to move or swap it', 'I-tap ang photo para galawin o ipagpalit'))
          : order.length > 1
            ? t(L('Drag to move it, or tap another photo to swap', 'I-drag para galawin, o i-tap ang ibang photo para magpalit'))
            : t(L('Drag to move it', 'I-drag para galawin'))}
      </Text>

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

type PhotoCellProps = {
  photo: Photo;
  box: { x: number; y: number; width: number; height: number };
  number: number;
  selected: boolean;
  focus: Focus;
  onFocus: (focus: Focus) => void;
  onPress: () => void;
};

/** One photo in the layout. When selected, dragging changes which part of it shows. */
function PhotoCell({ photo, box, number, selected, focus, onFocus, onPress }: PhotoCellProps) {
  const t = useT();
  const uri = photoUri(photo);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    let current = true;
    Image.getSize(uri).then(
      (found) => current && setSize(found),
      (error) => console.warn('Photo size not found', error),
    );
    return () => {
      current = false;
    };
  }, [uri]);

  const fit = size && cover(size, box);
  const slide = (now: number, moved: number, hidden: number) => (hidden > 1 ? Math.max(0, Math.min(1, now - moved / hidden)) : now);
  const start = useRef(focus);
  const drag = usePanGesture({
    enabled: selected && fit !== null,
    minDistance: 6,
    runOnJS: true,
    onActivate: () => {
      start.current = focus;
    },
    onUpdate: (e) => {
      if (fit) onFocus({ x: slide(start.current.x, e.translationX, fit.hiddenX), y: slide(start.current.y, e.translationY, fit.hiddenY) });
    },
  });

  return (
    <GestureDetector gesture={drag}>
      <View style={[styles.cell, { left: box.x, top: box.y, width: box.width, height: box.height }]} collapsable={false}>
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityState={{ selected }}
          accessibilityLabel={t(L('Move photo {n}', 'Ilipat ang photo {n}'), { n: number })}
          style={StyleSheet.absoluteFill}
        >
          {fit ? (
            <Image
              source={{ uri }}
              style={{ position: 'absolute', width: fit.width, height: fit.height, left: -fit.hiddenX * focus.x, top: -fit.hiddenY * focus.y }}
              resizeMethod="resize"
            />
          ) : null}
          {selected ? <View style={styles.swap} /> : null}
        </Pressable>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  preview: { flex: 1 },
  pages: { gap: 10, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center', flexGrow: 1 },
  cell: { position: 'absolute', overflow: 'hidden' },
  swap: { ...StyleSheet.absoluteFill, borderWidth: 4, borderColor: colors.accent },
  hint: { color: colors.muted, fontSize: 14, textAlign: 'center', paddingVertical: 6 },
  save: { paddingHorizontal: 16, paddingTop: 8 },
});
