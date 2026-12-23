import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, goBack, Header, IconButton } from '@/components/ui';
import { photoUri } from '@/lib/photos';
import { useStore } from '@/lib/store';
import { L, useT } from '@/lib/text';
import { colors } from '@/lib/theme';
import { usePhotoActions } from '@/lib/usePhotoActions';
import { usePhotosFromParams } from '@/lib/usePhotosFromParams';

const SWIPE = 80;

export default function PickScreen() {
  const t = useT();
  const chosen = usePhotosFromParams();
  const { photos } = useStore();
  const { deleteAll } = usePhotoActions();
  const insets = useSafeAreaInsets();
  /** true = keep, false = skip, in the same order as the photos. */
  const [answers, setAnswers] = useState<boolean[]>([]);
  const x = useSharedValue(0);

  const photo = chosen[answers.length];
  const answer = (keep: boolean) => {
    x.set(0);
    setAnswers((a) => (a.length < chosen.length ? [...a, keep] : a));
  };

  const pan = usePanGesture({
    activeOffsetX: [-15, 15],
    runOnJS: true,
    onUpdate: (e) => x.set(e.translationX),
    onDeactivate: (e) => {
      if (!e.canceled && Math.abs(e.translationX) > SWIPE) answer(e.translationX > 0);
      else x.set(withTiming(0));
    },
  });
  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { rotate: `${interpolate(x.get(), [-300, 300], [-8, 8])}deg` }],
  }));

  if (!photo) {
    const kept = answers.filter(Boolean).length;
    const skipped = chosen.filter((_, i) => !answers[i]);
    return (
      <View style={styles.screen}>
        <Header title={t(L('All done', 'Tapos na'))} />
        <View style={styles.done}>
          <Text style={styles.big}>{t(L('You kept {kept} of {all}', '{kept} sa {all} ang itinago mo'), { kept, all: chosen.length })}</Text>
          <View style={styles.strip}>
            {chosen
              .filter((_, i) => answers[i])
              .slice(0, 6)
              .map((p) => (
                <Image key={p.id} source={{ uri: photoUri(p) }} style={styles.small} resizeMethod="resize" />
              ))}
          </View>
          {skipped.length > 0 ? (
            <Button
              title={t(L('Delete the {n} skipped', 'I-delete ang {n} na hindi pinili'), { n: skipped.length })}
              icon="trash-outline"
              onPress={async () => {
                // Use the newest saved details, which include the gallery copies.
                const ids = skipped.map((p) => p.id);
                if (await deleteAll(photos.filter((p) => ids.includes(p.id)))) goBack();
              }}
            />
          ) : null}
          <Button title={skipped.length > 0 ? t(L('Keep all photos', 'Itago lahat')) : t(L('Done', 'Tapos'))} secondary onPress={goBack} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Header
        title={t(L('Pick the best: {n} of {all}', 'Piliin ang maganda: {n} sa {all}'), { n: answers.length + 1, all: chosen.length })}
        right={<IconButton icon="arrow-undo-outline" label={t(L('Undo', 'I-undo'))} disabled={answers.length === 0} onPress={() => setAnswers((a) => a.slice(0, -1))} />}
      />
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.card, cardStyle]} collapsable={false}>
          <Image key={photo.id} source={{ uri: photoUri(photo) }} style={styles.photo} resizeMode="contain" resizeMethod="resize" accessibilityLabel={`Photo ${answers.length + 1}`} />
        </Animated.View>
      </GestureDetector>
      <Text style={styles.hint}>{t(L('Swipe right to keep, left to skip', 'Swipe pakanan para itago, pakaliwa para laktawan'))}</Text>
      <View style={[styles.actions, { paddingBottom: insets.bottom + 14 }]}>
        <View style={styles.action}>
          <Button title={t(L('Skip', 'Laktawan'))} icon="close" secondary onPress={() => answer(false)} />
        </View>
        <View style={styles.action}>
          <Button title={t(L('Keep', 'Itago'))} icon="heart" onPress={() => answer(true)} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  card: { flex: 1, marginHorizontal: 12 },
  photo: { flex: 1, width: '100%' },
  hint: { color: colors.muted, fontSize: 14, textAlign: 'center', paddingVertical: 10 },
  actions: { flexDirection: 'row', gap: 12, paddingHorizontal: 16 },
  action: { flex: 1 },
  done: { flex: 1, justifyContent: 'center', gap: 18, padding: 24 },
  big: { color: colors.text, fontSize: 24, fontWeight: '700', textAlign: 'center' },
  strip: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 12 },
  small: { width: 84, height: 112, borderRadius: 10 },
});
