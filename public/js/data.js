/* =========================================================
   Game data: rooms, pantry, toys, furniture, moments, lines
   ========================================================= */

/* The tabby's name. It is always Ash. */
export const CAT_NAME = 'Ash';

export const ROOMS = {
  living: {
    id: 'living',
    name: 'Living room',
    short: 'Living',
    tagline: 'Blue shutters, whitewash and a sea view',
    blurb: 'A blue bench piled with cushions, a potted olive tree, an evil eye on the wall and a window that looks straight out to sea.',
    danai: [
      'I found this flat because of that window. Ash claimed the sill on day one.',
      'The blue bench is technically mine. Ash disagrees, loudly.',
      'I water the olive tree every day and sweep the terracotta tiles twice. Ash leaves paw prints on purpose.',
    ],
  },
  kitchen: {
    id: 'kitchen',
    name: 'Kitchen',
    short: 'Kitchen',
    tagline: 'Blue tiles, lemons and dinner opinions',
    blurb: 'A blue-and-white tiled kitchen with lemons on the counter, basil on the windowsill, two bowls on their mat and a tabby who is definitely not hungry.',
    danai: [
      'The vet says fresh water every day. Ash says the bowl is a personal insult.',
      'I cook for one human and one very picky tabby. Guess who gets the better meals.',
      'Shh. I hid the treats in the orange jar. Actually, I hid them in the cupboard.',
    ],
  },
  bedroom: {
    id: 'bedroom',
    name: 'Bedroom',
    short: 'Bedroom',
    tagline: 'A blue-and-white bed, a warm lamp, big naps',
    blurb: 'A whitewashed bed with an Aegean-blue headboard, an evil eye above it, a little reading chair and hand-drawn pictures of a certain tabby on the wall.',
    danai: [
      'I drew those pictures on the wall myself. Ash pretends not to be flattered.',
      'I made the bed this morning. It has already been re-made by a cat.',
      'A warm lamp, a bedtime story and a purring cat. That is the whole evening plan.',
    ],
  },
  bathroom: {
    id: 'bathroom',
    name: 'Bathroom',
    short: 'Bath',
    tagline: 'Blue tiles, bubbles and one soggy, offended tabby',
    blurb: 'An Aegean-tiled bathroom with a marble washstand, a brass tap, hamam towels on the rail and a wicker basket of freshly aired linen. Washing Ash here keeps his coat snowy and his dignity only slightly hurt.',
    danai: [
      'Washing Ash takes two towels, warm water and a great deal of negotiation.',
      'I scrub these tiles every week. They are blue so the sea salt does not show.',
      'He sulks for ten minutes after a bath, then falls asleep in the warm towel. Every single time.',
    ],
  },
};

export const ROOM_ORDER = ['living', 'kitchen', 'bedroom', 'bathroom'];

/* ---------- Needs ---------- */

export const NEEDS = [
  { key: 'hunger', label: 'Hunger', icon: 'bowl', room: 'kitchen', low: 'Hungry', empty: 'Bowl is empty' },
  { key: 'water', label: 'Water', icon: 'drop', room: 'kitchen', low: 'Thirsty', empty: 'Needs a drink' },
  { key: 'joy', label: 'Play & joy', icon: 'feather', room: 'living', low: 'Bored', empty: 'Needs playtime' },
  { key: 'energy', label: 'Energy', icon: 'moon', room: 'bedroom', low: 'Sleepy', empty: 'Ready for a nap' },
  { key: 'coat', label: 'Coat', icon: 'brush', room: 'bedroom', low: 'A bit scruffy', empty: 'Needs a brush' },
  { key: 'clean', label: 'Cleanliness', icon: 'drop', room: 'bathroom', low: 'A bit dusty', empty: 'Needs a wash' },
  { key: 'litter', label: 'Litter tray', icon: 'sponge', room: 'bathroom', low: 'Getting smelly', empty: 'Needs scooping' },
];

/* ---------- Food ---------- */

export const FOODS = [
  { id: 'kibble', name: 'Everyday kibble', price: 0, hunger: 26, water: 0, joy: 2, note: 'Crunchy, dependable, cat-approved.', tone: 'food', effect: ['+26 hunger'] },
  { id: 'salmon', name: 'Salmon pâté', price: 34, hunger: 38, water: 0, joy: 6, note: 'Soft, rich and gone in about four seconds.', tone: 'food', effect: ['+38 hunger', '+6 joy'] },
  { id: 'broth', name: 'Chicken broth', price: 52, hunger: 32, water: 14, joy: 5, note: 'Warm, slurpable and sneaks in a little water.', tone: 'food', effect: ['+32 hunger', '+14 water'] },
  { id: 'tuna', name: 'Tuna flakes', price: 70, hunger: 46, water: 2, joy: 9, note: 'The sound of the tin opening is a household event.', tone: 'food', effect: ['+46 hunger', '+9 joy'] },
  { id: 'medley', name: 'Garden medley', price: 92, hunger: 50, water: 6, joy: 11, note: 'A colourful bowl with cat-safe greens and a little gravy.', tone: 'food', effect: ['+50 hunger', '+11 joy'] },
  { id: 'roast', name: 'Sunday roast bowl', price: 130, hunger: 62, water: 4, joy: 17, note: 'A tiny roast dinner for a very good cat. Reserved for best days.', tone: 'food', effect: ['+62 hunger', '+17 joy'] },
];

