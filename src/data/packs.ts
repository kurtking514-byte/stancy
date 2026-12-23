import { L, type Text } from '@/lib/words';

/** Poses that fit an occasion. A pose can be in more than one pack. */
export type Pack = { id: string; name: Text; poses: string[] };

export const PACKS: Pack[] = [
  { id: 'ootd', name: L('OOTD', 'OOTD'), poses: ['hand-on-hip', 'hands-in-pockets', 'easy-stand', 'walk-forward', 'side-walk', 'leg-pop', 'mirror-full', 'chin-touch', 'crossed-ankles'] },
  { id: 'beach', name: L('Beach', 'Beach'), poses: ['beach-lounge', 'open-arms', 'jump', 'look-away', 'floor-sit', 'duo-hand-in-hand', 'barkada-4-jump', 'barkada-4-walk'] },
  { id: 'cafe', name: L('Cafe', 'Cafe'), poses: ['coffee-sit', 'chin-touch', 'chair-sit', 'crossed-legs', 'peace-sign'] },
  { id: 'travel', name: L('Travel', 'Travel'), poses: ['open-arms', 'look-away', 'walk-forward', 'step-sit', 'jump', 'hand-up', 'duo-shoulder', 'barkada-5-arms'] },
  { id: 'graduation', name: L('Graduation', 'Graduation'), poses: ['hand-up', 'easy-stand', 'arms-crossed', 'jump', 'duo-side-by-side', 'barkada-5-arms', 'barkada-7-class', 'barkada-4-jump'] },
  { id: 'family', name: L('Family', 'Pamilya'), poses: ['barkada-3-triangle', 'barkada-5-rows', 'barkada-6-rows', 'barkada-7-class', 'duo-sit', 'duo-side-by-side'] },
  { id: 'couple', name: L('Couple', 'Couple'), poses: ['duo-hand-in-hand', 'duo-heart', 'duo-shoulder', 'duo-back-to-back', 'duo-sit'] },
];
