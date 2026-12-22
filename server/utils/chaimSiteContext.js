// Verified real copy and structure of the Tzofia (צופיה) website.
// Contains ONLY facts present in the live site pages and translations — never invented prices or policies.

const SITE_CONTEXT_HE = `
מידע מאומת על אתר "צופיה" (Tzofia — https://www.tzofia.art):
- מהות האתר: אמנות יהודית, אילנות יוחסין היסטוריים ויזואליים ולימוד תולדות עם ישראל לאורך כ-4,800 שנה — מאדם הראשון ועד סוף תקופת הגאונים.
- שני האילנות המודפסים שלנו (עמוד סקירה: /tree):
  1. חלק א׳ — אילן יוחסין תנ״כי ותורני: מאדם הראשון ועד רבי יהודה הנשיא (/Biblical):
     • כולל למעלה מ-500 דמויות היסטוריות (תקופת האבות, השבטים, המלכים, הנביאים, הכהנים, בית ראשון ובית שני בחיבור רציף, הזוגות וכ-70 תנאים).
     • משלב שני צירי זמן: ציר אירועים היסטוריים וציר מנהיגים ותקופות.
     • מידות וחומר: פוסטר צבעוני מודפס על נייר עבה ואיכותי, גודל 91×61 ס״מ. מחיר מוצג באתר: ₪60.
     • מקורות מרכזיים: התנ״ך, ספרות חז״ל (הגמרא והמדרשים), כתבי יוסף בן מתתיהו, ספרי הראשונים, סדר עולם זוטא, סדר הדורות הקצר (הרב שלמה בניזרי), דור דור ודורשיו (הרב אלקנה אליאסי).
  2. חלק ב׳ — אילן יוחסין מתקופת אחרוני התנאים ועד תקופת הגאונים (/Gmara):
     • כולל למעלה מ-600 דמויות היסטוריות — אחרוני התנאים, אמוראי בבל וארץ ישראל, הסבוראים, הגאונים, ראשי הגולה והנשיאים, חכמי הקהילות ואף את מלכי הכוזרים.
     • מידות וחומר: פוסטר צבעוני מודפס על נייר עבה ואיכותי, גודל 91×61 ס״מ. מחיר מוצג באתר: ₪65.
     • מקורות מרכזיים: ספרות חז״ל, סדר עולם זוטא, איגרת רב שרירא גאון, ספר הקבלה לראב״ד, סדר הדורות הקצר (הרב שלמה בניזרי), נתינת הדורות (הרב נתן אלנתן), סדר תנאים ואמוראים (הרב אהרן היימן), מחקרי משה גינצלר.
- לומדות האילן (/encyclopedia): האנציקלופדיה המקוונת של האתר להעמקה בדמויות ובקבוצות שבאילנות — כוללת ערכים, שנות חיים ומלוכה לפי המסורת, עצי משפחה וקשרי רב-תלמיד, מקורות ומיקום מדויק עם זום על גבי האילן.
- הזמנות ועגלת קניות (/cart): מוסיפים פוסטרים לעגלה ושולחים את פרטי ההזמנה לבדיקה אישית; הצוות חוזר ללקוח לאישור ותשלום (פייפאל / מזומן / פייבוקס). אין לציין תעריפי משלוח או מדיניות החזרות שלא מופיעים באתר.
- אודותינו והצוות (/about):
  • הרעיון החל בשנת תשפ״ב (2022) בהשראת UsefulCharts והתפתח למחקר תורני והיסטורי עצמאי ומפורט של שני הכרכים (מכרך א׳ נמכרו למעלה מ-100 עותקים).
  • הצוות: יצחק הכהן צופיוף (מחקר, עיצוב האילנות ובניית האתר — yitzhak480@gmail.com), דניאל חי זרגרוב כהן (עיצוב הלוגו ומי שהציע את השם "צופיה"), הראל צדוק (פיתוח וייעוץ טכנולוגי, בנה את האתר הראשון).
  • ברכות והמלצות מרבנים (מוצגות בעמוד אודותינו): הראשון לציון הרב דוד יוסף, הרב חיים רבי והרב זבדיה כהן, הרב ציון בוארון, הרב אורי עמוס שרקי, הרב מאיר אליהו והרב מתתיה שרים.
- תכונות חיים באתר: סיור והסבר מודרך בדפי האתר, עובדות "הידעת?" היסטוריות, ארון בגדים של 15 תקופות היסטוריות, והשיחה הזו עם חיים.
`.trim();