/* ---------- Toys ---------- */

export const TOYS = [
  { id: 'feather', name: 'Feather wand', price: 0, joyMul: 1, coinBonus: 0, note: 'A fluttering cork-feather wand. Classic for a reason.', tone: 'toy', effect: ['Starting toy'] },
  { id: 'paper', name: 'Crinkly paper ball', price: 22, joyMul: 1.12, coinBonus: 0, note: 'Costs almost nothing. Somehow better than the expensive things.', tone: 'toy', effect: ['+12% play joy'] },
  { id: 'mouse', name: 'Catnip mouse', price: 46, joyMul: 1.26, coinBonus: 1, note: 'Squishy, jingly and suspiciously good-smelling.', tone: 'toy', effect: ['+26% play joy', '+1 coin per round'] },
  { id: 'laser', name: 'Pocket laser dot', price: 68, joyMul: 1.42, coinBonus: 1, note: 'A tiny red dot with a big personality. Always end on a catch.', tone: 'toy', effect: ['+42% play joy', '+1 coin per round'] },
  { id: 'banana', name: 'Catnip banana', price: 92, joyMul: 1.56, coinBonus: 2, note: 'A yellow crescent of chaos. Kick, bite, repeat.', tone: 'toy', effect: ['+56% play joy', '+2 coins per round'] },
  { id: 'puzzle', name: 'Treat puzzle box', price: 118, joyMul: 1.72, coinBonus: 2, note: 'Paws and brains required. The cat has both, when it suits.', tone: 'toy', effect: ['+72% play joy', '+2 coins per round'] },
  { id: 'bubbles', name: 'Bubble blower', price: 140, joyMul: 1.9, coinBonus: 3, note: 'Floating, wobbly, poppable. Ash goes wild for them.', tone: 'toy', effect: ['+90% play joy', '+3 coins per round'] },
];

/* ---------- Furniture ---------- */

