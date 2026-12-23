import Ionicons from '@expo/vector-icons/Ionicons';
import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PoseOutline } from '@/components/PoseOutline';
import { Button, Chip, Header, SwitchRow, type IconName } from '@/components/ui';
import { poseOfTheWeek, weekNumber } from '@/data/poses';
import { clock, sunTimes } from '@/lib/sun';
import { useStore } from '@/lib/store';
import { L, useT } from '@/lib/text';
import { colors } from '@/lib/theme';

export default function MoreScreen() {
  const t = useT();
  const { language, voice, blinkLight, tips, place, stamps, photos, update } = useStore();
  const insets = useSafeAreaInsets();
  const [now] = useState(() => new Date());
  const pose = poseOfTheWeek(now);
  const doneThisWeek = photos.some((p) => p.poseId === pose.id && weekNumber(new Date(p.createdAt)) === weekNumber(now));
  const sun = sunTimes(now.getTime(), place.lat, place.lon, place.offset);
  const goldenTimes = sun && { place: place.name, a: clock(sun.eveningStart, place.offset), b: clock(sun.sunset, place.offset) };
  const goldenNote = !goldenTimes
    ? place.name || t(L('Your location', 'Location mo'))
    : place.name
      ? t(L('Today in {place}: {a} to {b}', 'Ngayon sa {place}: {a} hanggang {b}'), goldenTimes)
      : t(L('Today where you are: {a} to {b}', 'Ngayon sa location mo: {a} hanggang {b}'), goldenTimes);
  const stampCount = Object.keys(stamps).length;

  return (
    <View style={styles.screen}>
      <Header title={t(L('More', 'Iba pa'))} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.week}>
          <PoseOutline pose={pose} width={96} height={128} color={colors.accent} />
          <View style={styles.weekText}>
            <Text style={styles.label}>Pose of the week</Text>
            <Text style={styles.weekName}>{pose.name}</Text>
            <Text style={styles.note}>{doneThisWeek ? t(L('Done! A new pose comes on Monday.', 'Tapos na! May bagong pose sa Lunes.')) : t(pose.poseTip)}</Text>
            {doneThisWeek ? null : (
              <Button
                title={t(L('Try it', 'Subukan'))}
                onPress={() => {
                  update({ poseId: pose.id, guide: null });
                  router.dismissTo('/');
                }}
              />
            )}
          </View>
        </View>

        <LinkRow
          href="/golden"
          icon="partly-sunny-outline"
          title="Golden hour"
          note={goldenNote}
        />
        <LinkRow href="/passport" icon="ribbon-outline" title="Spot passport" note={t(L('Stamps: {n}', 'Stamps: {n}'), { n: stampCount })} />

        <Text style={styles.section}>{t(L('Settings', 'Settings'))}</Text>
        <View style={styles.row}>
          <Text style={[styles.title, styles.rowText]}>{t(L('Language', 'Wika'))}</Text>
          <Chip title="English" selected={language === 'en'} onPress={() => update({ language: 'en' })} />
          <Chip title="Taglish" selected={language === 'tl'} onPress={() => update({ language: 'tl' })} />
        </View>
        <SwitchRow
          title={t(L('Voice countdown', 'Boses sa countdown'))}
          note={t(L('Says the numbers out loud when the timer is on', 'Binabasa ang numbers kapag naka-timer'))}
          value={voice}
          onChange={(v) => update({ voice: v })}
        />
        <SwitchRow
          title={t(L('Light countdown', 'Ilaw sa countdown'))}
          note={t(L('Blinks the phone light with the timer, so you can see it from far away', 'Kumikislap ang ilaw ng phone sa timer, para kita mo kahit malayo'))}
          value={blinkLight}
          onChange={(v) => update({ blinkLight: v })}
        />
        <SwitchRow
          title={t(L('Tips on camera', 'Tips sa camera'))}
          note={t(L('Shows a short tip for each pose', 'May maikling tip sa bawat pose'))}
          value={tips}
          onChange={(v) => update({ tips: v })}
        />

        <Text style={styles.section}>Privacy</Text>
        <Text style={styles.note}>
          {t(
            L(
              'Your photos stay on this phone. The app has no account and no server, and does not send your photos or location anywhere.',
              'Nasa phone mo lang ang photos mo. Walang account at walang server ang app, at hindi nito pinapadala kahit saan ang photos o location mo.',
            ),
          )}
        </Text>
      </ScrollView>
    </View>
  );
}

function LinkRow({ href, icon, title, note }: { href: Href; icon: IconName; title: string; note: string }) {
  return (
    <Pressable onPress={() => router.push(href)} accessibilityRole="button" style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
      <Ionicons name={icon} size={24} color={colors.accent} />
      <View style={styles.rowText}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.note}>{note}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12 },
  week: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16, borderRadius: 18, backgroundColor: colors.surface },
  weekText: { flex: 1, gap: 6 },
  label: { color: colors.accent, fontSize: 14, fontWeight: '700' },
  weekName: { color: colors.text, fontSize: 21, fontWeight: '700' },
  link: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 18, backgroundColor: colors.surface },
  pressed: { opacity: 0.6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 56 },
  rowText: { flex: 1, gap: 2 },
  title: { color: colors.text, fontSize: 16, fontWeight: '600' },
  note: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  section: { color: colors.text, fontSize: 19, fontWeight: '700', marginTop: 14 },
});
