import type { IconName } from '@/components/ui';
import { L, type Text } from '@/lib/words';

export type TipCard = { id: string; title: Text; icon: IconName; tips: Text[] };

export const LIGHTING: TipCard[] = [
  {
    id: 'sunny',
    title: L('Sunny', 'Maaraw'),
    icon: 'sunny',
    tips: [
      L('Stand in the shade, facing the bright side.', 'Pumwesto sa lilim, nakaharap sa maliwanag.'),
      L('At noon, avoid sun straight above. It makes dark eyes.', 'Kapag tanghali, iwas sa tirik na araw. Umiitim ang ilalim ng mata.'),
      L('Early morning and late afternoon look softest.', 'Pinakamalambot ang ilaw sa umaga at hapon.'),
    ],
  },
  {
    id: 'window',
    title: L('Window', 'Bintana'),
    icon: 'browsers',
    tips: [
      L('Face the window, or turn a little to the side.', 'Humarap sa bintana, o medyo pa-side.'),
      L('Do not put the window behind you.', 'Huwag ilagay ang bintana sa likod mo.'),
      L('Turn off the room lights so colors match.', 'Patayin ang ilaw sa kwarto para pantay ang kulay.'),
    ],
  },
  {
    id: 'night',
    title: L('Night', 'Gabi'),
    icon: 'moon',
    tips: [
      L('Find a bright sign or shop and face it.', 'Humanap ng maliwanag na sign o shop at humarap doon.'),
      L('Hold very still. Lean the phone on something.', 'Huwag gumalaw. Isandal ang phone kung kaya.'),
      L('Step closer instead of zooming.', 'Lumapit na lang kaysa mag-zoom.'),
    ],
  },
  {
    id: 'yellow',
    title: L('Yellow indoor lights', 'Dilaw na ilaw sa loob'),
    icon: 'bulb',
    tips: [
      L('Do not stand right under the lamp.', 'Huwag tumapat sa ilalim ng ilaw.'),
      L('Move near a window or a white wall.', 'Lumapit sa bintana o puting pader.'),
      L('Use one kind of light, not two colors at once.', 'Isang klase ng ilaw lang, huwag dalawang kulay.'),
    ],
  },
];

export const STYLE_TIPS: TipCard[] = [
  {
    id: 'background',
    title: L('Background', 'Background'),
    icon: 'image',
    tips: [
      L('Look behind the person first: no poles or bins near the head.', 'Tingnan muna ang likod: walang poste o basurahan malapit sa ulo.'),
      L('Step one or two meters away from the wall.', 'Lumayo nang isa o dalawang metro sa pader.'),
      L('Plain walls, doors, stairs and plants are easy wins.', 'Plain na pader, pinto, hagdan at halaman ang madaling maganda.'),
    ],
  },
  {
    id: 'outfit',
    title: L('Outfit', 'Outfit'),
    icon: 'shirt',
    tips: [
      L('Wear a color that is different from the background.', 'Magsuot ng kulay na iba sa background.'),
      L('For groups, pick two or three matching colors.', 'Kapag barkada, pumili ng dalawa o tatlong bagay na kulay.'),
      L('Empty your pockets and fix straps before the shot.', 'Alisin ang laman ng bulsa at ayusin ang strap bago mag-shoot.'),
    ],
  },
];