export const FURNITURE = [
  {
    id: 'perch', name: 'Window perch', price: 42, room: 'living', tone: 'furniture',
    note: 'A padded little balcony on the sill. The best seat for judging the street.',
    effect: ['Needs drift 8% slower'], fx: { slowDecay: 0.08 },
  },
  {
    id: 'cat-tree', name: 'Climbing cat tree', price: 62, room: 'living', tone: 'furniture',
    note: 'Three platforms, a cozy cubby and one dangling pom-pom of destiny.',
    effect: ['+15% joy from play'], fx: { playBonus: 0.15 },
  },
  {
    id: 'vinyl', name: 'Retro record player', price: 70, room: 'living', tone: 'furniture',
    note: 'Danai plays soft records while tidying. The whole flat exhales.',
    effect: ['Needs drift 10% slower'], fx: { slowDecay: 0.10 },
  },
  {
    id: 'fiddle', name: 'Fiddle-leaf fig', price: 48, room: 'living', tone: 'furniture',
    note: 'A big leafy roommate. Danai checked: it is cat-safe, and also very photogenic.',
    effect: ['Photos earn +2 coins'], fx: { photoBonus: 2 },
  },
  {
    id: 'kitty-plush', name: 'Evil-eye charm basket', price: 40, room: 'living', tone: 'furniture',
    note: 'A woven basket of blue mati charms and little bells to keep the evil eye away from Ash.',
    effect: ['Needs drift 6% slower'], fx: { slowDecay: 0.06 },
  },
  {
    id: 'treat-jar', name: 'Fish biscuit treat jar', price: 38, room: 'kitchen', tone: 'furniture',
    note: 'Little fish-shaped biscuits in a glass jar. The rustle is unmistakable.',
    effect: ['Treats give +8 joy'], fx: { treatBonus: 8 },
  },
  {
    id: 'fountain', name: 'Bubbling water fountain', price: 56, room: 'kitchen', tone: 'furniture',
    note: 'Running water is irresistible. The cat drinks more and Danai worries less.',
    effect: ['Water refills +30% hydration'], fx: { waterBonus: 0.30 },
  },
  {
    id: 'feeder', name: 'Little auto-feeder', price: 74, room: 'kitchen', tone: 'furniture',
    note: 'A gentle top-up between meals. A crunchy snack falls at breakfast and dinner.',
    effect: ['+10% from meals', 'Hunger drifts 5% slower'], fx: { feedBonus: 0.10, slowDecay: 0.05 },
  },
  {
    id: 'herbs', name: 'Windowsill herb pots', price: 46, room: 'kitchen', tone: 'furniture',
    note: 'Basil, mint and a pot of cat grass. Fresh garnish, happy cat.',
    effect: ['Every meal earns +1 coin'], fx: { mealCoins: 1 },
  },
  {
    id: 'moon-lamp', name: 'Crescent night light', price: 36, room: 'bedroom', tone: 'furniture',
    note: 'A warm little moon beside the bed. Naps feel deeper and sweeter.',
    effect: ['Naps restore +15% energy'], fx: { napBonus: 0.15 },
  },
  {
    id: 'fairy', name: 'Fairy light garland', price: 44, room: 'bedroom', tone: 'furniture',
    note: 'A loop of warm bulbs above the bed. Instant soft-evening mood.',
    effect: ['Needs drift 8% slower'], fx: { slowDecay: 0.08 },
  },
  {
    id: 'cloud-bed', name: 'Blue-and-white cloud daybed', price: 64, room: 'bedroom', tone: 'furniture',
    note: 'A plump blue-and-white striped daybed with a white bolster and a dangling evil eye. Naps happen up here now.',
    effect: ['Naps restore +35% energy', 'Needs drift 5% slower'], fx: { napBonus: 0.35, slowDecay: 0.05 },
  },
  {
    id: 'nook', name: 'Reading nook chair', price: 68, room: 'bedroom', tone: 'furniture',
    note: 'Danai reads here; the cat supervises. Bond and playtime both feel richer.',
    effect: ['+10% bond from care', '+10% joy from play'], fx: { xpBonus: 0.10, playBonus: 0.10 },
  },
  {
    id: 'bath-sponge', name: 'Sea sponge basket', price: 36, room: 'bathroom', tone: 'furniture',
    note: 'Soft natural sponges from the harbour market. Somehow Ash minds bath time a lot less with these.',
    effect: ['Washing gives +8 joy'], fx: { washJoy: 8 },
  },
  {
    id: 'hamam-towels', name: 'Hamam towel ladder', price: 42, room: 'bathroom', tone: 'furniture',
    note: 'Striped pestemal towels airing on a little ladder. Warm, fluffy and very Greek.',
    effect: ['Washing gives +8 joy', 'Needs drift 5% slower'], fx: { washJoy: 8, slowDecay: 0.05 },
  },
  {
    id: 'bath-shelf', name: 'Olive-oil apothecary shelf', price: 50, room: 'bathroom', tone: 'furniture',
    note: 'Blue glass bottles of olive-oil soap and rosewater on a driftwood shelf. Bath time earns extra coins.',
    effect: ['Washing earns +3 coins'], fx: { washCoins: 3 },
  },
  {
    id: 'wear-bandana', name: 'Aegean bandana', price: 22, tone: 'wear', catWear: true,
    note: 'A little blue sailor bandana for Ash, tied at the back of his neck. One click and he is dressed.',
    effect: ['Dress-up outfit', 'Wear it from the wardrobe'],
  },
  {
    id: 'wear-bowtie', name: 'Brass bow tie', price: 26, tone: 'wear', catWear: true,
    note: 'A smart golden bow tie on a blue collar. For cats who take dinner very seriously.',
    effect: ['Dress-up outfit', 'Wear it from the wardrobe'],
  },
  {
    id: 'wear-flower', name: 'Bougainvillea collar', price: 34, tone: 'wear', catWear: true,
    note: 'A collar threaded with bright bougainvillea blossoms, straight off the courtyard wall.',
    effect: ['Dress-up outfit', 'Wear it from the wardrobe'],
  },
  {
    id: 'wear-sailor', name: 'Sailor cap', price: 38, tone: 'wear', catWear: true,
    note: 'A jaunty white sailor cap with a blue brim. Ash will pretend he does not like it.',
    effect: ['Dress-up outfit', 'Wear it from the wardrobe'],
  },
  {
    id: 'wear-sweater', name: 'Knitted jumper', price: 46, tone: 'wear', catWear: true,
    note: 'A cosy cream-and-terracotta knit that wraps round his middle on breezy evenings.',
    effect: ['Dress-up outfit', 'Wear it from the wardrobe'],
  },
  {
    id: 'wear-party', name: 'Party hat', price: 20, tone: 'wear', catWear: true,
    note: 'A stripy cone hat with a bobble on top. Strictly for birthdays and good catch days.',
    effect: ['Dress-up outfit', 'Wear it from the wardrobe'],
  },
  {
    id: 'wear-bell', name: 'Brass bell collar', price: 16, tone: 'wear', catWear: true,
    note: 'A slim blue collar with a shiny brass bell. You will always hear him coming down the corridor.',
    effect: ['Dress-up outfit', 'Wear it from the wardrobe'],
  },
  {
    id: 'wear-scarf', name: 'Rust-red winter scarf', price: 28, tone: 'wear', catWear: true,
    note: 'A long knitted scarf in terracotta and cream, wound twice round his neck with a tail down his chest.',
    effect: ['Dress-up outfit', 'Wear it from the wardrobe'],
  },
  {
    id: 'wear-glasses', name: 'Round professor glasses', price: 30, tone: 'wear', catWear: true,
    note: 'Tiny brass-rimmed spectacles that make him look like he is about to explain the sea to you.',
    effect: ['Dress-up outfit', 'Wear it from the wardrobe'],
  },
  {
    id: 'wear-crown', name: 'Golden laurel crown', price: 40, tone: 'wear', catWear: true,
    note: 'A little ring of gold leaves for the undisputed ruler of the flat.',
    effect: ['Dress-up outfit', 'Wear it from the wardrobe'],
  },
];

