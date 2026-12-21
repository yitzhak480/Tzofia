export const CHAIM_GRID_COLS = 3;
export const CHAIM_GRID_ROWS = 2;
export const CHAIM_DEFAULT_OUTFIT = 'classic';
export const CHAIM_PROPS_IMAGE = '/chaim/props.webp';
export const CHAIM_OUTFIT_STORAGE_KEY = 'chaim_outfit';

/**
 * 3x2 character sprite grid order (left-to-right, top-to-bottom):
 * Row 0: wave, didYouKnow, thinking
 * Row 1: excited, pointing, scroll
 */
export const chaimPoses = {
  wave: {
    col: 0,
    row: 0,
    label: { he: 'מנפנף לשלום', en: 'Waving hello' },
  },
  didYouKnow: {
    col: 1,
    row: 0,
    label: { he: 'הידעת?', en: 'Did you know?' },
  },
  thinking: {
    col: 2,
    row: 0,
    label: { he: 'חושב', en: 'Thinking' },
  },
  excited: {
    col: 0,
    row: 1,
    label: { he: 'נרגש', en: 'Excited' },
  },
  pointing: {
    col: 1,
    row: 1,
    label: { he: 'מצביע', en: 'Pointing' },
  },
  scroll: {
    col: 2,
    row: 1,
    label: { he: 'קורא מגילה', en: 'Reading a scroll' },
  },
};

/**
 * 3x2 props sprite grid order (left-to-right, top-to-bottom):
 * Row 0: chartTorah, lightbulb, question
 * Row 1: exclamation, magnifier, chartTalmud
 */
export const chaimProps = {
  chartTorah: {
    col: 0,
    row: 0,
    label: {
      he: 'אילן יוחסין תנ״כי (אדם עד רבי יהודה הנשיא)',
      en: 'Biblical & Torah chart (Adam to R. Yehuda HaNasi)',
    },
  },
  lightbulb: {
    col: 1,
    row: 0,
    label: { he: 'נורה — טיפ או עובדה', en: 'Lightbulb — tip or fact' },
  },
  question: {
    col: 2,
    row: 0,
    label: { he: 'סימן שאלה', en: 'Question mark' },
  },
  exclamation: {
    col: 0,
    row: 1,
    label: { he: 'סימן קריאה', en: 'Exclamation mark' },
  },
  magnifier: {
    col: 1,
    row: 1,
    label: { he: 'זכוכית מגדלת', en: 'Magnifying glass' },
  },
  chartTalmud: {
    col: 2,
    row: 1,
    label: {
      he: 'אילן יוחסין גמרא (אמוראים עד גאונים)',
      en: 'Talmudic chart (Amoraim to Geonim)',
    },
  },
};

/**
 * All 15 historical outfits for Chaim (חיים).
 */
export const chaimOutfits = [
  {
    id: 'classic',
    imagePath: '/chaim/classic.webp',
    name: { he: 'קלאסי', en: 'Classic' },
  },
  {
    id: 'patriarchs',
    imagePath: '/chaim/patriarchs.webp',
    name: { he: 'תקופת האבות', en: 'Era of the Patriarchs' },
  },
  {
    id: 'exodus',
    imagePath: '/chaim/exodus.webp',
    name: { he: 'יציאת מצרים', en: 'Exodus' },
  },
  {
    id: 'kohen-gadol',
    imagePath: '/chaim/kohen-gadol.webp',
    name: { he: 'כהן גדול', en: 'High Priest (Kohen Gadol)' },
  },
  {
    id: 'kohen',
    imagePath: '/chaim/kohen.webp',
    name: { he: 'כהן', en: 'Priest (Kohen)' },
  },
  {
    id: 'kings',
    imagePath: '/chaim/kings.webp',
    name: { he: 'תקופת המלכים', en: 'Era of the Kings' },
  },
  {
    id: 'second-temple',
    imagePath: '/chaim/second-temple.webp',
    name: { he: 'בית שני', en: 'Second Temple' },
  },
  {
    id: 'amoraim',
    imagePath: '/chaim/amoraim.webp',
    name: { he: 'תקופת האמוראים', en: 'Era of the Amoraim' },
  },
  {
    id: 'geonim',
    imagePath: '/chaim/geonim.webp',
    name: { he: 'תקופת הגאונים', en: 'Era of the Geonim' },
  },
  {
    id: 'spain',
    imagePath: '/chaim/spain.webp',
    name: { he: 'תור הזהב בספרד', en: 'Golden Age of Spain' },
  },
  {
    id: 'ashkenaz',
    imagePath: '/chaim/ashkenaz.webp',
    name: { he: 'אשכנז בימי הביניים', en: 'Medieval Ashkenaz' },
  },
  {
    id: 'ottoman',
    imagePath: '/chaim/ottoman.webp',
    name: { he: 'האימפריה העות׳מאנית', en: 'Ottoman Era' },
  },
  {
    id: 'hasidic-old',
    imagePath: '/chaim/hasidic-old.webp',
    name: { he: 'חסידות מוקדמת', en: 'Early Hasidic' },
  },
  {
    id: 'hasidic',
    imagePath: '/chaim/hasidic.webp',
    name: { he: 'חסידי', en: 'Hasidic' },
  },
  {
    id: 'litvish',
    imagePath: '/chaim/litvish.webp',
    name: { he: 'ליטאי', en: 'Litvish' },
  },
];

const outfitsById = new Map(chaimOutfits.map((outfit) => [outfit.id, outfit]));

export function isValidChaimOutfit(id) {
  return typeof id === 'string' && outfitsById.has(id);
}

export function getChaimOutfit(id) {
  return outfitsById.get(id) ?? outfitsById.get(CHAIM_DEFAULT_OUTFIT);
}
