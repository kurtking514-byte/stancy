import type { ImageSourcePropType } from 'react-native';

import { L, type Text } from '@/lib/words';

export type Spot = {
  id: string;
  name: string;
  area: string;
  bestTime: Text;
  whereToStand: Text;
  /** Entrance fee, photo rules, opening hours. */
  rules: Text;
  /** What to search for in the maps app. */
  mapSearch?: string;
  /** Puts the pin on the spot map. */
  lat: number;
  lon: number;
  /** Which outline to use. Must match an id in poses.ts. */
  poseId: string;
  /** Your own official shot: put it in assets/spots, then photo: require('../../assets/spots/name.jpg') */
  photo?: ImageSourcePropType;
  /** false = an idea that nobody on the team has tried at the real place yet. */
  checked: boolean;
};

const ASK = L('Not checked yet. Look up fees, hours and photo rules before you go.', 'Hindi pa na-check. Alamin muna ang bayad, oras at photo rules bago pumunta.');
const EARLY = L('Early morning, when there are fewer people', 'Maagang umaga, kapag konti pa ang tao');
const LATE = L('Late afternoon, during golden hour', 'Hapon, sa golden hour');

// Starter ideas at well-known places. The place names are real, but the shots are
// only suggestions. Visit each one, take your official shot, then set checked: true.
export const SPOTS: Spot[] = [
  {
    id: 'intramuros',
    name: 'Intramuros',
    area: 'Manila',
    bestTime: EARLY,
    whereToStand: L('Walk along an old stone street, with the walls beside you.', 'Lakad sa lumang batong kalye, katabi ang mga pader.'),
    rules: ASK,
    mapSearch: 'Intramuros, Manila',
    lat: 14.59,
    lon: 120.975,
    poseId: 'side-walk',
    checked: false,
  },
  {
    id: 'rizal-park',
    name: 'Rizal Park',
    area: 'Manila',
    bestTime: LATE,
    whereToStand: L('Stand far from the monument so it fits behind you.', 'Tumayo nang malayo sa monumento para kasya ito sa likod mo.'),
    rules: ASK,
    mapSearch: 'Rizal Monument, Manila',
    lat: 14.582,
    lon: 120.979,
    poseId: 'easy-stand',
    checked: false,
  },
  {
    id: 'binondo',
    name: 'Binondo',
    area: 'Manila',
    bestTime: LATE,
    whereToStand: L('Stand near a Chinatown arch or a row of shop signs, away from cars.', 'Tumayo malapit sa Chinatown arch o mga shop sign, malayo sa sasakyan.'),
    rules: ASK,
    mapSearch: 'Binondo Chinatown Arch, Manila',
    lat: 14.6,
    lon: 120.975,
    poseId: 'hands-in-pockets',
    checked: false,
  },
  {
    id: 'up-diliman',
    name: 'UP Diliman',
    area: 'Quezon City',
    bestTime: EARLY,
    whereToStand: L('Stand on the path under the big trees of the Academic Oval.', 'Tumayo sa daan sa ilalim ng malalaking puno ng Academic Oval.'),
    rules: ASK,
    mapSearch: 'UP Diliman Academic Oval, Quezon City',
    lat: 14.655,
    lon: 121.065,
    poseId: 'walk-forward',
    checked: false,
  },
  {
    id: 'calle-crisologo',
    name: 'Calle Crisologo',
    area: 'Vigan',
    bestTime: EARLY,
    whereToStand: L('Stand in the middle of the cobblestone street, old houses on both sides.', 'Tumayo sa gitna ng cobblestone na kalye, lumang bahay sa magkabilang gilid.'),
    rules: ASK,
    mapSearch: 'Calle Crisologo, Vigan',
    lat: 17.572,
    lon: 120.389,
    poseId: 'duo-hand-in-hand',
    checked: false,
  },
  {
    id: 'burnham-park',
    name: 'Burnham Park',
    area: 'Baguio',
    bestTime: EARLY,
    whereToStand: L('Sit beside the lake, with the boats behind you.', 'Umupo sa tabi ng lake, nasa likod ang mga bangka.'),
    rules: ASK,
    mapSearch: 'Burnham Park, Baguio',
    lat: 16.412,
    lon: 120.593,
    poseId: 'floor-sit',
    checked: false,
  },
  {
    id: 'banaue',
    name: 'Banaue Rice Terraces',
    area: 'Ifugao',
    bestTime: EARLY,
    whereToStand: L('Stand at a viewpoint, back to the camera or half turned to the terraces.', 'Tumayo sa viewpoint, nakatalikod o medyo paharap sa terraces.'),
    rules: ASK,
    mapSearch: 'Banaue Rice Terraces Viewpoint',
    lat: 16.92,
    lon: 121.06,
    poseId: 'look-away',
    checked: false,
  },
  {
    id: 'taal-view',
    name: 'Taal Lake view',
    area: 'Tagaytay',
    bestTime: EARLY,
    whereToStand: L('Stand safely behind the railing, with the lake behind you.', 'Tumayo nang safe sa loob ng railing, nasa likod ang lake.'),
    rules: ASK,
    mapSearch: 'Taal Lake viewpoint, Tagaytay',
    lat: 14.1,
    lon: 120.94,
    poseId: 'open-arms',
    checked: false,
  },
  {
    id: 'cagsawa',
    name: 'Cagsawa Ruins',
    area: 'Albay',
    bestTime: EARLY,
    whereToStand: L('Stand to one side so the tower and Mayon both show.', 'Tumayo sa gilid para kita ang tore at ang Mayon.'),
    rules: ASK,
    mapSearch: 'Cagsawa Ruins, Daraga, Albay',
    lat: 13.166,
    lon: 123.701,
    poseId: 'hand-on-hip',
    checked: false,
  },
  {
    id: 'white-beach',
    name: 'White Beach',
    area: 'Boracay',
    bestTime: L('Sunset. The beach faces west.', 'Sunset. Nakaharap sa kanluran ang beach.'),
    whereToStand: L('Stand near the water with the sun behind you, for a dark outline shot.', 'Tumayo malapit sa tubig, nasa likod ang araw, para sa silhouette shot.'),
    rules: ASK,
    mapSearch: 'White Beach, Boracay',
    lat: 11.96,
    lon: 121.925,
    poseId: 'jump',
    checked: false,
  },
  {
    id: 'magellans-cross',
    name: 'Magellan’s Cross',
    area: 'Cebu City',
    bestTime: EARLY,
    whereToStand: L('Stand outside, in front of the small round chapel.', 'Tumayo sa labas, sa harap ng maliit na chapel.'),
    rules: ASK,
    mapSearch: 'Magellan’s Cross, Cebu City',
    lat: 10.293,
    lon: 123.902,
    poseId: 'duo-side-by-side',
    checked: false,
  },
  {
    id: 'chocolate-hills',
    name: 'Chocolate Hills',
    area: 'Carmen, Bohol',
    bestTime: EARLY,
    whereToStand: L('Stand on the view deck with the hills spread out behind you.', 'Tumayo sa view deck, nakalatag ang mga burol sa likod mo.'),
    rules: ASK,
    mapSearch: 'Chocolate Hills Complex, Carmen, Bohol',
    lat: 9.797,
    lon: 124.168,
    poseId: 'barkada-3-line',
    checked: false,
  },
  {
    id: 'cloud-9',
    name: 'Cloud 9 boardwalk',
    area: 'Siargao',
    bestTime: EARLY,
    whereToStand: L('Walk along the wooden boardwalk, sea on both sides.', 'Lakad sa wooden boardwalk, dagat sa magkabilang gilid.'),
    rules: ASK,
    mapSearch: 'Cloud 9 Boardwalk, General Luna, Siargao',
    lat: 9.813,
    lon: 126.165,
    poseId: 'barkada-4-walk',
    checked: false,
  },
];