/* ---------- outfits Ash can wear (bought in the market, put on at the wardrobe) ---------- */

export const CAT_WEAR = [
  { id: 'none', name: 'Everyday coat' },
  { id: 'wear-bandana', name: 'Aegean bandana' },
  { id: 'wear-bowtie', name: 'Brass bow tie' },
  { id: 'wear-flower', name: 'Bougainvillea collar' },
  { id: 'wear-sailor', name: 'Sailor cap' },
  { id: 'wear-sweater', name: 'Knitted jumper' },
  { id: 'wear-party', name: 'Party hat' },
  { id: 'wear-bell', name: 'Brass bell collar' },
  { id: 'wear-scarf', name: 'Rust-red winter scarf' },
  { id: 'wear-glasses', name: 'Round professor glasses' },
  { id: 'wear-crown', name: 'Golden laurel crown' },
];

/* ---------- Ash's look (fur, eyes and nose, chosen at Danai's wardrobe) ----------
   `CAT_FUR` holds the full palette for both the 3D cat (scene3d.js) and the SVG cat (art.js)
   so the wardrobe preview, the bubble bath and the room always match. 'cinnamon' is Ash's
   own everyday coat and must stay identical to the original reference look. */
export const CAT_LOOKS = {
  fur: [
    { id: 'cinnamon', name: 'Cinnamon tabby', swatch: '#b87c45', swatch2: '#d9a878' },
    { id: 'honey', name: 'Honey ginger', swatch: '#d6934a', swatch2: '#f0c690' },
    { id: 'charcoal', name: 'Charcoal tabby', swatch: '#605c66', swatch2: '#8d8794' },
    { id: 'seamist', name: 'Sea-mist grey', swatch: '#96a9ab', swatch2: '#cfdedd' },
    { id: 'snow', name: 'Snow lynx', swatch: '#e6e1d6', swatch2: '#f7f4ee' },
    { id: 'midnight', name: 'Midnight tuxedo', swatch: '#33303a', swatch2: '#f6f2ec' },
  ],
  eyes: [
    { id: 'olive', name: 'Olive green', swatch: '#a9b24e' },
    { id: 'amber', name: 'Amber gold', swatch: '#e2a232' },
    { id: 'sea', name: 'Sea blue', swatch: '#5ba8da' },
    { id: 'jade', name: 'Emerald', swatch: '#46a56e' },
    { id: 'copper', name: 'Copper', swatch: '#cf6a2c' },
  ],
  nose: [
    { id: 'terracotta', name: 'Terracotta', swatch: '#c8714e' },
    { id: 'rose', name: 'Rose pink', swatch: '#e08d8f' },
    { id: 'charcoal', name: 'Charcoal', swatch: '#4a4a52' },
  ],
};
export const CAT_DEFAULT_LOOK = { fur: 'cinnamon', eyes: 'olive', nose: 'terracotta' };

