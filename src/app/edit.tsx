import { BlurMask, Canvas, ColorMatrix, Group, Image as SkiaImage, Path, type SkImage } from '@shopify/react-native-skia';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Chip, Header, IconButton } from '@/components/ui';
import { blend, FILTERS } from '@/data/filters';
import { dateStamp, STAMP_COLOR, STAMP_GLOW } from '@/lib/dateStamp';
import { notify } from '@/lib/dialogs';
import { applyFilter, breathe, encode, loadImage, shrink } from '@/lib/edit';
import { keepPhoto, photoUri, type Photo } from '@/lib/photos';
import { L, useT } from '@/lib/text';
import { colors } from '@/lib/theme';
import { usePhotoActions } from '@/lib/usePhotoActions';
import { usePhotosFromParams } from '@/lib/usePhotosFromParams';

const STRENGTHS = [
  { amount: 0.5, name: L('Light', 'Konti') },
  { amount: 1, name: L('Full', 'Buo') },
];
const THUMB = { width: 66, height: 84 };

export default function EditScreen() {
  const t = useT();
  const chosen = usePhotosFromParams();
  const { saveAll } = usePhotoActions();
  const insets = useSafeAreaInsets();
  const [position, setPosition] = useState(0);
  const [preview, setPreview] = useState<{ id: string; image: SkImage } | null>(null);
  const [filterId, setFilterId] = useState('warm');
  const [amount, setAmount] = useState(1);
  const [stamp, setStamp] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [failedId, setFailedId] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  const photo: Photo | undefined = chosen[position];
  const uri = photo && photoUri(photo);
  const photoId = photo?.id;

  useEffect(() => {
    if (!uri || !photoId) return;
    let current = true;
    loadImage(uri)
      .then((full) => current && setPreview({ id: photoId, image: shrink(full, 1000) }))
      .catch((error) => {
        console.warn('Preview failed', error);
        if (current) setFailedId(photoId);
      });
    return () => {
      current = false;
    };
  }, [uri, photoId]);

  const filter = FILTERS.find((f) => f.id === filterId) ?? FILTERS[0];
  const matrix = blend(filter.matrix, amount);
  const image = preview?.id === photoId ? preview?.image : undefined;

  // Where the photo sits inside the preview, so the date lands on the photo.
  const fit = image ? Math.min(size.width / image.width(), size.height / image.height()) : 0;
  const shown = { width: (image?.width() ?? 0) * fit, height: (image?.height() ?? 0) * fit };
  const mark = stamp && photo && fit > 0 ? dateStamp(photo.createdAt, shown.width, shown.height) : null;

  const save = async () => {
    const made: Photo[] = [];
    try {
      for (let i = 0; i < chosen.length; i++) {
        setProgress(i + 1);
        await breathe();
        const edited = applyFilter(await loadImage(photoUri(chosen[i])), matrix, stamp ? chosen[i].createdAt : undefined);
        const { poseId, spotId, createdAt } = chosen[i];
        made.push(await keepPhoto(encode(edited, 'jpg'), { poseId, spotId, createdAt, edited: true }));
      }
    } catch (error) {
      console.warn('Filter failed', error);
      notify(t(L('Some photos were not saved', 'May photos na hindi na-save')), t(L('Try again with fewer photos.', 'Subukan ulit na mas konti ang photos.')));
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
      <Header title={t(L('Filters', 'Filters'))} />
      <View style={styles.preview} onLayout={(e) => setSize(e.nativeEvent.layout)}>
        {image && size.width > 0 ? (
          <Pressable onPressIn={() => setComparing(true)} onPressOut={() => setComparing(false)} accessibilityLabel={t(L('Hold to see the original', 'I-hold para makita ang original'))}>
            <Canvas style={{ width: size.width, height: size.height }}>
              <SkiaImage image={image} x={0} y={0} width={size.width} height={size.height} fit="contain">
                <ColorMatrix matrix={comparing ? FILTERS[0].matrix : matrix} />
              </SkiaImage>
              {mark && !comparing ? (
                <Group transform={[{ translateX: (size.width - shown.width) / 2 }, { translateY: (size.height - shown.height) / 2 }]}>
                  <Path path={mark.path} style="stroke" strokeCap="round" strokeWidth={mark.line * 2} color={STAMP_GLOW}>
                    <BlurMask blur={mark.line} style="normal" />
                  </Path>
                  <Path path={mark.path} style="stroke" strokeCap="round" strokeWidth={mark.line} color={STAMP_COLOR} />
                </Group>
              ) : null}
            </Canvas>
            <Text style={styles.compare}>{comparing ? 'Original' : t(L('Hold to compare', 'I-hold para i-compare'))}</Text>
          </Pressable>
        ) : photoId && failedId !== photoId ? (
          <ActivityIndicator color={colors.accent} style={styles.loading} />
        ) : (
          <Text style={styles.failed}>{t(L('This photo could not be opened. Go back and pick another one.', 'Hindi mabuksan ang photo. Bumalik at pumili ng iba.'))}</Text>
        )}
      </View>

      {chosen.length > 1 ? (
        <View style={styles.pager}>
          <IconButton icon="chevron-back" label={t(L('Previous photo', 'Nakaraang photo'))} disabled={position === 0} onPress={() => setPosition(position - 1)} />
          <Text style={styles.pagerText}>{t(L('Photo {n} of {all}. The same filter goes on all.', 'Photo {n} sa {all}. Parehong filter sa lahat.'), { n: position + 1, all: chosen.length })}</Text>
          <IconButton icon="chevron-forward" label={t(L('Next photo', 'Susunod na photo'))} disabled={position === chosen.length - 1} onPress={() => setPosition(position + 1)} />
        </View>
      ) : null}

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {FILTERS.map((f) => (
            <Pressable key={f.id} onPress={() => setFilterId(f.id)} accessibilityRole="button" accessibilityState={{ selected: f.id === filterId }} style={styles.filter}>
              <View style={[styles.thumb, f.id === filterId && styles.thumbOn]}>
                {image ? (
                  <Canvas style={THUMB}>
                    <SkiaImage image={image} x={0} y={0} width={THUMB.width} height={THUMB.height} fit="cover">
                      <ColorMatrix matrix={blend(f.matrix, amount)} />
                    </SkiaImage>
                  </Canvas>
                ) : null}
              </View>
              <Text style={[styles.filterName, f.id === filterId && styles.filterNameOn]}>{t(f.name)}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <View style={styles.options}>
        {STRENGTHS.map((s) => (
          <Chip key={s.amount} title={t(s.name)} selected={s.amount === amount} onPress={() => setAmount(s.amount)} />
        ))}
        <Chip title={t(L('Film date', 'Film date'))} icon="calendar-outline" selected={stamp} onPress={() => setStamp(!stamp)} />
      </View>
      <View style={[styles.actions, { paddingBottom: insets.bottom + 14 }]}>
          <Button
            title={
              progress !== null
                ? t(L('Saving {n} of {all}', 'Sine-save {n} sa {all}'), { n: progress, all: chosen.length })
                : chosen.length > 1
                  ? t(L('Save all {n}', 'I-save lahat ng {n}'), { n: chosen.length })
                  : t(L('Save copy', 'I-save ang kopya'))
            }
            disabled={progress !== null || (filterId === 'none' && !stamp) || !image}
            onPress={save}
          />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  preview: { flex: 1, marginHorizontal: 12, overflow: 'hidden' },
  loading: { flex: 1 },
  failed: { color: colors.muted, fontSize: 16, lineHeight: 23, textAlign: 'center', margin: 'auto', padding: 24 },
  pager: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 },
  pagerText: { flex: 1, color: colors.muted, fontSize: 14, textAlign: 'center' },
  filters: { paddingHorizontal: 16, paddingVertical: 12, gap: 10 },
  filter: { alignItems: 'center', gap: 6 },
  thumb: { borderRadius: 12, overflow: 'hidden', borderWidth: 2, borderColor: 'transparent', minWidth: THUMB.width, minHeight: THUMB.height, backgroundColor: colors.surface },
  thumbOn: { borderColor: colors.accent },
  filterName: { color: colors.muted, fontSize: 13 },
  filterNameOn: { color: colors.accent, fontWeight: '700' },
  compare: { position: 'absolute', bottom: 10, alignSelf: 'center', color: colors.text, fontSize: 13, backgroundColor: 'rgba(0,0,0,0.55)', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 13, overflow: 'hidden' },
  options: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingBottom: 10 },
  actions: { paddingHorizontal: 16 },
});
