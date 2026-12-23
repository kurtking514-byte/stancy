import { Accuracy, getCurrentPositionAsync, getLastKnownPositionAsync, requestForegroundPermissionsAsync } from 'expo-location';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Chip, Header } from '@/components/ui';
import { PLACES } from '@/data/places';
import { notify } from '@/lib/dialogs';
import { clock, sunTimes } from '@/lib/sun';
import { useStore } from '@/lib/store';
import { L, useT } from '@/lib/text';
import { colors } from '@/lib/theme';

const DAY = 86400000;

/** Indoors the phone can search for a very long time, so stop after 15 seconds. */
const giveUp = () => new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Took too long')), 15000));

export default function GoldenScreen() {
  const t = useT();
  const { place, update } = useStore();
  const insets = useSafeAreaInsets();
  const [now, setNow] = useState(() => Date.now());
  const [finding, setFinding] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const today = sunTimes(now, place.lat, place.lon, place.offset);
  const tomorrow = sunTimes(now + DAY, place.lat, place.lon, place.offset);

  const findMe = async () => {
    setFinding(true);
    try {
      const { granted } = await requestForegroundPermissionsAsync();
      if (!granted) {
        notify(t(L('Location is off', 'Naka-off ang location')), t(L('Pick the nearest city instead.', 'Piliin na lang ang pinakamalapit na city.')));
        return;
      }
      // Sun times change very little over a few kilometers, so a rough location is enough.
      const found = (await getLastKnownPositionAsync()) ?? (await Promise.race([getCurrentPositionAsync({ accuracy: Accuracy.Low }), giveUp()]));
      update({
        place: { name: '', lat: found.coords.latitude, lon: found.coords.longitude, offset: -new Date().getTimezoneOffset() * 60000 },
      });
    } catch (error) {
      console.warn('Location failed', error);
      notify(t(L('Location not found', 'Hindi nahanap ang location')), t(L('Pick the nearest city instead.', 'Piliin na lang ang pinakamalapit na city.')));
    } finally {
      setFinding(false);
    }
  };

  let status = '';
  let golden = false;
  if (today && tomorrow) {
    const inMorning = now >= today.sunrise && now < today.morningEnd;
    const inEvening = now >= today.eveningStart && now < today.sunset;
    golden = inMorning || inEvening;
    const until = (time: number) => {
      const minutes = Math.max(1, Math.round((time - now) / 60000));
      return minutes < 60 ? `${minutes}\u00A0min` : `${Math.floor(minutes / 60)}\u00A0h ${minutes % 60}\u00A0min`;
    };
    const start = now < today.sunrise ? today.sunrise : now < today.eveningStart ? today.eveningStart : tomorrow.sunrise;
    status = golden
      ? t(L('It is golden hour now. {time} left.', 'Golden hour na ngayon. {time} na lang.'), { time: until(inMorning ? today.morningEnd : today.sunset) })
      : t(L('Next golden hour: {clock}, in {time}', 'Susunod na golden hour: {clock}, {time} pa'), { clock: clock(start, place.offset), time: until(start) });
  }

  return (
    <View style={styles.screen}>
      <Header title="Golden hour" />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        <Text style={styles.place}>{place.name || t(L('Your location', 'Location mo'))}</Text>
        {today ? (
          <>
            <Text style={[styles.status, golden && styles.now]}>{status}</Text>
            <View style={styles.times}>
              <Times title={t(L('Morning', 'Umaga'))} from={clock(today.sunrise, place.offset)} to={clock(today.morningEnd, place.offset)} note={t(L('Starts at sunrise', 'Simula sa sunrise'))} />
              <Times title={t(L('Afternoon', 'Hapon'))} from={clock(today.eveningStart, place.offset)} to={clock(today.sunset, place.offset)} note={t(L('Ends at sunset', 'Hanggang sunset'))} />
            </View>
          </>
        ) : (
          <Text style={styles.status}>{t(L('No golden hour here today.', 'Walang golden hour dito ngayon.'))}</Text>
        )}
        <Text style={styles.note}>
          {t(L('The light is soft and warm at these times. Clouds and mountains can change it.', 'Malambot at warm ang ilaw sa mga oras na ito. Pwede itong magbago dahil sa ulap at bundok.'))}
        </Text>

        <Text style={styles.section}>{t(L('Change place', 'Palitan ang lugar'))}</Text>
        <Button title={finding ? t(L('Finding you…', 'Hinahanap ka…')) : t(L('Use my location', 'Gamitin ang location ko'))} icon="locate-outline" secondary disabled={finding} onPress={findMe} />
        <View style={styles.places}>
          {PLACES.map((p) => (
            <Chip key={p.name} title={p.name} selected={p.name === place.name} onPress={() => update({ place: p })} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function Times({ title, from, to, note }: { title: string; from: string; to: string; note: string }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.time}>{from}</Text>
      <Text style={styles.time}>{to}</Text>
      <Text style={styles.note}>{note}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 14 },
  place: { color: colors.muted, fontSize: 16 },
  status: { color: colors.text, fontSize: 25, lineHeight: 32, fontWeight: '700', marginTop: -8 },
  now: { color: colors.accent },
  times: { flexDirection: 'row', gap: 12 },
  card: { flex: 1, padding: 16, borderRadius: 18, backgroundColor: colors.surface, gap: 2 },
  cardTitle: { color: colors.accent, fontSize: 15, fontWeight: '700', marginBottom: 4 },
  time: { color: colors.text, fontSize: 23, fontWeight: '700', fontVariant: ['tabular-nums'] },
  note: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  section: { color: colors.text, fontSize: 19, fontWeight: '700', marginTop: 12 },
  places: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
