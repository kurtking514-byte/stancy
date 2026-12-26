import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

import { PLACES, type Place } from '@/data/places';
import { getPose, POSES } from '@/data/poses';
import type { Photo } from '@/lib/photos';
import { OUTLINE_COLORS } from '@/lib/theme';
import type { Language } from '@/lib/words';

const KEY = 'stancy/v1';

export type TimerSeconds = 0 | 3 | 5 | 10;
export type FlashSetting = 'off' | 'auto' | 'on';

/** The person's own photo, used in place of a drawn outline. */
export type Guide = { photo: string; lines: string; mode: 'lines' | 'photo'; width: number; height: number };

export type OwnSpot = { id: string; name: string; whereToStand: string; bestTime: string; mapSearch: string; poseId: string; photo?: string; lat?: number; lon?: number };

type Saved = {
  introSeen: boolean;
  language: Language;
  poseId: string;
  favorites: string[];
  timer: TimerSeconds;
  flash: FlashSetting;
  grid: boolean;
  burst: boolean;
  /** Color of the outline over the camera. */
  outlineColor: string;
  /** Shows poses the other way around, left to right. */
  flipPose: boolean;
  /** Blinks the phone light during the timer. */
  blinkLight: boolean;
  voice: boolean;
  tips: boolean;
  photos: Photo[];
  guide: Guide | null;
  /** Every own photo turned into a pose, newest first. */
  guides: Guide[];
  /** The spot chosen with "Shoot this". New photos are saved under it. */
  spotId: string | null;
  /** When that spot was chosen, so it can be let go after the visit. */
  spotSince: number;
  /** Spot id → the photo to recreate there, chosen by the person. */
  spotShots: Record<string, Guide>;
  /** Spot id → when the first photo was taken there. */
  stamps: Record<string, number>;
  ownSpots: OwnSpot[];
  shotList: string[];
  shotDone: string[];
  place: Place;
};

const DEFAULTS: Saved = {
  introSeen: false,
  language: 'en',
  poseId: POSES[0].id,
  favorites: [],
  timer: 0,
  flash: 'off',
  grid: false,
  burst: false,
  outlineColor: OUTLINE_COLORS[0].color,
  flipPose: false,
  blinkLight: false,
  voice: true,
  tips: true,
  photos: [],
  guide: null,
  guides: [],
  spotId: null,
  spotSince: 0,
  spotShots: {},
  stamps: {},
  ownSpots: [],
  shotList: [],
  shotDone: [],
  place: PLACES[0],
};

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

function createActions(change: (fn: (s: Saved) => Partial<Saved>) => void) {
  return {
    update: (c: Partial<Omit<Saved, 'photos' | 'guides' | 'favorites' | 'stamps' | 'ownSpots' | 'spotShots'>>) => change(() => c),
    toggleFavorite: (id: string) => change((s) => ({ favorites: toggle(s.favorites, id) })),
    toggleShot: (id: string) => change((s) => ({ shotList: toggle(s.shotList, id), shotDone: s.shotDone.filter((x) => x !== id) })),
    /** Saves a new photo (newest first), ticks the shot list and stamps the passport. */
    addPhotos: (photos: Photo[]) =>
      change((s) => {
        const first = photos.find((p) => !p.edited);
        const stamp = first?.spotId && !s.stamps[first.spotId] ? { [first.spotId]: first.createdAt } : {};
        const done = first?.poseId && s.shotList.includes(first.poseId) && !s.shotDone.includes(first.poseId) ? [first.poseId] : [];
        return { photos: [...photos, ...s.photos], stamps: { ...s.stamps, ...stamp }, shotDone: [...s.shotDone, ...done] };
      }),
    setAsset: (id: string, assetId: string) => change((s) => ({ photos: s.photos.map((p) => (p.id === id ? { ...p, assetId } : p)) })),
    removePhotos: (ids: string[]) => change((s) => ({ photos: s.photos.filter((p) => !ids.includes(p.id)) })),
    addGuide: (guide: Guide) => change((s) => ({ guide, guides: [guide, ...s.guides] })),
    removeGuide: (photo: string) =>
      change((s) => ({ guides: s.guides.filter((g) => g.photo !== photo), guide: s.guide?.photo === photo ? null : s.guide })),
    addOwnSpot: (spot: OwnSpot) => change((s) => ({ ownSpots: [spot, ...s.ownSpots] })),
    /** Sets the photo to recreate at a spot. */
    setSpotShot: (id: string, shot: Guide) =>
      change((s) => ({ spotShots: { ...s.spotShots, [id]: shot }, guide: s.guide && s.guide.photo === s.spotShots[id]?.photo ? null : s.guide })),
    removeOwnSpot: (id: string) =>
      change((s) => ({
        ownSpots: s.ownSpots.filter((x) => x.id !== id),
        spotShots: Object.fromEntries(Object.entries(s.spotShots).filter(([spot]) => spot !== id)),
        guide: s.guide && s.guide.photo === s.spotShots[id]?.photo ? null : s.guide,
        spotId: s.spotId === id ? null : s.spotId,
      })),
  };
}

type Store = Saved & ReturnType<typeof createActions>;

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Saved | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((text) => {
        const data = { ...DEFAULTS, ...(text ? JSON.parse(text) : {}) } as Saved;
        const real = (ids: string[]) => ids.filter((id) => POSES.some((p) => p.id === id));
        setSaved({ ...data, poseId: getPose(data.poseId).id, shotList: real(data.shotList), shotDone: real(data.shotDone) });
      })
      .catch(() => setSaved(DEFAULTS));
  }, []);

  useEffect(() => {
    if (!saved) return;
    // Browser pictures are too big to store, so they last only until the page reloads.
    const data = Platform.OS === 'web' ? { ...saved, photos: [], guide: null, guides: [], spotShots: {} } : saved;
    AsyncStorage.setItem(KEY, JSON.stringify(data)).catch((e) => console.warn('Could not save settings', e));
  }, [saved]);

  const change = useCallback((fn: (s: Saved) => Partial<Saved>) => setSaved((s) => (s ? { ...s, ...fn(s) } : s)), []);
  const actions = useMemo(() => createActions(change), [change]);
  const store = useMemo(() => (saved ? { ...saved, ...actions } : null), [saved, actions]);
  if (!store) return null;
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}
