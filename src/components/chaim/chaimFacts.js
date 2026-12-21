/**
 * Seed "Did You Know?" historical facts for Chaim (חיים) — all pre-1040 CE.
 * Used as the built-in catalog when the backend API is empty or unavailable,
 * and as the default seed set for the Admin Panel ("עובדות של חיים").
 */

export const CHAIM_SESSION_FACT_ID_KEY = 'chaim_session_fact_id';
export const CHAIM_SESSION_FACT_READ_KEY = 'chaim_session_fact_read';
export const CHAIM_SEEN_FACT_IDS_KEY = 'chaim_seen_fact_ids';

export const CHAIM_SEED_FACTS = [
  {
    id: 'chaim-name',
    title: {
      he: 'מאיפה הגיע השם "חיים"?',
      en: 'Where Did the Name "Chaim" Come From?',
    },
    text: {
      he: 'למרות שהשם "חיים" נפוץ היום בכל העדות ויש כמעט 50,000 "חיים" שונים, תתפלאו לגלות שהוא לא עתיק במיוחד: ה"חיים" הראשון שידוע לנו עליו בוודאות חי לפני כ-1,200 שנה בלבד — רב חיים, אביו של רב צמח גאון (בעלה השני של אשת רב צדוק הגאון מסורא, ואביו-חורגו של רב נחשון גאון).',
      en: 'Although "Chaim" is one of the most common Jewish names today, it isn\'t as ancient as you might think: the earliest Chaim we know of for certain lived only about 1,200 years ago — Rav Chaim, father of Rav Tzemach Gaon (second husband of the wife of Rav Tzadok Gaon of Sura, and stepfather of Rav Nachshon Gaon).',
    },
    relatedSlug: 'rav-chaim-avi-tzemach',
    relatedType: 'person',
    relatedTerms: ['רב חיים', 'רב צמח בן רב חיים', 'רב נחשון גאון', 'רב צמח גאון'],
  },
  {
    id: 'adam-lamech',
    title: {
      he: 'אדם הראשון פגש את אביו של נח',
      en: "Adam Lived Alongside Noah's Father",
    },
    text: {
      he: 'לפי הכרונולוגיה המקראית, אדם הראשון חי 930 שנה — מה שאומר שהוא הספיק לחיות במקביל ללמך, אביו של נח, דור תשיעי אחריו!',
      en: "According to biblical chronology, Adam lived for 930 years — meaning his life overlapped with Lamech, Noah's father, nine generations later!",
    },
    relatedSlug: 'adam-harishon',
    relatedType: 'person',
    relatedTerms: ['אדם הראשון', 'למך אבי נח', 'נח', 'אדם'],
  },
  {
    id: 'shem-patriarchs',
    title: {
      he: 'שם בן נח חפף את שלושת האבות',
      en: 'Shem Overlapped All Three Patriarchs',
    },
    text: {
      he: 'לפי סדר הדורות בתורה, שם בן נח חי 600 שנה — כך שהוא לא רק הכיר את אברהם אבינו, אלא האריך ימים עד שיעקב אבינו היה כבר בן 50.',
      en: "According to the Torah's chronology, Shem son of Noah lived for 600 years — not only overlapping with Abraham, but living until Jacob was already 50 years old.",
    },
    relatedSlug: 'shem',
    relatedType: 'person',
    relatedTerms: ['שם בן נח', 'שם', 'אברהם אבינו'],
  },
  {
    id: 'two-jehorams',
    title: {
      he: 'שני מלכים באותו שם — באותו זמן',
      en: 'Two Kings, Same Name, Same Time',
    },
    text: {
      he: 'בקריאת ספר מלכים קל להתבלבל, ולא סתם: בתקופת בית ראשון מלכו במקביל יהורם מלך יהודה ויהורם מלך ישראל, ומיד סביבם גם אחזיהו מלך ישראל ואחזיהו מלך יהודה.',
      en: "It's easy to get mixed up reading the Book of Kings: during the First Temple period, King Jehoram of Judah and King Jehoram of Israel reigned at the exact same time — alongside King Ahaziah of Israel and King Ahaziah of Judah.",
    },
    relatedSlug: 'yehoram',
    relatedType: 'person',
    relatedTerms: ['יהורם מלך יהודה', 'יהורם בן אחאב', 'יהורם מלך ישראל', 'יהורם'],
  },
  {
    id: 'elisha-four-kings',
    title: {
      he: 'אלישע הנביא ליווה 4 מלכים שונים',
      en: 'Elisha Served Across Four Reigns',
    },
    text: {
      he: 'אלישע הנביא פעל קרוב ל-60 שנה רצוף בממלכת ישראל, והספיק לייעץ, להוכיח וללוות לא פחות מארבעה מלכים שונים — מיהורם ועד יואש.',
      en: 'The prophet Elisha was active in the Kingdom of Israel for nearly 60 consecutive years, advising and guiding four different kings — from Jehoram through Jehoash.',
    },
    relatedSlug: 'elisha-hanavi',
    relatedType: 'person',
    relatedTerms: ['אלישע הנביא', 'אלישע'],
  },
  {
    id: 'hillel-dynasty',
    title: {
      he: 'שושלת הנשיאים של הלל הזקן',
      en: 'The 450-Year Dynasty of Hillel',
    },
    text: {
      he: 'שושלת הנשיאים שהתחיל הלל הזקן החזיקה מעמד כ-450 שנה רצוף על פני 15 דורות — אחת השושלות ההנהגתיות הארוכות ביותר בהיסטוריה היהודית.',
      en: "The dynasty of Nesi'im (Patriarchs) begun by Hillel the Elder lasted roughly 450 consecutive years across 15 generations — one of the longest leadership dynasties in Jewish history.",
    },
    relatedSlug: 'hillel-hazaken',
    relatedType: 'person',
    relatedTerms: ['הלל הזקן', 'הלל'],
  },
  {
    id: 'seder-olam',
    title: {
      he: 'התנא שקבע את השנה העברית שאנחנו סופרים היום',
      en: 'The Sage Behind the Hebrew Year Count',
    },
    text: {
      he: 'כולנו משתמשים בשנה העברית מדי יום, אבל מעטים יודעים שהחישוב הכרונולוגי שלה מגיע מספר קצר אחד: את סדר השנים והדורות מאדם הראשון ועד מרד בר כוכבא חישב וערך תנא אחד — רבי יוסי בן חלפתא (תלמידו של רבי עקיבא), בחיבורו "סדר עולם רבה".',
      en: 'We use the Hebrew calendar year every day, yet few know its chronology comes from one short work: the timeline from Adam to the Bar Kokhba revolt was compiled by a single Tanna — Rabbi Yose ben Halafta (student of Rabbi Akiva) — in "Seder Olam Rabbah".',
    },
    relatedSlug: 'rabbi-yose-ben-chalafta',
    relatedType: 'person',
    relatedTerms: ['רבי יוסי בן חלפתא', 'רבי יוסי'],
  },
  {
    id: 'temple-of-onias',
    title: {
      he: 'המקדש שפעל במצרים — ונשאר פתוח גם אחרי החורבן',
      en: 'The Jewish Temple in Egypt That Outlasted the Second Temple',
    },
    text: {
      he: 'המושג "בית חוניו" מוכר מהגמרא, אבל פחות יודעים שחוניו הרביעי (בנו של הכהן הגדול חוניו השלישי) הקים במצרים מקדש יהודי שפעל במשך כ-230 שנה במקביל לבית המקדש בירושלים — והרומאים סגרו אותו רק בשנת 73 לספירה, שלוש שנים אחרי חורבן בית שני.',
      en: 'The "Temple of Onias" is mentioned in the Talmud, but fewer know that Onias IV built a Jewish temple in Egypt that operated for ~230 years alongside the Temple in Jerusalem — and the Romans only closed it in 73 CE, three years after Jerusalem\'s destruction.',
    },
    relatedSlug: 'choniyo-3',
    relatedType: 'person',
    relatedTerms: ['חוניו ג׳', 'חוניו', 'בית שני'],
  },
  {
    id: 'sura-800-years',
    title: {
      he: 'ישיבה שהחזיקה 800 שנה',
      en: 'An Academy That Lasted 800 Years',
    },
    text: {
      he: 'כשרב (אבא אריכא) חזר לבבל מבית מדרשו של רבי יהודה הנשיא, הוא הקים את ישיבת סורא — מרכז תורני שהמשיך לפעול כמעט 800 שנה ברציפות, עד סוף תקופת הגאונים.',
      en: "When Rav (Abba Arikha) returned to Babylonia from Rabbi Yehuda HaNasi's academy, he founded the Yeshiva of Sura — a center of Torah scholarship that operated for nearly 800 years, all the way to the end of the Geonic era.",
    },
    relatedSlug: 'rav-abba-arikha',
    relatedType: 'person',
    relatedTerms: ['רב (אבא בר אייבו)', 'אבא בר אייבו', 'אבא אריכא', 'רב'],
  },
  {
    id: 'abaye-rava',
    title: {
      he: 'אביי ורבא — הצמד הכי מפורסם בגמרא',
      en: "Abaye and Rava — The Talmud's Most Famous Pair",
    },
    text: {
      he: 'אביי גדל כיתום בבית דודו רבה בר נחמני, והוא ורבא הפכו לצמד הוויכוחים המפורסם ביותר בתלמוד הבבלי. במאות מחלוקות ביניהם ההלכה נקבעה כרבא — מלבד 6 מקרים מפורסמים (יע"ל קג"ם).',
      en: "Raised as an orphan by his uncle Rabbah bar Nachmani, Abaye formed with Rava the most famous debating pair in the Babylonian Talmud. Across hundreds of disputes, Jewish law follows Rava in all but six famous cases (Ya'al Kagam).",
    },
    relatedSlug: 'abaye',
    relatedType: 'person',
    relatedTerms: ['אביי', 'רבא'],
  },
  {
    id: 'rav-ashi-60',
    title: {
      he: '60 שנה בראש ישיבת סורא',
      en: '60 Years Leading the Sura Academy',
    },
    text: {
      he: 'רב אשי התמנה לראש ישיבת סורא עוד כשהיה צעיר מאוד, הנהיג אותה כ-60 שנה, בנה מחדש את בית המדרש והוביל את עריכת התלמוד הבבלי.',
      en: 'Appointed head of the Sura academy at a remarkably young age, Rav Ashi led it for roughly 60 years, rebuilt its study hall, and spearheaded the monumental editing of the Babylonian Talmud.',
    },
    relatedSlug: 'rav-ashi',
    relatedType: 'person',
    relatedTerms: ['רב אשי'],
  },
  {
    id: 'savoraim',
    title: {
      he: 'החכמים השקטים שסגרו את הגמרא',
      en: 'The Quiet Sages Who Completed the Talmud',
    },
    text: {
      he: 'בין תקופת האמוראים לתקופת הגאונים פעלו הסבוראים — חכמים שרוב שמותיהם כמעט לא מוזכרים, אבל הם אלה שהשלימו את העריכה הסופית של התלמוד הבבלי שאנחנו לומדים עד היום.',
      en: 'Between the Amoraim and the Geonim lived the Savoraim — sages whose names are rarely mentioned, yet they completed the final editing and structure of the Babylonian Talmud we study today.',
    },
    relatedSlug: 'savoraim',
    relatedType: 'category',
    relatedTerms: ['סבוראים', 'רבנן סבוראי'],
  },
  {
    id: 'why-geonim',
    title: {
      he: 'למה בכלל קראו להם "גאונים"?',
      en: 'Why Were They Called "Geonim"?',
    },
    text: {
      he: 'התואר "גאון" לא התחיל כמחמאה על חוכמה יוצאת דופן, אלא כקיצור של התואר הרשמי "ראש ישיבת גאון יעקב" — ראש הישיבה המרכזית בבבל (סורא או פומבדיתא).',
      en: 'The title "Gaon" did not start as a word for "genius" — it was a shortened form of the official title "Rosh Yeshivat Geon Yaakov," the head of the central Babylonian academies of Sura and Pumbedita.',
    },
    relatedSlug: 'geonim',
    relatedType: 'category',
    relatedTerms: ['גאונים', 'תקופת הגאונים'],
  },
  {
    id: 'saadia-gaon',
    title: {
      he: 'הגאון שהגיע מבחוץ',
      en: 'The Gaon Invited From Abroad',
    },
    text: {
      he: 'רב סעדיה גאון (882–942) לא נולד בבבל אלא במצרים, והיה מקרה נדיר של חכם שהוזמן מבחוץ לעמוד בראש ישיבת סורא — והוא גם תרגם את התורה לערבית ("התפסיר").',
      en: 'Rav Saadia Gaon (882–942) was born in Egypt rather than Babylonia — a rare case of an outsider invited to head the Sura academy. He also authored the famous Arabic translation of the Torah (the Tafsir).',
    },
    relatedSlug: 'rav-saadia-gaon',
    relatedType: 'person',
    relatedTerms: ['רב סעדיה גאון', 'סעדיה גאון'],
  },
  {
    id: 'sherira-hai',
    title: {
      he: 'האיגרת שחיברה את כל הפאזל',
      en: 'The Letter That Connected the Entire Timeline',
    },
    text: {
      he: 'רב שרירא גאון, שחי כמעט 100 שנה, כתב את "איגרת רב שרירא גאון" — המקור ההיסטורי החשוב ביותר לסדר הדורות של התנאים, האמוראים והגאונים. בנו, רב האי גאון (נפטר ב-1038), היה אחרון גאוני פומבדיתא הגדולים — ובו ממש מסתיים האילן השני שלנו!',
      en: 'Living nearly 100 years, Rav Sherira Gaon wrote his famous Epistle — the primary historical source for the chain of the Tannaim, Amoraim, and Geonim. His son, Rav Hai Gaon (d. 1038), was the last great Gaon of Pumbedita — right where our second chart concludes!',
    },
    relatedSlug: 'rav-sherira-gaon',
    relatedType: 'person',
    relatedTerms: ['רב שרירא גאון', 'רב האי גאון'],
  },
];