export const CAT_FUR = {
  cinnamon: {
    body: '#b87c45', head: '#c58c52', paw: '#94592b', dark: '#45260f', earBack: '#7a4a22', earIn: '#e3a18d', earTuft: '#f0d9bd',
    chest: '#d9a878', muzzle: '#e3bb8e', chin: '#fbf7ef', stripe: '#5d3618', farStripe: '#5c3927', cheekLine: '#45260f',
    eyePatch: '#c99365', whisker: '#fff8ea',
    coat: { base: '#b87c45', flank: 'rgba(190,130,78,.20)', belly: 'rgba(224,172,114,.58)', spine: 'rgba(92,54,26,.42)', tickDark: '58,34,16', tickLight: '238,200,146', stripe: '46,26,12' },
  },
  honey: {
    body: '#d6934a', head: '#e0a258', paw: '#b06e2c', dark: '#6b3a12', earBack: '#a15f26', earIn: '#f0b19b', earTuft: '#f7e2c4',
    chest: '#f0c690', muzzle: '#f2cc9c', chin: '#fdf8ef', stripe: '#8a4a1c', farStripe: '#8a4a1c', cheekLine: '#6b3a12',
    eyePatch: '#e8b070', whisker: '#fffaf0',
    coat: { base: '#d6934a', flank: 'rgba(214,150,82,.22)', belly: 'rgba(244,202,146,.60)', spine: 'rgba(120,66,22,.44)', tickDark: '100,54,16', tickLight: '252,218,160', stripe: '92,48,16' },
  },
  charcoal: {
    body: '#605c66', head: '#6f6a76', paw: '#45414c', dark: '#1f1c24', earBack: '#3c3942', earIn: '#c99aa6', earTuft: '#d9d4de',
    chest: '#8d8794', muzzle: '#a09aa6', chin: '#f4f1ee', stripe: '#2c2932', farStripe: '#2e2b30', cheekLine: '#1f1c24',
    eyePatch: '#7a7482', whisker: '#f5f2f8',
    coat: { base: '#605c66', flank: 'rgba(110,105,118,.22)', belly: 'rgba(150,144,158,.55)', spine: 'rgba(30,28,36,.48)', tickDark: '26,24,32', tickLight: '196,190,204', stripe: '22,20,28' },
  },
  seamist: {
    body: '#96a9ab', head: '#a6b8ba', paw: '#74888b', dark: '#3e4e54', earBack: '#5f7478', earIn: '#d7a8a8', earTuft: '#dbe7e7',
    chest: '#cfdedd', muzzle: '#dbe7e6', chin: '#f8fbfa', stripe: '#55707a', farStripe: '#56727a', cheekLine: '#465a60',
    eyePatch: '#b4c6c6', whisker: '#f7fcfc',
    coat: { base: '#96a9ab', flank: 'rgba(166,186,188,.24)', belly: 'rgba(214,228,228,.58)', spine: 'rgba(58,78,86,.46)', tickDark: '46,62,68', tickLight: '232,242,242', stripe: '42,58,66' },
  },
  snow: {
    body: '#e6e1d6', head: '#efebe2', paw: '#c9c2b5', dark: '#8b857c', earBack: '#b7b0a5', earIn: '#f0b5ad', earTuft: '#ffffff',
    chest: '#f7f4ee', muzzle: '#f7f4ee', chin: '#ffffff', stripe: '#a59e92', farStripe: '#a59e92', cheekLine: '#9a948a',
    eyePatch: '#ece8df', whisker: '#ffffff',
    coat: { base: '#e6e1d6', flank: 'rgba(244,240,232,.26)', belly: 'rgba(255,253,248,.62)', spine: 'rgba(150,143,132,.42)', tickDark: '132,124,112', tickLight: '255,255,250', stripe: '136,128,116' },
  },
  midnight: {
    body: '#33303a', head: '#3c3844', paw: '#26232c', dark: '#141218', earBack: '#2a2730', earIn: '#c59aa6', earTuft: '#b9b4c2',
    chest: '#f6f2ec', muzzle: '#f6f2ec', chin: '#ffffff', stripe: '#1a1720', farStripe: '#1a1720', cheekLine: '#16141a',
    eyePatch: '#4a4654', whisker: '#fbf9ff',
    coat: { base: '#33303a', flank: 'rgba(70,66,80,.24)', belly: 'rgba(96,90,110,.50)', spine: 'rgba(10,8,14,.50)', tickDark: '10,8,14', tickLight: '128,122,142', stripe: '8,6,12' },
  },
};

export const CAT_EYES = {
  olive: { iris: '#a9b24e', sclera: '#cfd08e', glow: '#c8c96a', emissive: 0x3c3d0c },
  amber: { iris: '#e2a232', sclera: '#f0cf8a', glow: '#f0b84a', emissive: 0x4a3208 },
  sea: { iris: '#5ba8da', sclera: '#a9d2ee', glow: '#7cc0ec', emissive: 0x0c3048 },
  jade: { iris: '#46a56e', sclera: '#a6d8b6', glow: '#6ccb92', emissive: 0x0c3a24 },
  copper: { iris: '#cf6a2c', sclera: '#eab183', glow: '#e88a4a', emissive: 0x441c08 },
};