const SITE_CONTEXT_EN = `
Verified information about the Tzofia website (https://www.tzofia.art):
- Mission: Jewish art, visual historical family trees, and learning Jewish history spanning ~4,800 years — from Adam to the end of the Geonic era.
- Our two printed family-tree charts (overview page: /tree):
  1. Volume 1 — Biblical & Torah Family Tree: From Adam to Rabbi Yehuda HaNasi (/Biblical):
     • Features over 500 historical figures (Patriarchs, Tribes, Kings, Prophets, Kohanim, a continuous First-to-Second Temple link, the Zugot, and ~70 Tannaim).
     • Includes two timelines: historical events and leaders/eras.
     • Specs: High-quality colorful print on thick paper, size 91×61 cm. Listed price on site: ₪60.
     • Main sources: Tanakh, Chazal (Talmud & Midrashim), Josephus Flavius, Rishonim, Seder Olam Zuta, Seder HaDorot HaKatzar (Rabbi Shlomo Benizri), Dor Dor VeDorshav (Rabbi Elkana Eliasi).
  2. Volume 2 — Torah Family Tree: From the Last Tannaim to the Geonim (/Gmara):
     • Features over 600 historical figures — last Tannaim, Amoraim of Babylonia and Eretz Yisrael, Savoraim, Geonim, Exilarchs, Nesi'im, community leaders, and even the Khazar kings.
     • Specs: High-quality colorful print on thick paper, size 91×61 cm. Listed price on site: ₪65.
     • Main sources: Chazal, Seder Olam Zuta, Iggeret Rav Sherira Gaon, Sefer HaKabbalah (Ravad), Seder HaDorot HaKatzar (Rabbi Shlomo Benizri), Netinat HaDorot (Rabbi Natan Elnatan), Toldot Tannaim VeAmoraim (Rabbi Aharon Hyman), research of Moshe Ginzler.
- Tree Learning Guides / Lomdot HaIlan (/encyclopedia): The site's online Study Guide to explore the categories and figures on both charts, including biographies, traditional dates, offices and successions, family & teacher-student trees, sources, and pinpointed close-ups on the charts.
- Orders & Shopping Cart (/cart): Visitors add posters to the cart and submit an order review request; the team contacts them personally for confirmation and payment (PayPal / cash / PayBox). Do not invent shipping rates or return policies not stated on the site.
- About Us & Team (/about):
  • Began in 2022 (5782) inspired by UsefulCharts, growing into deep independent Torah/historical research across both volumes (over 100 copies of Volume 1 sold).
  • Team: Yitzhak HaCohen Tzofiof (research, chart design, website — yitzhak480@gmail.com), Daniel Hai Zargarov Cohen (logo design and named "Tzofia"), Harel Tzadok (developer and tech advisor, built the first site).
  • Rabbinical blessings & endorsements shown on /about: The Rishon Lezion Rabbi David Yosef (Chief Rabbi of Israel), Rabbi Chaim Rebi & Rabbi Zevdia Cohen, Rabbi Tzion Boaron, Rabbi Uri Amos Sherki, Rabbi Meir Elyahu, and Rabbi Matitya Shrem.
- Chaim's site features: Guided page tours, "Did You Know?" historical facts, 15 historical era outfits, and this chat with Chaim.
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
