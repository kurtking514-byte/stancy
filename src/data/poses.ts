import type { Figure } from '@/lib/figure';
import { L, type Text } from '@/lib/words';

export type PoseGroup = 'Solo' | 'Duo' | 'Barkada' | 'Sitting' | 'Walking' | 'Mirror';
export const POSE_GROUPS: PoseGroup[] = ['Solo', 'Duo', 'Barkada', 'Sitting', 'Walking', 'Mirror'];

export type Pose = {
  id: string;
  name: string;
  group: PoseGroup;
  /** For the person in the photo. Keep it to one short line. */
  poseTip: Text;
  /** For the friend holding the phone. Keep it to one short line. */
  photoTip: Text;
  figures: Figure[];
};

// Everyday stances reused by the group poses below.
const stand: Omit<Figure, 'x'> = { armL: { a: [-14, -4] }, armR: { a: [14, 4] }, legL: { a: [-7, -2] }, legR: { a: [7, 2] } };
const crouch: Omit<Figure, 'x'> = {
  armL: { a: [-24, 20] },
  armR: { a: [24, -20] },
  legL: { a: [-60, 0], s: [0.75, 0.8], layer: 'front' },
  legR: { a: [55, 4], s: [0.7, 0.85], layer: 'front' },
  feet: [-20, 20],
};
const floorFront: Omit<Figure, 'x'> = {
  armL: { a: [-30, 30] },
  armR: { a: [30, -30] },
  legL: { a: [-78, 70], s: [0.8, 0.7], layer: 'front' },
  legR: { a: [78, -70], s: [0.8, 0.7], layer: 'front' },
  feet: [60, -60],
};
const cheer: Omit<Figure, 'x'> = { armL: { a: [-150, -165] }, armR: { a: [150, 165] }, legL: { a: [-8, -3] }, legR: { a: [8, 3] } };
const jump: Omit<Figure, 'x'> = { armL: { a: [-140, -155] }, armR: { a: [140, 155] }, legL: { a: [-35, 30], s: [0.85, 0.75] }, legR: { a: [35, -25], s: [0.85, 0.75] }, feet: [-20, 20] };

