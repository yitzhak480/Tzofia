// Verified real copy and structure of the Tzofia (צופיה) website.
// Contains ONLY facts present in the live site pages and translations — never invented prices or policies.

const SITE_CONTEXT_HE = `
אתר "צופיה" (Tzofia — https://www.tzofia.art): אמנות יהודית, אילנות יוחסין היסטוריים ולימוד תולדות עם ישראל לאורך ~4,800 שנה — מאדם הראשון ועד סוף תקופת הגאונים.
- שני האילנות המודפסים (/tree — פוסטר צבעוני על נייר עבה ואיכותי, 91×61 ס״מ):
  1. חלק א׳ (/Biblical, ₪60): מאדם הראשון ועד רבי יהודה הנשיא — מעל 500 דמויות (אבות, שבטים, מלכים, נביאים, כהנים, בית ראשון ובית שני ברצף, זוגות וכ-70 תנאים) + שני צירי זמן (אירועים ומנהיגים). מקורות: תנ״ך, חז״ל, יוסף בן מתתיהו, ראשונים, סדר עולם זוטא, סדר הדורות הקצר (הרב שלמה בניזרי), דור דור ודורשיו (הרב אלקנה אליאסי).
  2. חלק ב׳ (/Gmara, ₪65): מאחרוני התנאים ועד הגאונים — מעל 600 דמויות (אחרוני תנאים, אמוראי בבל וא״י, סבוראים, גאונים, ראשי הגולה, נשיאים, חכמי קהילות ומלכי הכוזרים). מקורות: חז״ל, סדר עולם זוטא, איגרת רב שרירא גאון, ספר הקבלה לראב״ד, סדר הדורות הקצר, נתינת הדורות (הרב נתן אלנתן), סדר תנאים ואמוראים (הרב אהרן היימן), מחקרי משה גינצלר.
- לומדות האילן (/encyclopedia): מדריך הלימוד המקוון של צופיה להעמקה בדמויות ובקבוצות שבאילנות (ערכים, שנות חיים/מלוכה לפי המסורת, עצי משפחה וקשרי רב-תלמיד, מקורות וזום על האילן).
- הזמנות ועגלה (/cart): שולחים פרטי הזמנה לבדיקה אישית והצוות חוזר לאישור ותשלום (פייפאל / מזומן / פייבוקס). אין לציין תעריפי משלוח או מדיניות החזרות שלא באתר.
- אודות והצוות (/about): החל בתשפ״ב (2022) בהשראת UsefulCharts; מכרך א׳ נמכרו מעל 100 עותקים. הצוות: יצחק הכהן צופיוף (מחקר, עיצוב ובניית האתר — yitzhak480@gmail.com), דניאל חי זרגרוב כהן (עיצוב לוגו והשם "צופיה"), הראל צדוק (פיתוח וייעוץ טכנולוגי). ברכות והמלצות מרבנים: הראשל״צ הרב דוד יוסף, הרב חיים רבי והרב זבדיה כהן, הרב ציון בוארון, הרב אורי עמוס שרקי, הרב מאיר אליהו והרב מתתיה שרים.
- תכונות חיים: סיור מודרך בדפי האתר, עובדות "הידעת?", 15 תלבושות היסטוריות והצ׳אט הזה.
`.trim();

const SITE_CONTEXT_EN = `
Tzofia website (https://www.tzofia.art): Jewish art, visual historical family trees, and Jewish history across ~4,800 years — from Adam to the end of the Geonic era.
- Two printed charts (/tree — colorful print on thick paper, 91×61 cm):
  1. Vol. 1 (/Biblical, ₪60): Adam to Rabbi Yehuda HaNasi — 500+ figures (Patriarchs, Tribes, Kings, Prophets, Kohanim, continuous First–Second Temple, Zugot, ~70 Tannaim) + two timelines (events & leaders). Sources: Tanakh, Chazal, Josephus, Rishonim, Seder Olam Zuta, Seder HaDorot HaKatzar (R. Shlomo Benizri), Dor Dor VeDorshav (R. Elkana Eliasi).
  2. Vol. 2 (/Gmara, ₪65): Last Tannaim to Geonim — 600+ figures (last Tannaim, Amoraim of Babylonia & Israel, Savoraim, Geonim, Exilarchs, Nesi'im, community sages, Khazar kings). Sources: Chazal, Seder Olam Zuta, Iggeret Rav Sherira Gaon, Sefer HaKabbalah (Ravad), Seder HaDorot HaKatzar, Netinat HaDorot (R. Natan Elnatan), Toldot Tannaim VeAmoraim (R. Aharon Hyman), Moshe Ginzler.
- Lomdot HaIlan / Study Guide (/encyclopedia): Tzofia's online Study Guide for figures and eras on both charts (biographies, traditional dates, offices, family & teacher-student trees, sources, and chart close-ups).
- Orders & Cart (/cart): Submit order for personal review; team contacts you for confirmation & payment (PayPal / cash / PayBox). Never invent unstated shipping rates or return policies.
- About & Team (/about): Started in 2022 inspired by UsefulCharts; 100+ copies of Vol. 1 sold. Team: Yitzhak HaCohen Tzofiof (research, design, site — yitzhak480@gmail.com), Daniel Hai Zargarov Cohen (logo & name "Tzofia"), Harel Tzadok (developer & tech advisor). Rabbinical endorsements: Rishon Lezion R. David Yosef, R. Chaim Rebi & R. Zevdia Cohen, R. Tzion Boaron, R. Uri Amos Sherki, R. Meir Elyahu, R. Matitya Shrem.
- Chaim features: Guided page tours, "Did You Know?" facts, 15 era outfits, and this chat.
`.trim();