export const CAT_NOSE = {
  terracotta: { hex: '#c8714e', dark: '#a9553a' },
  rose: { hex: '#e08d8f', dark: '#b96a70' },
  charcoal: { hex: '#4a4a52', dark: '#2e2e36' },
};

/* Safe lookup for one group of Ash's look; falls back to the default look for anything unknown. */
export function catLookValue(group, id) {
  const list = CAT_LOOKS[group] || [];
  return (list.find((o) => o.id === id) || list.find((o) => o.id === CAT_DEFAULT_LOOK[group]) || list[0] || { id: '' }).id;
}

/* ---------- Danai's look (chosen on the welcome card or at the bedroom wardrobe) ---------- */

export const DANAI_LOOKS = {
  skin: [
    { id: 'olive', name: 'Warm olive', hex: '#cf9369' },
    { id: 'honey', name: 'Golden honey', hex: '#e4b48c' },
    { id: 'umber', name: 'Deep umber', hex: '#8f5c3c' },
    { id: 'porcelain', name: 'Porcelain', hex: '#f0cdb2' },
  ],
  hairColor: [
    { id: 'espresso', name: 'Espresso', hex: '#2f1d19' },
    { id: 'chestnut', name: 'Chestnut', hex: '#5c3420' },
    { id: 'honey', name: 'Honey brown', hex: '#9c6c3c' },
    { id: 'auburn', name: 'Auburn', hex: '#8a3a22' },
    { id: 'silver', name: 'Sea silver', hex: '#b8b4ac' },
    { id: 'black', name: 'Jet black', hex: '#17151b' },
  ],
  hair: [
    { id: 'bun', name: 'Top bun' },
    { id: 'ponytail', name: 'Ponytail' },
    { id: 'long', name: 'Long & loose' },
    { id: 'bob', name: 'Bob' },
    { id: 'braid', name: 'Side braid' },
    { id: 'pixie', name: 'Short pixie crop' },
  ],
  top: [
    { id: 'aegean', name: 'Aegean blue', hex: '#2f7dbb' },
    { id: 'deep', name: 'Deep sea', hex: '#1c5388' },
    { id: 'olive', name: 'Olive grove', hex: '#6f8a4e' },
    { id: 'terracotta', name: 'Terracotta', hex: '#c8643f' },
    { id: 'bougainvillea', name: 'Bougainvillea', hex: '#c8447a' },
    { id: 'saffron', name: 'Saffron', hex: '#e3a63a' },
    { id: 'linen', name: 'Whitewashed linen', hex: '#efe6d6' },
    { id: 'plum', name: 'Plum wine', hex: '#6a3d6b' },
    { id: 'sage', name: 'Sage green', hex: '#8aa585' },
    { id: 'pink', name: 'Petal pink', hex: '#f58fb4' },
  ],
  bottom: [
    { id: 'cream', name: 'Cream + blue stripe', hex: '#e9e2d3', stripe: '#8fb9d9' },
    { id: 'blue', name: 'Blue + white stripe', hex: '#2f7dbb', stripe: '#f1e9da' },
    { id: 'plum', name: 'Plum + gold stripe', hex: '#5a3a5e', stripe: '#e9c979' },
    { id: 'olive', name: 'Olive + cream stripe', hex: '#6f7a4f', stripe: '#f1e9da' },
    { id: 'terracotta', name: 'Terracotta + cream stripe', hex: '#c8643f', stripe: '#f1e9da' },
    { id: 'charcoal', name: 'Charcoal + brass stripe', hex: '#3d3a44', stripe: '#e9c979' },
  ],
  accessory: [
    { id: 'scarfBlue', name: 'Blue bandana', hex: '#2f7dbb' },
    { id: 'scarfRed', name: 'Red bandana', hex: '#c8443f' },
    { id: 'glasses', name: 'Round brass glasses', hex: '#e0b14a' },
    { id: 'flower', name: 'Bougainvillea flower', hex: '#d2447a' },
    { id: 'headscarf', name: 'Aegean headscarf', hex: '#2f7dbb' },
    { id: 'sunhat', name: 'Straw sun hat', hex: '#e8c47a' },
    { id: 'hoops', name: 'Gold hoop earrings', hex: '#e0b14a' },
    { id: 'none', name: 'No accessory', hex: '#2f7dbb' },
  ],
};

export const DANAI_DEFAULT_LOOK = { skin: 'olive', hair: 'long', hairColor: 'black', top: 'pink', bottom: 'charcoal', accessory: 'hoops' };

export function danaiLookValue(group, id) {
  const list = DANAI_LOOKS[group] || [];
  return list.find((o) => o.id === id) || list[0] || { id, name: '', hex: '#888888' };
}

