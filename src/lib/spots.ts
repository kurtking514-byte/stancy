import type { ImageSourcePropType } from 'react-native';

import { SPOTS } from '@/data/spots';
import { fileUri } from '@/lib/photos';
import { useStore, type OwnSpot } from '@/lib/store';
import { useT } from '@/lib/text';

/** Built-in spots and the person's own spots, in the same shape and one language. */
export type SpotView = {
  id: string;
  name: string;
  area: string;
  bestTime: string;
  whereToStand: string;
  rules: string;
  mapSearch?: string;
  poseId: string;
  /** The official shot. A photo chosen by the person comes first. */
  photo?: ImageSourcePropType;
  lat?: number;
  lon?: number;
  own: boolean;
  checked: boolean;
};

export function useSpots(): SpotView[] {
  const { ownSpots, spotShots } = useStore();
  const t = useT();
  const mine = ownSpots.map((s: OwnSpot): SpotView => ({
    id: s.id,
    name: s.name,
    area: '',
    bestTime: s.bestTime,
    whereToStand: s.whereToStand,
    rules: '',
    mapSearch: s.mapSearch || undefined,
    poseId: s.poseId,
    photo: s.photo ? { uri: fileUri(s.photo) } : undefined,
    lat: s.lat,
    lon: s.lon,
    own: true,
    checked: true,
  }));
  const builtIn = SPOTS.map((s): SpotView => ({ ...s, bestTime: t(s.bestTime), whereToStand: t(s.whereToStand), rules: t(s.rules), own: false }));
  return [...mine, ...builtIn].map((s) => (spotShots[s.id] ? { ...s, photo: { uri: fileUri(spotShots[s.id].photo) } } : s));
}