/**
 * Normalize either a seed fact or a MongoDB API ChaimFact document into a uniform shape.
 */
export function normalizeChaimFact(raw) {
  if (!raw) return null;
  const id = String(raw.key || raw.id || raw._id || '').trim();
  const titleHe = String(raw.title?.he || '').trim();
  const textHe = String(raw.text?.he || '').trim();
  if (!id || !titleHe || !textHe) return null;

  return {
    id,
    _id: raw._id ? String(raw._id) : undefined,
    title: {
      he: titleHe,
      en: String(raw.title?.en || '').trim() || titleHe,
    },
    text: {
      he: textHe,
      en: String(raw.text?.en || '').trim() || textHe,
    },
    relatedSlug: String(raw.relatedSlug || '').trim().toLowerCase(),
    relatedType: raw.relatedType === 'category' ? 'category' : 'person',
    relatedTerms: Array.isArray(raw.relatedTerms)
      ? raw.relatedTerms.map((t) => String(t).trim()).filter(Boolean)
      : [],
    active: raw.active !== false,
  };
}

/**
 * Merge API facts with the built-in seed catalog:
 * - If the API returned nothing (empty DB or offline), fall back to CHAIM_SEED_FACTS.
 * - If the API returned facts, use them (and if none of the seed keys exist in DB yet,
 *   merge seed facts alongside custom DB facts so adding one custom fact never hides the seeds).
 */