/* ---------- Music packs for the record player ---------- */

export const MUSIC_PACKS = [
  { id: 'kalami', name: 'Kalamatiano bounce', note: 'A skipping 7/8 island dance tune on plucked strings.', bpm: 152 },
  { id: 'lullaby', name: 'Aegean lullaby', note: 'Slow, warm and sleepy — perfect for a cat on the windowsill.', bpm: 76 },
  { id: 'taverna', name: 'Taverna night', note: 'Bouzouki, a cheerful bounce and a little tambourine.', bpm: 118 },
];

export const ALL_ITEMS = [...FOODS, ...TOYS, ...FURNITURE];
export const ITEM_BY_ID = Object.fromEntries(ALL_ITEMS.map((item) => [item.id, item]));

/* ---------- Daily moments ---------- */

export const QUEST_POOL = [
  { id: 'breakfast', metric: 'feeds', goal: 2, reward: 12, title: 'Breakfast club', desc: 'Serve two meals', icon: 'bowl' },
  { id: 'fresh-pour', metric: 'waters', goal: 2, reward: 10, title: 'Fresh pour', desc: 'Refill the water twice', icon: 'drop' },
  { id: 'play-date', metric: 'catches', goal: 8, reward: 14, title: 'Play date', desc: 'Catch the toy 8 times in feather chase', icon: 'feather' },
  { id: 'snuggle', metric: 'pets', goal: 3, reward: 10, title: 'Snuggle bug', desc: 'Pet or cuddle the cat 3 times', icon: 'heart' },
  { id: 'spa-day', metric: 'brushes', goal: 1, reward: 10, title: 'Spa day', desc: 'Give the coat a good brush', icon: 'brush' },
  { id: 'sweet-tooth', metric: 'treats', goal: 1, reward: 8, title: 'Sweet tooth', desc: 'Hand out a treat', icon: 'sparkle' },
  { id: 'bedtime', metric: 'naps', goal: 1, reward: 12, title: 'Cozy nap', desc: 'Tuck Ash in for a nap', icon: 'moon' },
  { id: 'story-time', metric: 'stories', goal: 1, reward: 10, title: 'Story time', desc: 'Read Ash a bedtime story', icon: 'cloud' },
  { id: 'treat-toss', metric: 'tosses', goal: 2, reward: 10, title: 'Treat toss', desc: 'Toss Ash a treat and watch it land', icon: 'sparkle' },
  { id: 'say-cheese', metric: 'photos', goal: 1, reward: 10, title: 'Say cheese', desc: 'Take a snapshot in the 3D room', icon: 'camera' },
  { id: 'little-treat', metric: 'buys', goal: 1, reward: 10, title: 'A little something', desc: 'Buy anything from the market', icon: 'shop' },
  { id: 'explorer', metric: 'rooms', goal: 4, reward: 8, title: 'Room tour', desc: 'Visit all four rooms today', icon: 'home' },
];

/* ---------- Memories ---------- */

export const MEMORIES = [
  { id: 'first-feed', icon: '🍽️', title: 'First dinner served', desc: 'The food bowl has officially been christened.' },
  { id: 'first-play', icon: '🪶', title: 'First pounce', desc: 'Toy chase in the living room, one very determined tabby.' },
  { id: 'first-photo', icon: '📸', title: 'First snapshot', desc: 'A 3D snapshot saved to the album.' },
  { id: 'bond-3', icon: '💛', title: 'Best buds', desc: 'Reached Bond level 3 with Ash.' },
  { id: 'decor-3', icon: '🛋️', title: 'Nesting', desc: 'Placed three pieces of furniture in the flat.' },
  { id: 'combo-10', icon: '⭐', title: 'Ten-catch streak', desc: 'Caught the toy ten times in a single game.' },
  { id: 'big-spend', icon: '🛍️', title: 'Spoiled rotten', desc: 'Bought a Sunday roast bowl from the market.' },
  { id: 'night-owl', icon: '🌙', title: 'Midnight snack', desc: 'Served a meal after 10pm. We won\'t tell.' },
];

/* ---------- Ash & Danai voice ---------- */

