import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PoseOutline } from '@/components/PoseOutline';
import { Button, Chip, ChipRow, goBack, Header, IconButton } from '@/components/ui';
import { PACKS } from '@/data/packs';
import { POSE_GROUPS, poseOfTheWeek, POSES } from '@/data/poses';
import { confirm, notify } from '@/lib/dialogs';
import { makeGuide, pickPhoto } from '@/lib/guide';
import { fileUri, removeFile } from '@/lib/photos';
import { useBackAction } from '@/lib/useBackAction';
import { useStore, type Guide } from '@/lib/store';
import { L, useT } from '@/lib/text';
import { colors } from '@/lib/theme';

const FILTERS = ['All', 'Favorites', ...POSE_GROUPS] as const;
const NAMES: Partial<Record<(typeof FILTERS)[number], ReturnType<typeof L>>> = {
  All: L('All', 'Lahat'),
  Sitting: L('Sitting', 'Nakaupo'),
  Walking: L('Walking', 'Naglalakad'),
};
/** Group sizes that have a pose: 3, 4, 5 and so on. */
const GROUP_SIZES = [...new Set(POSES.filter((p) => p.group === 'Barkada').map((p) => p.figures.length))].sort((a, b) => a - b);

const anyOf = <T,>(list: T[]): T | undefined => list[Math.floor(Math.random() * list.length)];

