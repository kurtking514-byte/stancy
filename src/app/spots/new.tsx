import { useState } from 'react';
import { Image, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PoseOutline } from '@/components/PoseOutline';
import { Button, goBack, Header } from '@/components/ui';
import { POSES } from '@/data/poses';
import { notify } from '@/lib/dialogs';
import { encode, loadImage, shrink } from '@/lib/edit';
import { pickPhoto } from '@/lib/guide';
import { findMe } from '@/lib/location';
import { storeFile } from '@/lib/photos';
import { useStore } from '@/lib/store';
import { L, useT } from '@/lib/text';
import { colors } from '@/lib/theme';

export default function NewSpotScreen() {
  const t = useT();
  const { poseId: currentPose, addOwnSpot } = useStore();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [whereToStand, setWhere] = useState('');
  const [bestTime, setBestTime] = useState('');
  const [mapSearch, setMapSearch] = useState('');
  const [poseId, setPoseId] = useState(currentPose);
  const [picture, setPicture] = useState<string | null>(null);
  const [here, setHere] = useState<{ lat: number; lon: number } | null>(null);
  const [finding, setFinding] = useState(false);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const photo = picture ? await storeFile(encode(shrink(await loadImage(picture), 1400), 'jpg'), 'spot') : undefined;
      addOwnSpot({ id: `own-${Date.now()}`, name: name.trim(), whereToStand: whereToStand.trim(), bestTime: bestTime.trim(), mapSearch: mapSearch.trim(), poseId, photo, ...here });
      goBack();
    } catch (error) {
      console.warn('Spot not saved', error);
      notify(t(L('Spot not saved', 'Hindi na-save ang spot')), t(L('Try a different photo, or save without one.', 'Subukan ang ibang photo, o i-save nang walang photo.')));
      setSaving(false);
    }
  };

  const locate = async () => {
    setFinding(true);
    try {
      const found = await findMe('exact');
      if (found) setHere(found);
      else notify(t(L('Location is off', 'Naka-off ang location')), t(L('Type the address or place name instead.', 'I-type na lang ang address o pangalan ng lugar.')));
    } catch (error) {
      console.warn('Location failed', error);
      notify(t(L('Location not found', 'Hindi nahanap ang location')), t(L('Check that location is on and step outside, or type the address.', 'I-check kung naka-on ang location at lumabas, o i-type ang address.')));
    } finally {
      setFinding(false);
    }
  };

  const choosePhoto = async () => {
    try {
      const uri = await pickPhoto();
      if (uri) setPicture(uri);
    } catch (error) {
      console.warn('Picker failed', error);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      <Header title={t(L('Add your own spot', 'Magdagdag ng spot'))} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.note}>{t(L('Only you can see this spot. It is saved on your phone.', 'Ikaw lang ang makakakita nito. Naka-save ito sa phone mo.'))}</Text>
        <Field label={t(L('Name of the spot', 'Pangalan ng spot'))} value={name} onChange={setName} />
        <Field label={t(L('Where to stand (optional)', 'Saan tatayo (optional)'))} value={whereToStand} onChange={setWhere} />
        <Field label={t(L('Best time (optional)', 'Magandang oras (optional)'))} value={bestTime} onChange={setBestTime} />
        <Field label={t(L('Address or place to search in maps (optional)', 'Address o hahanapin sa maps (optional)'))} value={mapSearch} onChange={setMapSearch} />
        <Button
          title={finding ? t(L('Finding you…', 'Hinahanap ka…')) : here ? t(L('Location saved', 'Na-save ang location')) : t(L('I am at the spot now', 'Nasa spot ako ngayon'))}
          icon={here ? 'checkmark' : 'locate-outline'}
          secondary
          disabled={finding}
          onPress={locate}
        />
        <Text style={styles.note}>{t(L('Saves where you are, so the spot gets a pin on your map.', 'Sine-save kung nasaan ka, para may pin ang spot sa map mo.'))}</Text>

        <Text style={styles.label}>{t(L('Sample photo (optional)', 'Sample photo (optional)'))}</Text>
        {picture ? <Image source={{ uri: picture }} style={styles.picture} resizeMethod="resize" /> : null}
        <Button title={picture ? t(L('Change photo', 'Palitan ang photo')) : t(L('Choose a photo', 'Pumili ng photo'))} icon="image-outline" secondary onPress={choosePhoto} />

        <Text style={styles.label}>Pose</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.poses}>
          {POSES.map((p) => (
            <Pressable key={p.id} onPress={() => setPoseId(p.id)} accessibilityRole="button" accessibilityLabel={p.name} accessibilityState={{ selected: p.id === poseId }} style={[styles.pose, p.id === poseId && styles.poseOn]}>
              <PoseOutline pose={p} width={70} height={84} />
              <Text style={styles.poseName} numberOfLines={1}>
                {p.name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </ScrollView>
      <View style={[styles.save, { paddingBottom: insets.bottom + 14 }]}>
        <Button title={saving ? t(L('Saving…', 'Sine-save…')) : t(L('Save spot', 'I-save ang spot'))} disabled={!name.trim() || saving} onPress={save} />
      </View>
    </KeyboardAvoidingView>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (text: string) => void }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput value={value} onChangeText={onChange} accessibilityLabel={label} style={styles.input} maxLength={160} selectionColor={colors.accent} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 14 },
  note: { color: colors.muted, fontSize: 15, lineHeight: 21 },
  field: { gap: 6 },
  label: { color: colors.text, fontSize: 15, fontWeight: '600' },
  input: { minHeight: 50, borderRadius: 14, paddingHorizontal: 14, backgroundColor: colors.surface, color: colors.text, fontSize: 16 },
  picture: { width: 150, height: 200, borderRadius: 14 },
  poses: { gap: 8 },
  pose: { width: 96, padding: 8, borderRadius: 14, borderWidth: 2, borderColor: colors.surface, backgroundColor: colors.surface, alignItems: 'center', gap: 6 },
  poseOn: { borderColor: colors.accent },
  poseName: { color: colors.text, fontSize: 12 },
  save: { paddingHorizontal: 16, paddingTop: 10 },
});