export const LINES = {
  idle: [
    'Mrrp?',
    'Ash surveys the kingdom from the middle of the room.',
    'Tail flick. Slow blink. You are forgiven.',
    'A very small chirp, just for Danai.',
    'Judging the furniture. Approves, mostly.',
  ],
  pet: [
    'Purrrr. Ash leans into your hand.',
    'Slow blink. That is cat for "you may stay".',
    'A rumble like a tiny engine starts up.',
    'Chin up, eyes closed. Perfect spot found under that white chin.',
  ],
  hungry: [
    'Ash is staring at the food bowl. Loudly.',
    'A pointed look toward the kitchen. Dinner is late, apparently.',
  ],
  thirsty: [
    'The water bowl is looking a bit empty. A tiny paw taps it.',
  ],
  bored: [
    'Ash is bored and has started looking at the curtains.',
  ],
  sleepy: [
    'A big yawn. Somebody needs a soft bed and a warm lamp.',
  ],
  scruffy: [
    'A bit of floof is out of place. Brush o\'clock?',
  ],
  full: [
    'Belly full. Ash is now too heavy to move.',
    'One happy lick of the lips. Dinner was a success.',
  ],
  waterFull: [
    'A delicate sip. Fresh water really does taste better.',
  ],
  waterDone: [
    'Water bowl is fresh and full.',
  ],
  treatFull: [
    'Not hungry enough for a treat right now. The look of betrayal is immense.',
  ],
  treat: [
    'Crunch crunch crunch. Best. Day. Ever.',
  ],
  toss: [
    'Tossed, bounced, pounced. Ash has decided this is the greatest game ever invented.',
    'Ash trots after the treat, tail high, and catches it with both paws.',
    'One perfect arc, one very pleased tabby.',
  ],
  tossCatch: [
    'Got it! Ash crunches happily and looks around for another.',
    'Snatched out of the air. Extremely athletic. Slightly show-offy.',
  ],
  storyStart: [
    'Danai opens the storybook and Ash settles in, ears swivelling toward the page.',
    'Once upon a time, a tabby with a white chin ruled a small flat with an iron paw…',
    'Ash listens to the bedtime story with eyes half closed and one paw on Danai\'s slipper.',
  ],
  storyEnd: [
    'The end. Ash is asleep before the bookmark is in. Well — almost.',
    'And they all lived cozily ever after. Especially the cat.',
    'Danai closes the book. Ash pretends to have been awake the whole time.',
  ],
  brush: [
    'Fur flying, purrs rolling. The coat is glossy again.',
  ],
  brushDone: [
    'Already silky smooth. A second brushing would just be showing off.',
  ],
  napStart: [
    'Tucked in. Eyes closing. Purring like a little radiator.',
  ],
  napDone: [
    'A big stretch. Fully recharged and ready to supervise.',
  ],
  napFull: [
    'Not sleepy yet! Energy is still high.',
  ],
  tooSoon: [
    'Still finishing the last bite. Give it a moment.',
  ],
  playTired: [
    'Too sleepy to chase anything right now. A nap first?',
  ],
  photo: [
    'Click! A new favourite snapshot of Ash.',
  ],
  window: [
    'Birds, leaves, a delivery bike. Fascinating television.',
  ],
  danai: {
    living: [
      'Danai: "This was my flat before Ash. Now I just pay the rent."',
      'Danai: "See that window? Best sunbeam in the building, and it belongs to Ash."',
      'Danai: "I think the sofa is 60% cat hair now. I am weirdly proud."',
    ],
    kitchen: [
      'Danai: "Ash has a whole pantry and still acts like dinner is a surprise."',
      'Danai: "Fresh water, little bowls, a clean mat. I read the cat-care books."',
      'Danai: "If you find a treat missing, it was absolutely not me. Probably Ash."',
    ],
    bedroom: [
      'Danai: "I drew those wall pictures myself. Ash inspects them every night."',
      'Danai: "I made the bed. Ash unmade it. We are both happy."',
      'Danai: "Warm lamp, soft blanket, purring cat. My favourite corner."',
    ],
  },
  welcomeBack: [
    'Danai: "You\'re back! Ash has been waiting by the door."',
    'Danai: "Perfect timing. I think somebody is ready for a snack."',
    'Danai: "Welcome home. The flat is much livelier with you here."',
  ],
};

export const TIPS = [
  'Every room has its own jobs: the kitchen feeds, the living room plays, the bedroom rests.',
  'Click Ash to give a fuss, or click Danai for a chat. The room sways a little as you move your pointer.',
  'Finished daily moments can be collected in the care panel for extra treat coins.',
  'Try Treat toss in the living room or kitchen, then click a spot on the floor to throw one.',
  'The bedroom has Bedtime stories: a cozy way to earn joy, bond and a few coins.',
  'The camera button in the corner of the room saves a 3D snapshot to the album.',
  'Furniture is more than pretty: each piece makes caring for Ash a little easier.',
  'Your home saves by itself in this browser, even if you close the tab.',
  'Danai never sits still: she fetches dinner from the counter, fills the blue can at the sink, sweeps by the blue door and stops to pet Ash.',
  'Ash is always Ash — a cinnamon ticked tabby with olive-green eyes and a white chin. No renaming, no fuss.',
];
