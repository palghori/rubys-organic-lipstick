export const BRAND = 'Ruby’s Organic';
export const REGULAR_PRICE = 2500;
export const SALE_RATE = 0.7;

export const fmtINR = (amount) => '₹' + Math.round(amount).toLocaleString('en-IN');

export const SHADES = [
  {
    name: 'Ruby Rite',
    hex: '#b0102a',
    finish: 'satin',
    notes: 'Blue-red pigment · Jojoba',
    prop: 'cherry',
    stats: { hydration: 82, shine: 72, pigment: 96, wear: 88 },
  },
  {
    name: 'Wine Hour',
    hex: '#6e1230',
    finish: 'matte',
    notes: 'Blackcurrant · Vitamin E',
    prop: 'heart',
    stats: { hydration: 70, shine: 38, pigment: 94, wear: 92 },
  },
  {
    name: 'Rosé Gold',
    hex: '#c76f6a',
    finish: 'shimmer',
    notes: 'Rose-hip oil · Mineral mica',
    prop: 'powder',
    stats: { hydration: 86, shine: 88, pigment: 78, wear: 76 },
  },
  {
    name: 'Cherry Gloss',
    hex: '#d4183d',
    finish: 'gloss',
    notes: 'Cherry seed · Squalane',
    prop: 'cherry',
    stats: { hydration: 94, shine: 96, pigment: 84, wear: 72 },
  },
  {
    name: 'Velvet Plum',
    hex: '#5a1840',
    finish: 'velvet',
    notes: 'Dark cacao · Shea butter',
    prop: 'heart',
    stats: { hydration: 78, shine: 46, pigment: 95, wear: 90 },
  },
  {
    name: 'Petal Nude',
    hex: '#b9726a',
    finish: 'satin',
    notes: 'Peach kernel · Pearl powder',
    prop: 'powder',
    stats: { hydration: 88, shine: 68, pigment: 80, wear: 82 },
  },
  {
    name: 'Garnet',
    hex: '#8d1028',
    finish: 'cream',
    notes: 'Pomegranate · Shea butter',
    prop: 'cherry',
    stats: { hydration: 84, shine: 62, pigment: 92, wear: 86 },
  },
  {
    name: 'Blush Silk',
    hex: '#d98a8f',
    finish: 'sheer',
    notes: 'Violet leaf · Silk powder',
    prop: 'powder',
    stats: { hydration: 92, shine: 78, pigment: 68, wear: 74 },
  },
];

export const CHAPTERS = [
  {
    num: '01',
    kicker: 'CHAPTER 01 — THE CASE',
    title: 'Dressed in Gold',
    body: 'A weighted rose-gold case, lacquered in the shade it holds. The cap shuts with a magnetic click you can feel.',
    short: 'Rose-gold case',
  },
  {
    num: '02',
    kicker: 'CHAPTER 02 — THE TWIST',
    title: 'Precision Lift',
    body: 'Cap lifts away smoothly while the lathed bullet twists up on a zero-wobble brass track.',
    short: 'Twist it up',
  },
  {
    num: '03',
    kicker: 'CHAPTER 03 — THE FORMULA',
    title: 'Ruby Rouge',
    body: 'Old Hollywood, new formula. Cold-pressed rose-hip oil, 12% shea butter, vitamin E, and one-swipe mineral pigment.',
    short: 'Clean formula',
  },
  {
    num: '04',
    kicker: 'CHAPTER 04 — THE FINISH',
    title: 'Matte to Gloss',
    body: 'Cushioned comfort that refuses to feather or budge—engineered to stay luminous through midnight.',
    short: 'Matte to gloss',
  },
];

export const HOTSPOTS = [
  { label: 'MAGNETIC CLICK', sub: 'NO SNAP, NO WEAR', anchor: 'collar', side: 'left' },
  { label: 'LACQUER', sub: 'SEVEN COATS, HAND-POLISHED', anchor: 'case', side: 'left' },
  { label: 'WEIGHTED BASE', sub: 'SOLID ZINC CORE', anchor: 'base', side: 'left' },
];

export const INGREDIENTS = [
  { label: 'PURE PIGMENT', sub: 'ONE-SWIPE COLOUR', color: '#a81430', x: '-16vw', y: '-14vh' },
  { label: 'SHEA BUTTER', sub: '12% · CUSHION', color: '#f3e3c6', x: '-14vw', y: '8vh' },
  { label: 'VITAMIN E', sub: 'ANTIOXIDANT', color: '#e8b44c', x: '15vw', y: '-8vh' },
  { label: 'ROSE-HIP OIL', sub: 'SOFTENS', color: '#d84f32', x: '16vw', y: '13vh' },
];

export const MUSES = [
  { title: 'Velvet Hour', blurb: 'Soft blur, deep colour.', shade: 0 },
  { title: 'After Dark', blurb: 'Made for the night shift.', shade: 1 },
  { title: 'Red Letter', blurb: 'A classic, rewritten.', shade: 2 },
  { title: 'Rose Cut', blurb: 'Cool light, warm lips.', shade: 3 },
  { title: 'Midnight Kiss', blurb: 'Plum with a pulse.', shade: 4 },
  { title: 'Silk Room', blurb: 'Sheer, smooth, quiet.', shade: 5 },
  { title: 'Noir Bloom', blurb: 'Dark petals, high shine.', shade: 6 },
  { title: 'Gilded', blurb: 'A glint of rose gold.', shade: 7 },
  { title: 'Petal Rush', blurb: 'Pink with momentum.', shade: 7 },
  { title: 'Last Dance', blurb: 'Garnet until closing.', shade: 6 },
];

export const REELS = [
  { title: 'Gloss test', duration: '0:12', shade: 3 },      // Cherry Gloss
  { title: 'Velvet swipe', duration: '0:15', shade: 4 },    // Velvet Plum
  { title: 'Ruby night', duration: '0:18', shade: 0 },      // Ruby Rite
  { title: 'Rose gold glow', duration: '0:14', shade: 2 },  // Rosé Gold
  { title: 'Wear test 8h', duration: '0:21', shade: 1 },    // Wine Hour
  { title: 'Layering 101', duration: '0:16', shade: 5 },    // Petal Nude
  { title: 'Garnet drop', duration: '0:13', shade: 6 },     // Garnet
  { title: 'Blush silk', duration: '0:19', shade: 7 },      // Blush Silk
  { title: 'After party', duration: '0:24', shade: 0 },     // Ruby Rite
];

export const SKIN_TONES = ['#f6d6c3', '#eab99b', '#d39b78', '#b27650', '#8a5535', '#5e3622'];
