import { useCameraPermissions } from 'expo-camera';
import { useEffect } from 'react';
import { AppState, Linking, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CameraScreen } from '@/components/CameraScreen';
import { PoseOutline } from '@/components/PoseOutline';
import { Button, Chip } from '@/components/ui';
import { getPose } from '@/data/poses';
import { useStore } from '@/lib/store';
import { L, useT } from '@/lib/text';
import { colors } from '@/lib/theme';

export default function Home() {
  const { introSeen, language, update } = useStore();
  const t = useT();
  const [permission, request, refresh] = useCameraPermissions();
  const insets = useSafeAreaInsets();

  // The person may allow the camera in the phone's settings and then come back.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh().catch(() => {});
    });
    return () => sub.remove();
  }, [refresh]);

  if (!permission) return null;
  if (permission.granted && introSeen) return <CameraScreen />;

  const refused = introSeen && !permission.granted;
  const mustUseSettings = refused && !permission.canAskAgain;

  const start = async () => {
    if (mustUseSettings) {
      if (Platform.OS !== 'web') await Linking.openSettings();
      return;
    }
    if (!permission.granted) await request();
    update({ introSeen: true });
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.languages}>
        <Chip title="English" selected={language === 'en'} onPress={() => update({ language: 'en' })} />
        <Chip title="Taglish" selected={language === 'tl'} onPress={() => update({ language: 'tl' })} />
      </View>
      <PoseOutline pose={getPose('hand-on-hip')} width={200} height={280} color={colors.accent} />
      <View style={styles.text}>
        <Text style={styles.title}>{refused ? t(L('The camera is off', 'Naka-off ang camera')) : t(L('Copy the outline. Your friend takes the photo.', 'Gayahin ang outline. Friend mo ang kukuha ng photo.'))}</Text>
        <Text style={styles.body}>
          {mustUseSettings
            ? t(L('Stancy needs the camera to show the pose outline. Turn on Camera in the app permissions, then come back.', 'Kailangan ng Stancy ang camera para sa pose outline. I-on ang Camera sa app permissions, tapos bumalik dito.'))
            : refused
              ? t(L('Stancy needs the camera to show the pose outline and take photos.', 'Kailangan ng Stancy ang camera para sa pose outline at photos.'))
              : t(L('Next, your phone will ask to use the camera.', 'Susunod, hihingi ng permission ang phone para sa camera.'))}
        </Text>
      </View>
      <Button title={mustUseSettings ? t(L('Open settings', 'Buksan ang settings')) : refused ? t(L('Allow camera', 'Payagan ang camera')) : t(L('Start', 'Simulan'))} onPress={start} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 28, justifyContent: 'space-evenly', alignItems: 'center', backgroundColor: colors.background },
  languages: { flexDirection: 'row', gap: 8 },
  text: { gap: 10 },
  title: { color: colors.text, fontSize: 26, lineHeight: 33, fontWeight: '700', textAlign: 'center' },
  body: { color: colors.muted, fontSize: 16, lineHeight: 23, textAlign: 'center' },
});