export function resolveChaimFactsPool(apiFacts) {
  if (!Array.isArray(apiFacts) || apiFacts.length === 0) {
    return CHAIM_SEED_FACTS;
  }

  const normalized = apiFacts.map(normalizeChaimFact).filter((f) => f && f.active);
  if (normalized.length === 0) {
    return CHAIM_SEED_FACTS;
  }

  const seedIds = new Set(CHAIM_SEED_FACTS.map((s) => s.id));
  const hasAnySeedInDb = normalized.some((f) => seedIds.has(f.id));
  if (hasAnySeedInDb) {
    return normalized;
  }

  // DB contains only custom facts (seeds were never imported) — merge both
  const existingIds = new Set(normalized.map((f) => f.id));
  return [
    ...normalized,
    ...CHAIM_SEED_FACTS.filter((s) => !existingIds.has(s.id)),
  ];
}

export function readSeenFactIds() {
  try {
    const raw = localStorage.getItem(CHAIM_SEEN_FACT_IDS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function writeSeenFactIds(ids) {
  try {
    localStorage.setItem(CHAIM_SEEN_FACT_IDS_KEY, JSON.stringify(ids));
  } catch {
    // Private browsing or unavailable localStorage
  }
}

export function readSessionFactId() {
  try {
    return sessionStorage.getItem(CHAIM_SESSION_FACT_ID_KEY) || null;
  } catch {
    return null;
  }
}

export function writeSessionFactId(id) {
  try {
    if (id) sessionStorage.setItem(CHAIM_SESSION_FACT_ID_KEY, id);
  } catch {
    // Private browsing or unavailable sessionStorage
  }
}

export function readSessionFactRead() {
  try {
    return sessionStorage.getItem(CHAIM_SESSION_FACT_READ_KEY) === 'true';
  } catch {
    return false;
  }
}

export function writeSessionFactRead(read) {
  try {
    sessionStorage.setItem(CHAIM_SESSION_FACT_READ_KEY, read ? 'true' : 'false');
  } catch {
    // Private browsing or unavailable sessionStorage
  }
}

/**
 * Pick an unseen fact at random from `pool`, persisting to `sessionStorage` and
 * `localStorage['chaim_seen_fact_ids']`. Resets seen history cleanly once all
 * facts have been visited, and avoids repeating `excludeId` when possible.
 */
export function pickNextUnseenFact(pool, excludeId = null) {
  if (!Array.isArray(pool) || pool.length === 0) return null;

  let seenIds = readSeenFactIds();
  let unseen = pool.filter((f) => !seenIds.includes(f.id) && f.id !== excludeId);

  if (unseen.length === 0) {
    // All facts seen — reset seen history cleanly
    seenIds = excludeId ? [excludeId] : [];
    unseen = pool.filter((f) => f.id !== excludeId);
    if (unseen.length === 0) {
      unseen = pool;
    }
  }

  const chosen = unseen[Math.floor(Math.random() * unseen.length)];
  const nextSeen = seenIds.includes(chosen.id) ? seenIds : [...seenIds, chosen.id];
  writeSeenFactIds(nextSeen);
  writeSessionFactId(chosen.id);
  return chosen;
}

/**
 * Initialize or restore this browser tab's session fact on first mount.
 */
export function initSessionFact(pool) {
  if (!Array.isArray(pool) || pool.length === 0) {
    return { factId: null, isRead: true };
  }

  const existingId = readSessionFactId();
  if (existingId && pool.some((f) => f.id === existingId)) {
    return { factId: existingId, isRead: readSessionFactRead() };
  }

  const chosen = pickNextUnseenFact(pool);
  return { factId: chosen?.id ?? null, isRead: readSessionFactRead() };
}