export default function PosesScreen() {
  const t = useT();
  const { poseId, favorites, shotList, shotDone, guide, guides, toggleFavorite, toggleShot, addGuide, removeGuide, update } = useStore();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [packId, setPackId] = useState<string | null>(null);
  const [people, setPeople] = useState<number | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [tracing, setTracing] = useState(false);
  const [thisWeek] = useState(() => poseOfTheWeek(new Date()).id);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const columns = Math.max(2, Math.floor(width / 190));

  useBackAction(choosing, useCallback(() => setChoosing(false), []));

  const barkada = filter === 'Barkada';
  const pack = barkada ? undefined : PACKS.find((p) => p.id === packId);
  const poses = POSES.filter((p) => !pack || pack.poses.includes(p.id)).filter((p) => (filter === 'All' ? true : filter === 'Favorites' ? favorites.includes(p.id) : p.group === filter)).filter((p) => !barkada || people === null || p.figures.length === people);

  const surprise = () => {
    const others = poses.filter((p) => p.id !== poseId);
    const pick = anyOf(others);
    if (pick) choosePose(pick.id);
  };

  const choosePose = (id: string) => {
    update({ poseId: id, guide: null });
    goBack();
  };

  const copyFromPhoto = async () => {
    try {
      const uri = await pickPhoto();
      if (!uri) return;
      setTracing(true);
      addGuide(await makeGuide(uri));
      goBack();
    } catch (error) {
      console.warn('Guide failed', error);
      notify(t(L('Could not use this photo', 'Hindi magamit ang photo na ito')), t(L('Please try a different photo.', 'Subukan ang ibang photo.')));
    } finally {
      setTracing(false);
    }
  };

  const deleteGuide = async (made: Guide) => {
    const yes = await confirm(t(L('Delete this pose?', 'I-delete ang pose na ito?')), t(L('Your original photo is kept.', 'Hindi mawawala ang original photo mo.')), t(L('Delete', 'I-delete')), t(L('Cancel', 'Cancel')));
    if (!yes) return;
    removeGuide(made.photo);
    [made.photo, made.lines].forEach(removeFile);
  };

  return (
    <View style={styles.screen}>
      <Header
        title={choosing ? t(L('Tap poses in order', 'I-tap ang poses nang sunod-sunod')) : 'Poses'}
        right={
          <IconButton
            icon={choosing ? 'checkmark' : 'list-outline'}
            label={choosing ? t(L('Finish shot list', 'Tapos na ang shot list')) : t(L('Make a shot list', 'Gumawa ng shot list'))}
            active={choosing || shotList.length > 0}
            onPress={() => {
              if (choosing && shotList.length > 0) update({ poseId: shotList.find((id) => !shotDone.includes(id)) ?? shotList[0], guide: null });
              setChoosing(!choosing);
            }}
          />
        }
      />
      <ChipRow>
        {FILTERS.map((f) => (
          <Chip key={f} title={t(NAMES[f] ?? L(f, f))} selected={f === filter} onPress={() => setFilter(f)} />
        ))}
      </ChipRow>
      <ChipRow>
        {choosing ? null : <Chip title={t(L('Surprise me', 'Surprise me'))} icon="shuffle" onPress={surprise} />}
        {barkada
          ? GROUP_SIZES.map((n) => <Chip key={n} title={t(L('{n} people', '{n} tao'), { n })} selected={n === people} onPress={() => setPeople(n === people ? null : n)} />)
          : PACKS.map((p) => <Chip key={p.id} title={t(p.name)} selected={p.id === packId} onPress={() => setPackId(p.id === packId ? null : p.id)} />)}
      </ChipRow>

      <FlatList
        key={columns}
        data={poses}
        numColumns={columns}
        keyExtractor={(p) => p.id}
        initialNumToRender={6}
        contentContainerStyle={{ padding: 10, paddingBottom: insets.bottom + (choosing ? 110 : 20) }}
        ListHeaderComponent={
          choosing || filter !== 'All' || pack ? undefined : (
            <>
              <Pressable onPress={copyFromPhoto} disabled={tracing} accessibilityRole="button" style={({ pressed }) => [styles.own, pressed && styles.pressed]}>
                {tracing ? <ActivityIndicator color={colors.accent} /> : <Ionicons name="images-outline" size={24} color={colors.accent} />}
                <View style={styles.ownText}>
                  <Text style={styles.name}>{tracing ? t(L('Drawing the outline…', 'Dino-drawing ang outline…')) : t(L('Copy a pose from a photo', 'Kopyahin ang pose sa photo'))}</Text>
                  <Text style={styles.note}>{t(L('Pick any photo and the app turns it into lines', 'Pumili ng photo at gagawin itong linya ng app'))}</Text>
                </View>
              </Pressable>
              {guides.length > 0 ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.guides}>
                  {guides.map((g, i) => (
                    <View key={g.photo}>
                      <Pressable
                        onPress={() => {
                          update({ guide: g });
                          goBack();
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={t(L('Use your pose {n}', 'Gamitin ang pose mo {n}'), { n: i + 1 })}
                        accessibilityState={{ selected: g.photo === guide?.photo }}
                        style={[styles.guide, g.photo === guide?.photo && styles.cardOn]}
                      >
                        <Image source={{ uri: fileUri(g.photo) }} style={styles.guideImage} resizeMethod="resize" />
                      </Pressable>
                      <View style={styles.guideDelete}>
                        <IconButton icon="close-circle" label={t(L('Delete your pose {n}', 'I-delete ang pose mo {n}'), { n: i + 1 })} onPress={() => deleteGuide(g)} />
                      </View>
                    </View>
                  ))}
                </ScrollView>
              ) : null}
            </>
          )
        }
        ListEmptyComponent={<Text style={styles.empty}>{filter === 'Favorites' && !pack ? t(L('Tap the heart on a pose to save it here.', 'I-tap ang heart sa pose para ma-save dito.')) : t(L('No poses here. Try another button above.', 'Walang pose dito. Subukan ang ibang button sa taas.'))}</Text>}
        renderItem={({ item }) => {
          const favorite = favorites.includes(item.id);
          const order = shotList.indexOf(item.id) + 1;
          const on = choosing ? order > 0 : item.id === poseId && !guide;
          return (
            <View style={[styles.cell, { maxWidth: `${100 / columns}%` }]}>
              <Pressable
                onPress={() => (choosing ? toggleShot(item.id) : choosePose(item.id))}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={choosing ? item.name : t(L('Use pose: {name}', 'Gamitin ang pose: {name}'), { name: item.name })}
                style={({ pressed }) => [styles.card, on && styles.cardOn, pressed && styles.pressed]}
              >
                <PoseOutline pose={item} width={130} height={142} />
                <View style={styles.names}>
                  <Text style={styles.name} numberOfLines={1}>
                    {item.name}
                  </Text>
                  {item.id === thisWeek ? (
                    <Text style={styles.week}>{t(L('Pose of the week', 'Pose of the week'))}</Text>
                  ) : item.figures.length > 2 ? (
                    <Text style={styles.note}>{t(L('{n} people', '{n} tao'), { n: item.figures.length })}</Text>
                  ) : null}
                </View>
              </Pressable>
              {choosing ? null : (
                <View style={styles.heart}>
                  <IconButton
                    icon={favorite ? 'heart' : 'heart-outline'}
                    label={`${favorite ? t(L('Remove from favorites', 'Alisin sa favorites')) : t(L('Add to favorites', 'Idagdag sa favorites'))}: ${item.name}`}
                    active={favorite}
                    onPress={() => toggleFavorite(item.id)}
                  />
                </View>
              )}
              {order > 0 ? (
                <View style={styles.order}>
                  {shotDone.includes(item.id) ? <Ionicons name="checkmark" size={16} color={colors.onAccent} /> : <Text style={styles.orderText}>{order}</Text>}
                </View>
              ) : null}
            </View>
          );
        }}
      />

      {choosing ? (
        <View style={[styles.bar, { paddingBottom: insets.bottom + 12 }]}>
          <View style={styles.action}>
            <Button title={t(L('Clear', 'Burahin'))} secondary disabled={shotList.length === 0} onPress={() => update({ shotList: [], shotDone: [] })} />
          </View>
          <View style={styles.action}>
            <Button
              title={t(L('Start ({n})', 'Simulan ({n})'), { n: shotList.length })}
              disabled={shotList.length === 0}
              onPress={() => {
                update({ shotDone: [] });
                choosePose(shotList[0]);
              }}
            />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  own: { flexDirection: 'row', alignItems: 'center', gap: 14, margin: 6, padding: 16, borderRadius: 16, backgroundColor: colors.surface },
  guides: { gap: 8, padding: 6 },
  guide: { borderRadius: 16, borderWidth: 2, borderColor: colors.surface, overflow: 'hidden' },
  guideImage: { width: 105, height: 140 },
  guideDelete: { position: 'absolute', top: 0, right: 0 },
  ownText: { flex: 1, gap: 2 },
  cell: { flex: 1, padding: 6 },
  card: { backgroundColor: colors.surface, borderRadius: 16, paddingTop: 22, paddingBottom: 10, alignItems: 'center', gap: 8, borderWidth: 2, borderColor: colors.surface },
  cardOn: { borderColor: colors.accent },
  pressed: { opacity: 0.6 },
  names: { minHeight: 40, alignItems: 'center', paddingHorizontal: 6 },
  name: { color: colors.text, fontSize: 15, fontWeight: '600' },
  note: { color: colors.muted, fontSize: 13 },
  week: { color: colors.accent, fontSize: 13, fontWeight: '600' },
  heart: { position: 'absolute', top: 6, right: 6 },
  order: { position: 'absolute', top: 14, left: 14, minWidth: 26, height: 26, borderRadius: 13, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  orderText: { color: colors.onAccent, fontSize: 14, fontWeight: '800' },
  empty: { color: colors.muted, fontSize: 16, textAlign: 'center', marginTop: 60, paddingHorizontal: 30 },
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingTop: 12, backgroundColor: colors.background },
  action: { flex: 1 },
});