// To add a pose: copy one block, give it a new id, then change the angles.
// The angle rules are explained at the top of src/lib/figure.ts.
export const POSES: Pose[] = [
  {
    id: 'easy-stand',
    name: 'Easy stand',
    group: 'Solo',
    poseTip: L('Weight on one leg, chin slightly down', 'Bigat sa isang paa, chin medyo pababa'),
    photoTip: L('Hold the phone at chest height', 'Hawakan ang phone sa may dibdib'),
    figures: [{ lean: -2, armL: { a: [-14, -4] }, armR: { a: [16, 4] }, legL: { a: [-3, 0] }, legR: { a: [12, 5] } }],
  },
  {
    id: 'hand-on-hip',
    name: 'Hand on hip',
    group: 'Solo',
    poseTip: L('Push your elbow out, relax your shoulders', 'Ilabas ang siko, relax ang balikat'),
    photoTip: L('Crouch a little for longer legs', 'Yumuko nang konti para humaba ang legs'),
    figures: [{ lean: -3, armL: { a: [-12, -6] }, armR: { a: [46, -62], s: [1, 0.9] }, legL: { a: [-2, 0] }, legR: { a: [16, 6] } }],
  },
  {
    id: 'hands-in-pockets',
    name: 'Hands in pockets',
    group: 'Solo',
    poseTip: L('Leave your thumbs out, look past the camera', 'Ilabas ang thumbs, tingin lampas sa camera'),
    photoTip: L('Leave some space above the head', 'Mag-iwan ng space sa taas ng ulo'),
    figures: [{ armL: { a: [-30, 26] }, armR: { a: [30, -26] }, legL: { a: [-9, -4] }, legR: { a: [9, 4] } }],
  },
  {
    id: 'arms-crossed',
    name: 'Arms crossed',
    group: 'Solo',
    poseTip: L('Keep your arms loose, stand tall', 'Relax lang ang arms, tayo nang diretso'),
    photoTip: L('Keep the phone straight, not tilted', 'Diretso ang phone, huwag nakatagilid'),
    figures: [{ armL: { a: [-12, 104], s: [0.9, 1.05], layer: 'front' }, armR: { a: [12, -104], s: [0.9, 1.05], layer: 'front' }, legL: { a: [-8, -3] }, legR: { a: [8, 3] } }],
  },
  {
    id: 'crossed-ankles',
    name: 'Wall lean',
    group: 'Solo',
    poseTip: L('Lean on a wall and cross one ankle', 'Sandal sa pader, i-cross ang isang paa'),
    photoTip: L('Stand at an angle to the wall', 'Pumwesto nang pa-side sa pader'),
    figures: [{ lean: 9, armL: { a: [-10, 6] }, armR: { a: [30, -30] }, legL: { a: [-10, -8] }, legR: { a: [-14, -30], layer: 'front' }, feet: [-35, -40] }],
  },
  {
    id: 'hand-in-hair',
    name: 'Hand in hair',
    group: 'Solo',
    poseTip: L('Touch your hair lightly, look to the side', 'Hawakan nang konti ang hair, tingin sa gilid'),
    photoTip: L('Take a few shots as they move', 'Kumuha ng ilang shots habang gumagalaw'),
    figures: [{ lean: -4, headShift: 2, armL: { a: [-12, -2] }, armR: { a: [128, 236], s: [1, 0.95] }, legL: { a: [-2, 0] }, legR: { a: [14, 4] } }],
  },
  {
    id: 'open-arms',
    name: 'Open arms',
    group: 'Solo',
    poseTip: L('Stretch your arms wide and look up a little', 'Ibuka ang arms, tingin nang konti pataas'),
    photoTip: L('Step back so the view fits too', 'Umatras para kita rin ang view'),
    figures: [{ armL: { a: [-112, -124] }, armR: { a: [112, 124] }, legL: { a: [-10, -4] }, legR: { a: [10, 4] } }],
  },
  {
    id: 'walk-forward',
    name: 'Walk to camera',
    group: 'Walking',
    poseTip: L('Take slow, small steps and look ahead', 'Mabagal at maliit na hakbang, tingin sa harap'),
    photoTip: L('Take many shots, one per step', 'Maraming shots, isa bawat hakbang'),
    figures: [{ armL: { a: [-18, 14], s: [1, 0.8] }, armR: { a: [16, 8] }, legL: { a: [-3, 2] }, legR: { a: [7, 2], s: [0.95, 0.72] }, feet: [-15, 15] }],
  },
  {
    id: 'side-walk',
    name: 'Side walk',
    group: 'Walking',
    poseTip: L('Take a long step and swing your arms', 'Mahabang hakbang, i-swing ang arms'),
    photoTip: L('Leave empty space in front of them', 'Mag-iwan ng space sa harap nila'),
    figures: [{ lean: 3, turn: 0.35, armL: { a: [32, 52], layer: 'back' }, armR: { a: [-30, -8], layer: 'front' }, legL: { a: [-20, -40], layer: 'back' }, legR: { a: [26, 12] }, feet: [55, 90] }],
  },
  {
    id: 'chair-sit',
    name: 'Chair sit',
    group: 'Sitting',
    poseTip: L('Sit near the edge with a straight back', 'Upo sa may dulo, diretso ang likod'),
    photoTip: L('Lower the phone to their chest height', 'Ibaba ang phone sa level ng dibdib nila'),
    figures: [{ armL: { a: [-20, 8] }, armR: { a: [20, -8] }, legL: { a: [-34, -2], s: [0.6, 1], layer: 'front' }, legR: { a: [34, 2], s: [0.6, 1], layer: 'front' }, feet: [-15, 15] }],
  },
  {
    id: 'crossed-legs',
    name: 'Crossed legs',
    group: 'Sitting',
    poseTip: L('Cross one leg over, hands on your knee', 'I-cross ang legs, kamay sa tuhod'),
    photoTip: L('Take it slightly from the side', 'Kunan nang medyo pa-side'),
    figures: [{ lean: -3, armL: { a: [-16, 26] }, armR: { a: [18, -34], layer: 'front' }, legL: { a: [12, 2], s: [0.55, 1] }, legR: { a: [-38, -30], s: [0.75, 0.85], layer: 'front' }, feet: [10, -50] }],
  },
  {
    id: 'floor-sit',
    name: 'Floor sit',
    group: 'Sitting',
    poseTip: L('Pull your knees up and hug them loosely', 'Itaas ang tuhod at yakapin nang relaxed'),
    photoTip: L('Sit or kneel so you are level with them', 'Umupo o lumuhod para ka-level mo sila'),
    figures: [{ lean: -6, turn: 0.4, armL: { a: [48, 72], layer: 'back' }, armR: { a: [44, 78], layer: 'front' }, legL: { a: [118, 18], layer: 'back' }, legR: { a: [132, 24] }, feet: [85, 85] }],
  },
  {
    id: 'mirror-full',
    name: 'Mirror stand',
    group: 'Mirror',
    poseTip: L('Look at the phone screen, not the mirror', 'Tingin sa screen ng phone, hindi sa salamin'),
    photoTip: L('Clean the mirror and the lens first', 'Punasan muna ang salamin at lens'),
    figures: [{ lean: -2, armL: { a: [-28, 26] }, armR: { a: [30, 204], s: [0.9, 1], layer: 'front' }, legL: { a: [-3, 0] }, legR: { a: [15, 6] }, phone: 'R' }],
  },
  {
    id: 'mirror-crouch',
    name: 'Mirror crouch',
    group: 'Mirror',
    poseTip: L('Rest one arm on your knee', 'Ipatong ang isang braso sa tuhod'),
    photoTip: L('Tilt the phone down a little', 'Itagilid nang konti pababa ang phone'),
    figures: [{ lean: 3, armL: { a: [-30, -10] }, armR: { a: [30, 204], s: [0.9, 1], layer: 'front' }, legL: { a: [-62, 0], s: [0.8, 0.85], layer: 'front' }, legR: { a: [50, 8], s: [0.65, 0.95], layer: 'front' }, feet: [-20, 20], phone: 'R' }],
  },
  {
    id: 'duo-side-by-side',
    name: 'Side by side',
    group: 'Duo',
    poseTip: L('Stand close and lean your heads in', 'Magdikit kayo at ilapit ang ulo'),
    photoTip: L('Keep both faces away from the edges', 'Huwag masyado sa gilid ang mga mukha'),
    figures: [
      { x: -23, lean: 2, armL: { a: [-34, 34] }, armR: { a: [26, 10], layer: 'back' }, legL: { a: [-9, -3] }, legR: { a: [2, 0] } },
      { x: 23, lean: -2, armL: { a: [-26, -10], layer: 'back' }, armR: { a: [34, -34] }, legL: { a: [-2, 0] }, legR: { a: [9, 3] } },
    ],
  },
  {
    id: 'duo-back-to-back',
    name: 'Back to back',
    group: 'Duo',
    poseTip: L('Lean on each other, cross your arms', 'Sandal sa isa’t isa, cross arms'),
    photoTip: L('Step back so both people fit', 'Umatras para kasya kayong dalawa'),
    figures: [
      { x: -15, lean: 1, turn: 0.5, armL: { a: [-14, -92], s: [0.9, 0.55], layer: 'back' }, armR: { a: [-16, -100], s: [0.9, 0.6], layer: 'front' }, legL: { a: [-16, -8] }, legR: { a: [-4, -2] }, feet: [-80, -80] },
      { x: 15, lean: -1, turn: 0.5, armL: { a: [16, 100], s: [0.9, 0.6], layer: 'front' }, armR: { a: [14, 92], s: [0.9, 0.55], layer: 'back' }, legL: { a: [4, 2] }, legR: { a: [16, 8] }, feet: [80, 80] },
    ],
  },
  {
    id: 'duo-hand-in-hand',
    name: 'Hand in hand',
    group: 'Duo',
    poseTip: L('Walk slowly and look at each other', 'Lakad nang mabagal, tingin sa isa’t isa'),
    photoTip: L('Walk backwards with them, carefully', 'Umatras kasabay nila, ingat lang'),
    figures: [
      { x: -38, armL: { a: [-16, 6] }, armR: { a: [24, 14] }, legL: { a: [-5, 0] }, legR: { a: [6, 2], s: [0.95, 0.75] }, feet: [-15, 15] },
      { x: 38, armL: { a: [-24, -14] }, armR: { a: [16, -6] }, legL: { a: [-6, -2], s: [0.95, 0.75] }, legR: { a: [5, 0] }, feet: [-15, 15] },
    ],
  },
  {
    id: 'jump',
    name: 'Jump',
    group: 'Solo',
    poseTip: L('Bend your knees, then jump on three', 'Yuko muna, tapos talon sa tatlo'),
    photoTip: L('Turn on Burst and hold the phone low', 'I-on ang Burst, hawakan nang mababa ang phone'),
    figures: [
      { ...jump, lift: 16 },
    ],
  },
  {
    id: 'look-away',
    name: 'Look away',
    group: 'Solo',
    poseTip: L('Hands behind your back, look at the view', 'Kamay sa likod, tingin sa view'),
    photoTip: L('Stand to one side, not in front', 'Pumwesto sa gilid, hindi sa harap'),
    figures: [
      { turn: 0.6, lean: 2, headShift: 3, armL: { a: [-14, 34], layer: 'back' }, armR: { a: [-16, -30], layer: 'front' }, legL: { a: [-5, -8] }, legR: { a: [6, 0] }, feet: [60, 70] },
    ],
  },
  {
    id: 'step-sit',
    name: 'Stairs sit',
    group: 'Sitting',
    poseTip: L('One leg up, one leg down, lean forward', 'Isang paa pataas, isa pababa, lean forward'),
    photoTip: L('Stand a few steps lower than them', 'Pumwesto nang mas mababang baitang'),
    figures: [
      { lean: 5, armL: { a: [-24, 34], layer: 'front' }, armR: { a: [30, -24], layer: 'front' }, legL: { a: [-38, -4], s: [0.6, 0.8], layer: 'front' }, legR: { a: [36, 10], s: [0.7, 1.1], layer: 'front' }, feet: [-15, 25] },
    ],
  },
  {
    id: 'barkada-3-line',
    name: 'Trio',
    group: 'Barkada',
    poseTip: L('Stand close, middle person half a step ahead', 'Magdikit kayo, konting abante ang nasa gitna'),
    photoTip: L('Keep everyone in the middle of the photo', 'Nasa gitna dapat ng photo ang lahat'),
    figures: [
      { ...stand, x: -40, lean: 3, armL: { a: [-34, 34] }, armR: { a: [20, 10] }, scale: 0.97, lift: 5 },
      { ...stand, x: 40, lean: -3, armL: { a: [-20, -10] }, armR: { a: [34, -34] }, scale: 0.97, lift: 5 },
      { ...stand, x: 0, armL: { a: [-30, 26] }, armR: { a: [30, -26] } },
    ],
  },
  {
    id: 'barkada-3-triangle',
    name: 'Triangle',
    group: 'Barkada',
    poseTip: L('One person low in front, two behind', 'Isa sa harap na nakababa, dalawa sa likod'),
    photoTip: L('Hold the phone at waist height', 'Hawakan ang phone sa level ng bewang'),
    figures: [
      { ...stand, x: -26, scale: 0.95, lift: 12 },
      { ...stand, x: 26, scale: 0.95, lift: 12 },
      { ...crouch, x: 0 },
    ],
  },
  {
    id: 'barkada-4-jump',
    name: 'Group jump',
    group: 'Barkada',
    poseTip: L('Jump on three, knees bent, arms up', 'Talon sa tatlo, yuko tuhod, taas kamay'),
    photoTip: L('Turn on Burst and go low', 'I-on ang Burst at bumaba nang konti'),
    figures: [
      { ...jump, x: -78, lift: 14 },
      { ...jump, x: -26, lift: 24 },
      { ...jump, x: 26, lift: 18 },
      { ...jump, x: 78, lift: 12 },
    ],
  },
  {
    id: 'barkada-4-walk',
    name: 'Group walk',
    group: 'Barkada',
    poseTip: L('Walk in one line, laugh, do not rush', 'Lakad sa isang linya, tawa lang, huwag magmadali'),
    photoTip: L('Turn on Burst as they walk to you', 'I-on ang Burst habang palapit sila'),
    figures: [
      { ...stand, x: -69, armR: { a: [18, 10] }, legR: { a: [7, 2], s: [0.95, 0.75] } },
      { ...stand, x: -23, armL: { a: [-18, -8] }, legL: { a: [-6, -2], s: [0.95, 0.75] } },
      { ...stand, x: 23, armR: { a: [18, 8] }, legR: { a: [7, 2], s: [0.95, 0.75] } },
      { ...stand, x: 69, armL: { a: [-18, -10] }, legL: { a: [-6, -2], s: [0.95, 0.75] } },
    ],
  },
  {
    id: 'barkada-5-rows',
    name: 'Two rows',
    group: 'Barkada',
    poseTip: L('Three stand behind, two crouch in front', 'Tatlo nakatayo sa likod, dalawa naka-squat sa harap'),
    photoTip: L('Check that no face is covered', 'I-check na walang natatakpang mukha'),
    figures: [
      { ...stand, x: -44, scale: 0.94, lift: 14 },
      { ...stand, x: 0, scale: 0.94, lift: 14 },
      { ...stand, x: 44, scale: 0.94, lift: 14 },
      { ...crouch, x: -27 },
      { ...crouch, x: 27 },
    ],
  },
  {
    id: 'barkada-6-rows',
    name: 'Big barkada',
    group: 'Barkada',
    poseTip: L('Tall friends behind, front row sits close', 'Matatangkad sa likod, dikit ang nasa harap'),
    photoTip: L('Step back and use the timer to join in', 'Umatras at gamitin ang timer para kasama ka'),
    figures: [
      { ...cheer, x: -48, scale: 0.92, lift: 16 },
      { ...stand, x: 0, scale: 0.94, lift: 16 },
      { ...cheer, x: 48, scale: 0.92, lift: 16 },
      { ...floorFront, x: -62 },
      { ...floorFront, x: 0 },
      { ...floorFront, x: 62 },
    ],
  },
  {
    id: 'chin-touch',
    name: 'Hand on chin',
    group: 'Solo',
    poseTip: L('Touch your chin lightly, do not press', 'Hawakan nang magaan ang baba, huwag idiin'),
    photoTip: L('Come closer, from the waist up', 'Lumapit, mula bewang pataas'),
    figures: [{ lean: -2, armL: { a: [-8, 74], s: [0.95, 0.9], layer: 'front' }, armR: { a: [12, -145], s: [0.6, 1.05], layer: 'front' }, legL: { a: [-4, 0] }, legR: { a: [12, 4] } }],
  },
  {
    id: 'peace-sign',
    name: 'Peace sign',
    group: 'Solo',
    poseTip: L('Keep the peace sign beside your cheek', 'Peace sign sa tabi ng pisngi'),
    photoTip: L('Focus on the eyes', 'I-focus sa mata'),
    figures: [{ lean: 3, headShift: 2, armL: { a: [-16, -4] }, armR: { a: [38, 186], s: [0.5, 1], layer: 'front' }, legL: { a: [-10, -4] }, legR: { a: [3, 0] } }],
  },
  {
    id: 'big-heart',
    name: 'Big heart',
    group: 'Solo',
    poseTip: L('Arms up, touch your fingers above your head', 'Taas ang kamay, pagdikitin sa taas ng ulo'),
    photoTip: L('Leave space above the hands', 'Mag-iwan ng space sa taas ng kamay'),
    figures: [{ armL: { a: [-160, 133], s: [1.05, 1.15] }, armR: { a: [160, -133], s: [1.05, 1.15] }, legL: { a: [-6, -2] }, legR: { a: [6, 2] } }],
  },
  {
    id: 'hand-up',
    name: 'Hand up high',
    group: 'Solo',
    poseTip: L('Reach up and smile big', 'Itaas ang kamay at ngumiti nang malaki'),
    photoTip: L('Turn on Burst if you are throwing a cap', 'I-on ang Burst kung maghahagis ng cap'),
    figures: [{ lean: -2, armL: { a: [-46, 62], s: [1, 0.9] }, armR: { a: [152, 170] }, legL: { a: [-3, 0] }, legR: { a: [14, 6] } }],
  },
  {
    id: 'leg-pop',
    name: 'Leg pop',
    group: 'Solo',
    poseTip: L('Bend one knee behind you, keep your balance', 'I-bend ang isang tuhod sa likod, balanse lang'),
    photoTip: L('Take it from the side', 'Kunan mula sa gilid'),
    figures: [{ turn: 0.6, lean: -3, armL: { a: [-34, -48], layer: 'back' }, armR: { a: [30, 52], layer: 'front' }, legL: { a: [-2, 0] }, legR: { a: [12, 98], layer: 'back' }, feet: [-60, 150] }],
  },
  {
    id: 'coffee-sit',
    name: 'Coffee sit',
    group: 'Sitting',
    poseTip: L('Hold the cup near your face, look outside', 'Hawakan ang cup malapit sa mukha, tingin sa labas'),
    photoTip: L('Let the window light their face', 'Ilaw ng bintana ang tumama sa mukha'),
    figures: [{ lean: -3, armL: { a: [-14, 66], s: [0.95, 0.9], layer: 'front' }, armR: { a: [22, -158], s: [0.5, 1], layer: 'front' }, legL: { a: [12, 2], s: [0.55, 1] }, legR: { a: [-38, -30], s: [0.75, 0.85], layer: 'front' }, feet: [10, -50] }],
  },
  {
    id: 'beach-lounge',
    name: 'Beach lounge',
    group: 'Sitting',
    poseTip: L('Lean back on one hand, bend one knee', 'Sandal sa isang kamay, i-bend ang isang tuhod'),
    photoTip: L('Get low so the sea is behind them', 'Bumaba para dagat ang nasa likod nila'),
    figures: [{ lean: 32, turn: 0.6, armL: { a: [-34, -62], layer: 'front' }, armR: { a: [22, 8], s: [0.85, 0.85], layer: 'back' }, legL: { a: [-88, -84] }, legR: { a: [-126, -34], layer: 'front' }, feet: [-120, -80] }],
  },
  {
    id: 'duo-heart',
    name: 'Duo heart',
    group: 'Duo',
    poseTip: L('Raise your inside arms and make one heart', 'Itaas ang kamay sa gitna at gumawa ng heart'),
    photoTip: L('Leave space above the hands', 'Mag-iwan ng space sa taas ng kamay'),
    figures: [
      { x: -44, armL: { a: [-40, 48] }, armR: { a: [168, 122], s: [1.1, 1] }, legL: { a: [-7, -2] }, legR: { a: [5, 1] } },
      { x: 44, armL: { a: [-168, -122], s: [1.1, 1] }, armR: { a: [40, -48] }, legL: { a: [-5, -1] }, legR: { a: [7, 2] } },
    ],
  },
  {
    id: 'duo-shoulder',
    name: 'Head on shoulder',
    group: 'Duo',
    poseTip: L('One leans in, the other stands straight', 'Isa ang sasandal, diretso lang ang isa'),
    photoTip: L('Also try this one from behind', 'Subukan din ito mula sa likod'),
    figures: [
      { x: 18, scale: 1.05, armL: { a: [-20, -8], layer: 'back' }, armR: { a: [14, 4] }, legL: { a: [-3, 0] }, legR: { a: [8, 3] } },
      { x: -20, lean: 6, headShift: 5, scale: 0.94, armL: { a: [-14, 4] }, armR: { a: [18, 60], s: [1, 0.8], layer: 'front' }, legL: { a: [-7, -3] }, legR: { a: [2, 0] } },
    ],
  },
  {
    id: 'duo-sit',
    name: 'Sit together',
    group: 'Duo',
    poseTip: L('Sit close, knees almost touching', 'Magdikit sa pag-upo, halos magdikit ang tuhod'),
    photoTip: L('Sit down too, so you are level', 'Umupo ka rin para ka-level mo sila'),
    figures: [
      { ...floorFront, x: -33, lean: 4 },
      { ...floorFront, x: 33, lean: -4 },
    ],
  },
  {
    id: 'barkada-5-arms',
    name: 'Arms around',
    group: 'Barkada',
    poseTip: L('Arms on each other’s shoulders, stand close', 'Akbay sa isa’t isa, magdikit kayo'),
    photoTip: L('Hold the phone flat so no one looks stretched', 'Diretso ang phone para walang mukhang nabanat'),
    figures: [-76, -38, 0, 38, 76].map((x, i) => ({
      ...stand,
      x,
      scale: i % 2 ? 1 : 0.95,
      armL: i === 0 ? { a: [-36, 38] as [number, number] } : { a: [-84, -96] as [number, number], s: [0.75, 0.6] as [number, number], layer: 'back' as const },
      armR: i === 4 ? { a: [36, -38] as [number, number] } : { a: [84, 96] as [number, number], s: [0.75, 0.6] as [number, number], layer: 'back' as const },
    })),
  },
  {
    id: 'barkada-7-class',
    name: 'Class photo',
    group: 'Barkada',
    poseTip: L('Four stand behind, three sit in front', 'Apat nakatayo sa likod, tatlo nakaupo sa harap'),
    photoTip: L('Take three photos, someone always blinks', 'Kumuha ng tatlo, laging may pumipikit'),
    figures: [
      ...[-66, -22, 22, 66].map((x) => ({ ...stand, x, scale: 0.92, lift: 16 })),
      ...[-56, 0, 56].map((x) => ({ ...floorFront, x })),
    ],
  },
];

/** The same pose for everyone, changing every Monday. */
export function poseOfTheWeek(now: Date): Pose {
  return POSES[weekNumber(now) % POSES.length];
}

export function weekNumber(date: Date): number {
  // Day 0 was a Thursday, so adding 3 makes weeks start on Monday.
  const day = Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000);
  return Math.floor((day + 3) / 7);
}

export const getPose = (id: string) => POSES.find((p) => p.id === id) ?? POSES[0];
