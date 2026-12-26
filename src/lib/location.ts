import { Accuracy, getCurrentPositionAsync, getLastKnownPositionAsync, requestForegroundPermissionsAsync } from 'expo-location';

/** Indoors the phone can search for a very long time, so stop after 15 seconds. */
const giveUp = () => new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Took too long')), 15000));

/**
 * Uses whatever the phone already allows, without asking to turn on Google's extra location settings.
 * Returns null if the person said no. Throws if the phone cannot find itself.
 * "rough" is quick and right to a few kilometers. "exact" is for marking a spot.
 */
export async function findMe(detail: 'rough' | 'exact'): Promise<{ lat: number; lon: number } | null> {
  const { granted } = await requestForegroundPermissionsAsync();
  if (!granted) return null;
  const known = detail === 'rough' ? await getLastKnownPositionAsync() : null;
  const { coords } = known ?? (await Promise.race([getCurrentPositionAsync({ accuracy: detail === 'rough' ? Accuracy.Low : Accuracy.High, mayShowUserSettingsDialog: false }), giveUp()]));
  return { lat: coords.latitude, lon: coords.longitude };
}