const SITE_PAGES = [
  {
    url: '/tree',
    label: { he: 'אילנות היוחסין שלנו', en: 'Our Family Trees' },
    keywords: ['אילן', 'אילנות', 'פוסטר', 'פוסטרים', 'כרך', 'כרכים', 'chart', 'charts', 'poster', 'posters', 'tree', 'trees', 'volume'],
  },
  {
    url: '/Biblical',
    label: { he: 'חלק א׳: מאדם עד רבי יהודה הנשיא', en: 'Vol. 1: Adam to R. Yehuda HaNasi' },
    keywords: ['כרך א', 'חלק א', 'חלק ראשון', 'אילן תנכי', 'אילן תנ״כי', 'מאדם', 'biblical', 'vol 1', 'volume 1', 'adam to'],
  },
  {
    url: '/Gmara',
    label: { he: 'חלק ב׳: מתנאים ועד גאונים', en: 'Vol. 2: Tannaim to Geonim' },
    keywords: ['כרך ב', 'חלק ב', 'חלק שני', 'אילן גמרא', 'אמוראים', 'גאונים', 'gmara', 'talmud tree', 'vol 2', 'volume 2'],
  },
  {
    url: '/encyclopedia',
    label: { he: 'לומדות האילן', en: 'Tree Learning Guides' },
    keywords: ['לומדות', 'אנציקלופדיה', 'דמויות', 'לימוד', 'encyclopedia', 'study guide', 'learning guide'],
  },
  {
    url: '/about',
    label: { he: 'אודותינו והמלצות רבנים', en: 'About Us & Endorsements' },
    keywords: ['אודות', 'מי אתם', 'צוות', 'יצחק', 'דניאל', 'הראל', 'המלצות', 'הסכמות', 'רבנים', 'צור קשר', 'about', 'team', 'contact', 'endorsement', 'rabbi'],
  },
  {
    url: '/cart',
    label: { he: 'עגלת קניות והזמנה', en: 'Cart & Ordering' },
    keywords: ['קנייה', 'לקנות', 'להזמין', 'הזמנה', 'מחיר', 'עולה', 'עגלה', 'תשלום', 'פייבוקס', 'buy', 'order', 'price', 'cost', 'cart', 'shipping'],
  },
];

function getSiteContext(lang = 'he') {
  return lang === 'en' ? SITE_CONTEXT_EN : SITE_CONTEXT_HE;
}

/**
 * Detects if a message is asking specifically about the Tzofia website/posters/team/ordering
 * (used to surface helpful site links and skip unnecessary Sefaria lookups for pure store queries).
 */
function matchSitePages(message = '') {
  const lower = String(message || '').toLowerCase();
  const matched = [];
  for (const page of SITE_PAGES) {
    if (page.keywords.some((kw) => lower.includes(kw))) {
      matched.push(page);
    }
  }
  return matched;
}

const PURE_SITE_RE =
  /(מחיר|כמה עולה|להזמין|הזמנה|משלוח|עגלה|פייבוקס|פייפאל|תשלום|גודל הפוסטר|מידות הפוסטר|צופיה|מי בנה את האתר|מי הקים|יצחק צופיוף|המלצות רבנים|ארון הבגדים|תלבושות|שני האילנות|שני הכרכים|בין האילנות|האילנות באתר|מה יש באתר|איך האתר|איך משתמשים|לומדות האילן|סיור באתר|price|how much|order|shipping|cart|paybox|paypal|poster size|tzofia|who built|who made this site|outfit|wardrobe|two charts|two trees|between the (?:two )?(?:charts|trees|volumes)|what is on this site|study guide overview|tree learning guides|how to use)/i;

function isPureSiteQuestion(message = '', { meaningfulTerms = [], hasEntityContext = false } = {}) {
  if (hasEntityContext) return false;
  const text = String(message || '').trim();
  if (!text) return false;

  // Direct site/store/overview question when no specific historical figure or topic terms remain
  if (PURE_SITE_RE.test(text) && meaningfulTerms.length === 0) {
    return true;
  }

  // Also catch explicit site-navigation/store queries even if a generic word slipped through
  const strongStoreOrOverview =
    /(מחיר|כמה עולה|להזמין|משלוח|עגלה|פייבוקס|פייפאל|תשלום|מי בנה את האתר|מי הקים|ארון הבגדים|שני האילנות|שני הכרכים|בין שני האילנות|האילנות באתר|how much|buy|order|shipping|cart|paybox|paypal|two charts|two trees|difference between the (?:two )?(?:charts|trees|volumes))/i;
  if (strongStoreOrOverview.test(text) && meaningfulTerms.length <= 1) {
    return true;
  }

  // If matched site pages exist and zero non-stopword historical terms remain
  if (meaningfulTerms.length === 0 && matchSitePages(text).length > 0) {
    return true;
  }

  return false;
}

module.exports = {
  getSiteContext,
  matchSitePages,
  isPureSiteQuestion,
};
