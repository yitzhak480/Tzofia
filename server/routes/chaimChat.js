// POST /api/chaim-chat
// Grounded, pose-reactive AI chat for Chaim (חיים) backed by:
// Priority #1: Tzofia's Charts, Study Guide (MongoDB), ChaimFacts, and Site Context
// Priority #2: Filtered Classic Torah Sources via Sefaria Public API
// Priority #3: Second Temple context (Josephus) without ever contradicting Chazal or our charts.

const express = require('express');
const mongoose = require('mongoose');
const Person = require('../models/Person');
const Category = require('../models/Category');
const ChaimFact = require('../models/ChaimFact');
const { ancestorChain } = require('../lib/tree');
const { resolveRelations } = require('../lib/relations');
const { resolveOffices } = require('../lib/succession');
const {
  VALID_POSES,
  resolveOutfit,
  getPreviousModelOpening,
  buildActiveOutfitReminder,
  buildChaimSystemInstruction,
} = require('../utils/chaimPersona');
const {
  getSiteContext,
  matchSitePages,
  isPureSiteQuestion,
} = require('../utils/chaimSiteContext');
const { searchSefariaClassic } = require('../utils/sefariaClient');

const router = express.Router();

const MAX_MESSAGE_LEN = 400;
const MAX_HISTORY_TURNS = 4;
const RESPONSE_CACHE_TTL_MS = 10 * 60 * 1000;
const RESPONSE_CACHE_MAX = 150;
const GEMINI_PRIMARY_TIMEOUT_MS = 12000;
const GEMINI_FALLBACK_TIMEOUT_MS = 15000;
const GEMINI_FINAL_RETRY_DELAY_MS = 1200;
const GEMINI_MAX_OUTPUT_TOKENS = 4096;
const GEMINI_THINKING_BUDGET = 512;
const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
const DEFAULT_FALLBACK_CHAIN = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-helium',
  'gemini-4-hydrogen',
];

// Remember models that reject thinkingConfig with HTTP 400 so we skip it on future calls
const modelsWithoutThinkingConfig = new Set();

// --- In-memory Zero-Cost Protection (per-IP hourly + global UTC daily cap) ---
const ipHits = new Map();
let dailyCounter = { day: new Date().toISOString().slice(0, 10), count: 0 };
const responseCache = new Map();

function getHourlyLimit() {
  const n = Number(process.env.CHAIM_CHAT_HOURLY_LIMIT);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 12;
}

function getDailyCap() {
  const n = Number(process.env.CHAIM_CHAT_DAILY_CAP);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 250;
}

function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

function checkAndConsumeRateLimit(ip) {
  const now = Date.now();
  const today = new Date().toISOString().slice(0, 10);
  if (dailyCounter.day !== today) {
    dailyCounter = { day: today, count: 0 };
  }

  if (dailyCounter.count >= getDailyCap()) {
    return { allowed: false, code: 'DAILY_CAP' };
  }

  const windowMs = 60 * 60 * 1000;
  const hourlyLimit = getHourlyLimit();
  const list = (ipHits.get(ip) || []).filter((ts) => now - ts < windowMs);

  if (list.length >= hourlyLimit) {
    ipHits.set(ip, list);
    return { allowed: false, code: 'RATE_LIMITED' };
  }

  list.push(now);
  ipHits.set(ip, list);
  dailyCounter.count += 1;

  // Periodic cleanup of stale IP keys
  if (ipHits.size > 500) {
    for (const [k, timestamps] of ipHits.entries()) {
      const fresh = timestamps.filter((ts) => now - ts < windowMs);
      if (fresh.length === 0) ipHits.delete(k);
      else ipHits.set(k, fresh);
    }
  }

  return { allowed: true };
}

function pruneResponseCache() {
  const now = Date.now();
  for (const [key, entry] of responseCache.entries()) {
    if (now - entry.ts > RESPONSE_CACHE_TTL_MS) {
      responseCache.delete(key);
    }
  }
  while (responseCache.size > RESPONSE_CACHE_MAX) {
    const oldest = responseCache.keys().next().value;
    if (!oldest) break;
    responseCache.delete(oldest);
  }
}

// --- Text & Keyword Helpers ---
const escapeRegex = (s) => String(s || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function stripHtml(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncateText(text, max = 1400) {
  const clean = stripHtml(text);
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const sp = cut.lastIndexOf(' ');
  return `${cut.slice(0, sp > max * 0.6 ? sp : max).trim()}…`;
}

const STOP_WORDS = new Set([
  // Hebrew common question, function, transition, and site-navigation/ambiguity words
  'מי', 'מה', 'מתי', 'איפה', 'היכן', 'איך', 'כיצד', 'למה', 'מדוע', 'האם', 'כמה', 'איזה', 'איזו', 'אילו',
  'על', 'של', 'את', 'אל', 'מן', 'עם', 'או', 'גם', 'רק', 'כל', 'זה', 'זו', 'זאת', 'אלה', 'אלו', 'כאן', 'שם', 'פה',
  'הוא', 'היא', 'הם', 'הן', 'אני', 'אתה', 'אתם', 'אנחנו', 'לי', 'לך', 'לו', 'לה', 'לנו', 'שלו', 'שלה',
  'שלהם', 'שלהן', 'שלנו', 'שלכם', 'אצלכם',
  'היה', 'היתה', 'הייתה', 'היו', 'יהיה', 'יש', 'אין', 'לא', 'כן', 'עוד', 'יותר', 'פחות', 'כמו', 'בין',
  'לפני', 'אחרי', 'בתוך', 'בגלל', 'כדי', 'אצל', 'עליו', 'עליה', 'עליהם', 'אותו', 'אותה', 'ממנו', 'ממנה',
  'ספר', 'תספר', 'תסביר', 'הסבר', 'בקצרה', 'בבקשה', 'תודה', 'שלום', 'היי', 'חיים', 'תוכל', 'יכול', 'אפשר',
  'דמות', 'הדמות', 'דמויות', 'הזה', 'הזו', 'תקופה', 'התקופה', 'תקופת', 'בתקופת', 'תקופות', 'מקורות', 'מזכירים',
  'מעבר', 'המעבר', 'עבר', 'עברה', 'עברו', 'עובר', 'עוברת', 'שלשלת', 'השלשלת', 'שינוי', 'השינוי',
  'קרה', 'קרו', 'פעל', 'פעלו', 'עשה', 'עשו', 'תפקיד', 'תפקידם', 'חשיבות', 'חשיבותם', 'השפעה', 'השפיעו',
  'התחיל', 'התחילה', 'הסתיים', 'הסתיימה', 'הגיע', 'הגיעו', 'התפתח', 'התפתחה', 'התרחש', 'התרחשה',
  'היסטוריה', 'יהודית', 'יהודי', 'יהודים', 'יהדות', 'חכם', 'חכמים', 'חכמי', 'גדול', 'גדולים', 'גדולי',
  'שני', 'שתי', 'שניהם', 'שתיהן', 'באתר', 'האתר', 'אתר', 'הבדל', 'ההבדל', 'הבדלים', 'שונה', 'שונים',
  'אילן', 'האילן', 'אילנות', 'האילנות', 'פוסטר', 'פוסטרים', 'כרך', 'כרכים', 'חלק', 'חלקים',
  'דף', 'הדף', 'עמוד', 'העמוד', 'לומדות', 'אנציקלופדיה', 'ניווט', 'עגלה', 'הזמנה', 'הזמנות', 'מחיר',
  'עיקרי', 'עיקריים', 'מרכזי', 'מרכזיים', 'לעומת', 'מול', 'קשור', 'קשורים', 'ראשון', 'ראשונה', 'אחד', 'אחת',
  'תלמיד', 'תלמידים', 'תלמידיו', 'תלמידות', 'רבותיו', 'רבו', 'ספרים', 'ספריו', 'חיבור', 'חיבורים', 'חיבוריו',
  'כתב', 'כתבה', 'כתבו', 'כתבים', 'אומר', 'אומרת', 'אומרים', 'אמרו', 'גמרא', 'בגמרא', 'הגמרא', 'תלמוד', 'בתלמוד',
  'משנה', 'במשנה', 'מדרש', 'במדרש', 'תנך', 'בתנך', 'אשתו', 'בעלה', 'אביו', 'אמו', 'בנו', 'בניו', 'צאצאיו', 'משפחה', 'משפחתו',
  // English common question, function, transition, and site-navigation/ambiguity words
  'who', 'what', 'when', 'where', 'how', 'why', 'which', 'whom', 'whose', 'does', 'did', 'do', 'is', 'are',
  'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'can', 'could', 'would', 'should', 'will',
  'the', 'a', 'an', 'and', 'or', 'but', 'of', 'in', 'on', 'at', 'to', 'for', 'from', 'with', 'about', 'by',
  'into', 'through', 'during', 'before', 'after', 'between', 'under', 'over', 'this', 'that', 'these', 'those',
  'he', 'she', 'it', 'they', 'him', 'her', 'them', 'his', 'their', 'me', 'my', 'you', 'your', 'we', 'our',
  'tell', 'explain', 'please', 'thanks', 'hello', 'hi', 'chaim', 'briefly', 'more', 'figure', 'person',
  'sources', 'mention', 'around', 'key', 'figures', 'era', 'period', 'transition', 'chain', 'pass', 'passed',
  'role', 'history', 'jewish', 'sages', 'sage', 'happen', 'happened',
  'student', 'students', 'teacher', 'teachers', 'book', 'books', 'work', 'works', 'write', 'wrote', 'written',
  'say', 'says', 'said', 'talmud', 'gemara', 'mishnah', 'midrash', 'wife', 'husband', 'father', 'mother', 'son', 'children', 'family',
  'two', 'both', 'difference', 'differences', 'compare', 'comparison', 'site', 'website', 'page',
  'chart', 'charts', 'poster', 'posters', 'tree', 'trees', 'volume', 'volumes', 'guide', 'guides',
  'study', 'learning', 'encyclopedia', 'overview', 'navigation', 'cart', 'order', 'orders', 'price', 'cost',
]);

const FOLLOW_UP_MARKER_RE =
  /(?:^|[^א-תa-zA-Z0-9])(עליו|עליה|עליהם|שלו|שלה|שלהם|הוא|היא|הם|אשתו|בעלה|אביו|אמו|בנו|בניו|תלמידיו|תלמידים|תלמידות|רבותיו|רבו|ספריו|ספרים|חיבוריו|חיבורים|בגמרא|הגמרא|בתלמוד|במשנה|במדרש|him|her|his|their|he|she|students|teachers|books|works|gemara|talmud)(?=$|[^א-תa-zA-Z0-9])/i;

const PREFER_TALMUD_RE = /(גמרא|תלמוד|gemara|talmud)/i;

const FOREIGN_SCRIPT_RE = /[\u0600-\u06FF\u0400-\u04FF\u4E00-\u9FFF]/;

const CANNED_FILLER_OPENER_RE =
  /^(?:בואו?\s+נעשה\s+סדר\s+בדברים|בואו?\s+נראה\s+את\s+זה\s+בפשטות|ניגש\s+לעניין\s+בסדר\s+ובבהירות|let\s+us\s+lay\s+this\s+out(?:\s+clearly)?)\s*[.,:—–-]+\s*/i;

function cleanLeakedSourceTags(text) {
  return String(text || '')
    .replace(/\s*\[S\d+(?:\s*,\s*S\d+)*\]/gi, '')
    .replace(/\s+([.,;:!?])/g, '$1')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function normalizeOpeningWords(text, count = 3) {
  return String(text || '')
    .replace(/[\u0591-\u05C7]/g, '')
    .replace(/[״"“”׳'’`.,;:!?()[\]{}—–-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .slice(0, count)
    .join(' ');
}

function hasDuplicateOpening(answer, history) {
  const prevOpeningRaw = getPreviousModelOpening(history, 4);
  if (!prevOpeningRaw) return { duplicate: false, opener: '' };

  const prevKey3 = normalizeOpeningWords(prevOpeningRaw, 3);
  const currKey3 = normalizeOpeningWords(answer, 3);
  if (prevKey3 && currKey3 && prevKey3.split(' ').length >= 3 && prevKey3 === currKey3) {
    return { duplicate: true, opener: prevOpeningRaw };
  }
  return { duplicate: false, opener: '' };
}

function stripRedundantOpening(answer, duplicateOpener = '') {
  let out = String(answer || '').trim();
  // Strip known standalone canned filler prefaces when followed by a complete sentence
  if (CANNED_FILLER_OPENER_RE.test(out)) {
    const stripped = out.replace(CANNED_FILLER_OPENER_RE, '').trim();
    if (stripped.length >= 20) out = stripped;
  }
  // If a retry still starts with the exact repeated opening clause before punctuation, trim just that clause
  if (duplicateOpener) {
    const prevKey3 = normalizeOpeningWords(duplicateOpener, 3);
    const currKey3 = normalizeOpeningWords(out, 3);
    if (prevKey3 && prevKey3 === currKey3) {
      const m = out.match(/^[^.!?:—–\n]{6,60}[.!:—–]\s+([\s\S]{20,})$/);
      if (m && m[1]) {
        out = m[1].trim();
      }
    }
  }
  return out;
}

// Honorifics/titles allowed inside multi-word phrases (e.g., "רב שרירא", "רבי עקיבא")
// but NEVER emitted as standalone single-word search keys (prevents "רב" matching "רב (אבא בר אייבו)").
const SOLO_HONORIFICS = new Set([
  'רב', 'הרב', 'רבי', 'רבן', 'מר', 'מלך', 'המלך', 'נביא', 'הנביא', 'כהן', 'הכהן', 'גאון', 'הגאון',
  'rabbi', 'rav', 'king', 'prophet', 'priest', 'gaon',
]);

const HEBREW_PREFIX_RE = /^[הובכלמש]/;
// Use literal Hebrew range (א-ת) instead of \u escapes so MongoDB's PCRE2 regex engine accepts it cleanly
const NON_WORD_BOUNDARY = '[^א-תa-zA-Z0-9]';

function buildWholeWordRegex(term) {
  const clean = String(term || '').trim();
  const isHe = /[\u0590-\u05FF]/.test(clean);
  const prefix = isHe && clean.length >= 3 ? '[הובכלמש]?' : '';
  return new RegExp(`(?:^|${NON_WORD_BOUNDARY})${prefix}${escapeRegex(clean)}(?=$|${NON_WORD_BOUNDARY})`, 'i');
}

function isHebrewStopwordOrPrefixed(token) {
  if (STOP_WORDS.has(token)) return true;
  if (/[\u0590-\u05FF]/.test(token) && token.length >= 4 && HEBREW_PREFIX_RE.test(token)) {
    const stem = token.slice(1);
    if (STOP_WORDS.has(stem)) return true;
    // Handle double prefixes like "והאילנות" / "שבאילן" / "מהאתר" / "והתקופה"
    if (stem.length >= 4 && HEBREW_PREFIX_RE.test(stem) && STOP_WORDS.has(stem.slice(1))) {
      return true;
    }
  }
  return false;
}

function stripHebrewPrefix(token) {
  if (!/[\u0590-\u05FF]/.test(token) || token.length < 4 || !HEBREW_PREFIX_RE.test(token)) {
    return '';
  }
  let stem = token.slice(1);
  // Handle double prefixes like "מהאמוראים" -> "אמוראים", "והסבוראים" -> "סבוראים", "לגאונים" -> "גאונים"
  if (stem.length >= 4 && HEBREW_PREFIX_RE.test(stem) && /^[הובכלמש]/.test(token)) {
    const doubleStem = stem.slice(1);
    if (doubleStem.length >= 3 && !STOP_WORDS.has(doubleStem)) {
      return doubleStem;
    }
  }
  return stem.length >= 3 && !STOP_WORDS.has(stem) ? stem : '';
}

function extractSearchTerms(message, pageContext) {
  const cleaned = String(message || '')
    .replace(/[״"“”׳'’`?!.,;:()[\]{}/\\—–-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const rawTokens = cleaned.split(' ').filter(Boolean);
  const meaningful = [];

  for (const token of rawTokens) {
    const lower = token.toLowerCase();
    const isHe = /[\u0590-\u05FF]/.test(token);
    if (isHe ? isHebrewStopwordOrPrefixed(lower) : STOP_WORDS.has(lower)) continue;
    if (isHe && token.length < 2) continue;
    if (!isHe && token.length < 3) continue;
    meaningful.push(token);
  }

  const phrases = [];
  // Bigrams from consecutive meaningful words (great for "דוד המלך", "רבי עקיבא", "רב שרירא", "King David")
  for (let i = 0; i < meaningful.length - 1 && phrases.length < 4; i += 1) {
    phrases.push(`${meaningful[i]} ${meaningful[i + 1]}`);
  }

  const keywords = new Set();
  for (const p of phrases) keywords.add(p);
  for (const tok of meaningful) {
    const lower = tok.toLowerCase();
    if (SOLO_HONORIFICS.has(lower)) continue;
    keywords.add(tok);
    const stem = stripHebrewPrefix(tok);
    if (stem && !SOLO_HONORIFICS.has(stem.toLowerCase())) {
      keywords.add(stem);
    }
  }

  // If the user is asking on a Study Guide page, include the current figure/category name
  if (pageContext?.name) {
    keywords.add(pageContext.name);
  }

  const terms = Array.from(keywords).slice(0, 8);
  const nonHonorificMeaningful = meaningful.filter((t) => !SOLO_HONORIFICS.has(t.toLowerCase()));
  const sefariaQuery =
    phrases[0] ||
    (nonHonorificMeaningful.length > 0 ? nonHonorificMeaningful.slice(0, 3).join(' ') : '') ||
    (pageContext?.name ? String(pageContext.name) : '');

  return { terms, meaningful: nonHonorificMeaningful, sefariaQuery: sefariaQuery.trim() };
}

/**
 * When a follow-up turn uses pronouns ("עליו", "שלו", "תלמידיו", "בגמרא") or names no new figure,
 * carry over the active subject from recent history (checking user turns first, then assistant turns).
 */
function resolveSearchWithFollowUp(message, history, pageContext) {
  const direct = extractSearchTerms(message, pageContext);
  const needsCarryover =
    history.length > 0 &&
    (direct.terms.length === 0 || (FOLLOW_UP_MARKER_RE.test(message) && direct.meaningful.length === 0));

  if (!needsCarryover) {
    return direct;
  }

  // Scan recent user turns backwards first (most reliable for explicit figure names like "רבי עקיבא")
  const userTurns = history.filter((h) => h.role === 'user').reverse();
  const assistantTurns = history.filter((h) => h.role === 'assistant').reverse();

  let carried = null;
  for (const turn of [...userTurns, ...assistantTurns]) {
    const extracted = extractSearchTerms(turn.text, null);
    if (extracted.terms.length > 0) {
      carried = extracted;
      break;
    }
  }

  if (!carried) return direct;

  const mergedTerms = Array.from(new Set([...direct.terms, ...carried.terms])).slice(0, 8);
  const mergedMeaningful = Array.from(new Set([...direct.meaningful, ...carried.meaningful]));
  const mergedSefaria = direct.sefariaQuery || carried.sefariaQuery;

  return {
    terms: mergedTerms,
    meaningful: mergedMeaningful,
    sefariaQuery: mergedSefaria,
    carriedOver: true,
  };
}

// --- Formatting MongoDB Records into Concise Prompt Context ---
function pickLoc(field, lang) {
  if (!field) return '';
  if (typeof field === 'string') return field;
  return (lang === 'en' ? field.en || field.he : field.he || field.en) || '';
}

function formatYears(span) {
  if (!span) return '';
  const { from, to } = span;
  if (from != null && to != null) return `${from}–${to}`;
  if (from != null) return `${from}`;
  if (to != null) return `${to}`;
  return '';
}

const TREE_NAMES = {
  biblical: { he: 'אילן א׳ (מאדם עד רבי יהודה הנשיא)', en: 'Vol. 1 Chart (Adam to R. Yehuda HaNasi)' },
  gmara: { he: 'אילן ב׳ (מאחרוני התנאים עד הגאונים)', en: 'Vol. 2 Chart (Last Tannaim to Geonim)' },
};

function formatPersonRecord(person, { lang = 'he', categories = [], ancestors = [], detailed = false } = {}) {
  const nameHe = person.name?.he || '';
  const nameEn = person.name?.en || '';
  const titleLine = nameEn && nameEn !== nameHe ? `${nameHe} (${nameEn})` : nameHe || nameEn;

  const lines = [`• ${titleLine} [slug: ${person.slug}, URL: /encyclopedia/person/${person.slug}]`];

  const titles = (person.titles || []).map((t) => pickLoc(t, lang)).filter(Boolean);
  if (titles.length) lines.push(`  Titles: ${titles.join(', ')}`);

  const roles = (person.roles || []).map((r) => pickLoc(r, lang)).filter(Boolean);
  if (roles.length) lines.push(`  Roles: ${roles.join(', ')}`);

  const life = formatYears(person.life);
  if (life) lines.push(`  Traditional Years (AM / לבריאת העולם): ${life}`);

  const period = pickLoc(person.period, lang);
  if (period) lines.push(`  Period: ${period}`);

  if (Array.isArray(person.offices) && person.offices.length) {
    const officeStrs = person.offices
      .map((o) => {
        const lbl = pickLoc(o.label, lang);
        if (!lbl) return '';
        const yrs = formatYears(o);
        const before = (o.before || []).map((b) => pickLoc(b.name, lang)).filter(Boolean);
        const after = (o.after || []).map((a) => pickLoc(a.name, lang)).filter(Boolean);
        const parts = [lbl + (yrs ? ` (${yrs})` : '')];
        if (before.length) parts.push(`preceded by: ${before.join(', ')}`);
        if (after.length) parts.push(`succeeded by: ${after.join(', ')}`);
        return parts.join('; ');
      })
      .filter(Boolean);
    if (officeStrs.length) lines.push(`  Offices: ${officeStrs.join(' | ')}`);
  }

  if (ancestors.length || categories.length) {
    const catNames = (ancestors.length ? ancestors : categories)
      .map((c) => pickLoc(c.name, lang))
      .filter(Boolean);
    if (catNames.length) lines.push(`  Categories: ${catNames.join(' > ')}`);
  }

  if (Array.isArray(person.treeSpots) && person.treeSpots.length) {
    const charts = [...new Set(person.treeSpots.map((s) => TREE_NAMES[s.tree]?.[lang === 'en' ? 'en' : 'he'] || s.tree))];
    lines.push(`  Appears on charts: ${charts.join(', ')}`);
  }

  if (Array.isArray(person.relations) && person.relations.length) {
    const isHe = lang !== 'en';
    const byType = new Map();
    for (const r of person.relations) {
      const nameStr = pickLoc(r.name, lang);
      if (!nameStr) continue;
      const suffix = `${r.muvhak ? (isHe ? ' (תלמיד מובהק)' : ' (talmid muvhak)') : ''}${r.uncertain ? ' (?)' : ''}`;
      const list = byType.get(r.type) || [];
      list.push(`${nameStr}${suffix}`);
      byType.set(r.type, list);
    }

    const teachers = byType.get('teacher') || [];
    if (teachers.length) {
      lines.push(`  ${isHe ? 'רבותיו' : 'Teachers'}: ${teachers.join(', ')}`);
    }

    const students = byType.get('student') || [];
    if (students.length) {
      lines.push(`  ${isHe ? 'תלמידים באתר' : 'Students in our archive'}: ${students.join(', ')}`);
    }

    const familyLabels = isHe
      ? {
          father: 'אב',
          mother: 'אם',
          parent: 'הורה',
          spouse: 'בן/בת זוג',
          sibling: 'אח/אחות',
          child: 'צאצא/ילד',
          ancestor: 'אב קדמון',
          descendant: 'צאצא',
        }
      : {
          father: 'father',
          mother: 'mother',
          parent: 'parent',
          spouse: 'spouse',
          sibling: 'sibling',
          child: 'child',
          ancestor: 'ancestor',
          descendant: 'descendant',
        };
    const familyParts = [];
    for (const key of ['father', 'mother', 'parent', 'spouse', 'sibling', 'child', 'ancestor', 'descendant']) {
      const items = byType.get(key);
      if (items?.length) {
        familyParts.push(`${familyLabels[key]}: ${items.join(', ')}`);
      }
    }
    if (familyParts.length) {
      lines.push(`  ${isHe ? 'בני משפחה' : 'Family'}: ${familyParts.join(' | ')}`);
    }

    const prophets = byType.get('prophet') || [];
    if (prophets.length) {
      lines.push(`  ${isHe ? 'נביאים בימיו' : 'Prophets in his days'}: ${prophets.join(', ')}`);
    }
    const kings = byType.get('king') || [];
    if (kings.length) {
      lines.push(`  ${isHe ? 'מלכים בימיו' : 'Kings in his days'}: ${kings.join(', ')}`);
    }
    const plugta = byType.get('plugta') || [];
    if (plugta.length) {
      lines.push(`  ${isHe ? 'בני פלוגתא' : 'Study partners / Disputants'}: ${plugta.join(', ')}`);
    }
    const related = byType.get('related') || [];
    if (related.length) {
      lines.push(
        `  ${isHe ? 'ערכים קשורים באתר (כולל חיבורים/מאורעות)' : 'Related entries in our archive (incl. works/events)'}: ${related.join(', ')}`
      );
    }
  }

  const sources = (lang === 'en' && person.sourcesEn?.length ? person.sourcesEn : person.sources) || [];
  if (sources.length) {
    lines.push(`  Cited sources in archive: ${sources.slice(0, 10).join('; ')}`);
  }

  const body =
    pickLoc(person.content, lang) ||
    pickLoc(person.summary, lang) ||
    pickLoc(person.autoSummary, lang);
  if (body) {
    lines.push(`  Article text: ${truncateText(body, detailed ? 2200 : 850)}`);
  }

  return lines.join('\n');
}

// --- Retrieval Pipeline ---
async function loadPageContextEntity(pageContext, lang) {
  if (!pageContext?.slug || mongoose.connection.readyState !== 1) return null;

  const slug = String(pageContext.slug).toLowerCase().trim();
  if (!/^[a-z0-9-]+$/.test(slug)) return null;

  if (pageContext.type === 'person') {
    const person = await Person.findOne({ slug, published: true }).lean();
    if (!person) return null;

    const [categoryDocs, ancestors, relations, offices] = await Promise.all([
      Category.find({ _id: { $in: person.categories } }).select('slug name').lean(),
      ancestorChain(person.categories[0]),
      resolveRelations(person),
      resolveOffices(person),
    ]);

    const enriched = { ...person, relations, offices };
    return {
      type: 'person',
      person: enriched,
      contextBlock: formatPersonRecord(enriched, {
        lang,
        categories: categoryDocs,
        ancestors,
        detailed: true,
      }),
      sourceChip: {
        label: pickLoc(person.name, lang),
        type: 'study-guide',
        url: `/encyclopedia/person/${person.slug}`,
        excerpt: truncateText(pickLoc(person.summary, lang) || pickLoc(person.autoSummary, lang), 140),
      },
    };
  }

  if (pageContext.type === 'category') {
    const category = await Category.findOne({ slug }).lean();
    if (!category) return null;

    const [ancestors, children, people] = await Promise.all([
      ancestorChain(category.parent),
      Category.find({ parent: category._id }).select('slug name').sort({ order: 1 }).limit(12).lean(),
      Person.find({ categories: category._id, published: true })
        .select('slug name life period summary autoSummary')
        .sort({ order: 1 })
        .limit(15)
        .lean(),
    ]);

    const lines = [
      `• Category: ${pickLoc(category.name, lang)} [URL: /encyclopedia/${category.slug}]`,
    ];
    if (ancestors.length) {
      lines.push(`  Path: ${ancestors.map((a) => pickLoc(a.name, lang)).join(' > ')}`);
    }
    const desc = pickLoc(category.description, lang);
    if (desc) lines.push(`  Description: ${truncateText(desc, 500)}`);
    if (children.length) {
      lines.push(`  Subcategories: ${children.map((c) => pickLoc(c.name, lang)).join(', ')}`);
    }
    if (people.length) {
      lines.push(
        `  Figures in this category: ${people
          .map((p) => {
            const yrs = formatYears(p.life);
            return `${pickLoc(p.name, lang)}${yrs ? ` (${yrs})` : ''}`;
          })
          .join(', ')}`
      );
    }

    return {
      type: 'category',
      category,
      contextBlock: lines.join('\n'),
      sourceChip: {
        label: pickLoc(category.name, lang),
        type: 'study-guide',
        url: `/encyclopedia/${category.slug}`,
        excerpt: truncateText(desc, 140),
      },
    };
  }

  return null;
}

async function searchArchive(terms, { lang = 'he', excludeSlug = '' } = {}) {
  if (!terms.length || mongoose.connection.readyState !== 1) {
    return { people: [], categories: [], facts: [] };
  }

  const activeTerms = terms.slice(0, 8);
  const wholeWordRegexes = activeTerms.map((t) => buildWholeWordRegex(t));

  // Strictly match whole words on structured fields (NO loose substring matching across long HTML content)
  const personOr = [];
  for (const re of wholeWordRegexes) {
    personOr.push(
      { 'name.he': re },
      { 'name.en': re },
      { 'titles.he': re },
      { 'titles.en': re },
      { 'roles.he': re },
      { 'roles.en': re },
      { 'summary.he': re },
      { 'summary.en': re }
    );
  }

  const catOr = [];
  for (const re of wholeWordRegexes) {
    catOr.push(
      { 'name.he': re },
      { 'name.en': re },
      { slug: re },
      { 'description.he': re },
      { 'description.en': re }
    );
  }

  const factOr = [];
  for (const re of wholeWordRegexes) {
    factOr.push(
      { 'title.he': re },
      { 'title.en': re },
      { 'text.he': re },
      { 'text.en': re },
      { relatedTerms: re }
    );
  }

  const [rawPeople, rawCategories, rawFacts] = await Promise.all([
    Person.find({
      published: true,
      ...(excludeSlug ? { slug: { $ne: excludeSlug } } : {}),
      $or: personOr,
    })
      .select('slug name titles roles life offices period summary autoSummary content relations sources sourcesEn treeSpots')
      .limit(24)
      .lean(),
    Category.find({
      ...(excludeSlug ? { slug: { $ne: excludeSlug } } : {}),
      $or: catOr,
    })
      .select('slug name description')
      .limit(12)
      .lean(),
    ChaimFact.find({ active: true, $or: factOr }).limit(6).lean(),
  ]);

  // 1. Score Categories — prioritize exact/whole-word name matches (e.g., סבוראים, אמוראים, גאונים)
  const matchedEraTerms = new Set();
  const scoredCategories = rawCategories.map((c) => {
    const nameHe = (c.name?.he || '').trim();
    const nameEn = (c.name?.en || '').trim();
    const desc = `${c.description?.he || ''} ${c.description?.en || ''}`;
    let score = 0;

    for (let i = 0; i < activeTerms.length; i += 1) {
      const term = activeTerms[i];
      const re = wholeWordRegexes[i];
      const tl = term.toLowerCase();
      if (nameHe.toLowerCase() === tl || nameEn.toLowerCase() === tl || c.slug === tl) {
        score += 130;
        matchedEraTerms.add(tl);
      } else if (re.test(nameHe) || re.test(nameEn)) {
        score += 80;
        matchedEraTerms.add(tl);
      } else if (re.test(desc)) {
        score += 18;
      }
    }
    return { category: c, score };
  });

  scoredCategories.sort((a, b) => b.score - a.score);
  const topCategories = scoredCategories
    .filter((x) => x.score >= 60)
    .slice(0, 3)
    .map((x) => x.category);

  // Enrich top matched era/group categories with sample key figures from that category
  const enrichedCategories = await Promise.all(
    topCategories.map(async (cat) => {
      const samplePeople = await Person.find({ categories: cat._id, published: true })
        .select('slug name life summary')
        .sort({ order: 1 })
        .limit(8)
        .lean()
        .catch(() => []);
      return { ...cat, samplePeople };
    })
  );

  // 2. Score People strictly — require whole-word name/title match; drop weak incidental single-word hits
  const scoredPeople = rawPeople.map((p) => {
    const nameHe = (p.name?.he || '').trim();
    const nameEn = (p.name?.en || '').trim();
    const titlesText = (p.titles || []).map((t) => `${t.he || ''} ${t.en || ''}`).join(' ');
    const rolesText = (p.roles || []).map((r) => `${r.he || ''} ${r.en || ''}`).join(' ');
    const summaryText = `${p.summary?.he || ''} ${p.summary?.en || ''}`;

    let score = 0;
    for (let i = 0; i < activeTerms.length; i += 1) {
      const term = activeTerms[i];
      const re = wholeWordRegexes[i];
      const tl = term.toLowerCase();
      const isPhrase = term.includes(' ');
      const isEraWord = matchedEraTerms.has(tl);

      if (nameHe.toLowerCase() === tl || nameEn.toLowerCase() === tl) {
        score += 130;
      } else if (re.test(nameHe) || re.test(nameEn)) {
        // Don't let an era label like "(סבורא)" alone pull a random individual when the user asked about the era
        score += isEraWord ? 20 : isPhrase ? 105 : 85;
      } else if (re.test(titlesText) || re.test(rolesText)) {
        score += isEraWord ? 10 : 30;
      } else if (re.test(summaryText)) {
        score += isEraWord ? 6 : 15;
      }
    }
    return { person: p, score };
  });

  scoredPeople.sort((a, b) => b.score - a.score);
  const topPeopleRaw = scoredPeople
    .filter((x) => x.score >= 50)
    .slice(0, 4)
    .map((x) => x.person);

  // Fully populate/resolve relations (including reverse lookups like students/children), offices, and categories
  // for the top 2 matched figures so Chaim has the exact same complete data displayed on Study Guide pages
  const topPeople = await Promise.all(
    topPeopleRaw.map(async (p, idx) => {
      if (idx >= 2) return p;
      const [categoryDocs, relations, offices] = await Promise.all([
        Array.isArray(p.categories) && p.categories.length
          ? Category.find({ _id: { $in: p.categories } }).select('slug name').lean().catch(() => [])
          : Promise.resolve([]),
        resolveRelations(p).catch(() => p.relations || []),
        resolveOffices(p).catch(() => p.offices || []),
      ]);
      return {
        ...p,
        relations,
        offices,
        _resolvedCategories: categoryDocs,
        _detailed: idx === 0,
      };
    })
  );

  return {
    people: topPeople,
    categories: enrichedCategories,
    facts: rawFacts.slice(0, 3),
    lang,
  };
}

// --- Gemini API Call ---
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function isTimeoutError(err) {
  return Boolean(
    err &&
      (err.isTimeout ||
        err.name === 'TimeoutError' ||
        err.name === 'AbortError' ||
        /timeout|aborted/i.test(String(err.message || '')))
  );
}

function resolveModelChain() {
  const primary = String(process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim();
  const listRaw = String(process.env.GEMINI_FALLBACK_MODELS || '').trim();
  const singleFallback = String(process.env.GEMINI_FALLBACK_MODEL || '').trim();

  const configuredFallbacks = [
    ...listRaw.split(',').map((m) => m.trim()),
    singleFallback,
  ].filter(Boolean);

  // If no explicit fallback env vars are configured, fall back across verified fast models automatically
  const fallbacks = configuredFallbacks.length > 0 ? configuredFallbacks : DEFAULT_FALLBACK_CHAIN;
  const candidates = [primary, ...fallbacks].filter(Boolean);

  const chain = [];
  const seen = new Set();
  for (const m of candidates) {
    if (!seen.has(m)) {
      seen.add(m);
      chain.push(m);
    }
  }
  return chain;
}

function isTransientGeminiError(err) {
  return Boolean(
    err &&
      (err.status === 503 ||
        err.status === 429 ||
        isTimeoutError(err) ||
        err.isEmptyMaxTokens ||
        err.isForeignScript)
  );
}

function isThinkingConfigRejection(err) {
  return Boolean(
    err &&
      err.status === 400 &&
      /thinking|thinkingConfig|thinkingBudget|thinkingLevel/i.test(String(err.detail || err.message || ''))
  );
}

async function invokeGeminiOnce({
  apiKey,
  model,
  lang = 'he',
  systemInstruction,
  history,
  userPrompt,
  timeoutMs = GEMINI_FALLBACK_TIMEOUT_MS,
  useThinkingConfig = !modelsWithoutThinkingConfig.has(model),
}) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const contents = [];
  for (const turn of history) {
    contents.push({
      role: turn.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: turn.text }],
    });
  }
  contents.push({
    role: 'user',
    parts: [{ text: userPrompt }],
  });

  const generationConfig = {
    temperature: 0.35,
    maxOutputTokens: GEMINI_MAX_OUTPUT_TOKENS,
    responseMimeType: 'application/json',
    responseSchema: {
      type: 'OBJECT',
      properties: {
        answer: { type: 'STRING' },
        pose: {
          type: 'STRING',
          enum: ['wave', 'didYouKnow', 'thinking', 'excited', 'pointing', 'scroll'],
        },
        grounded: { type: 'BOOLEAN' },
        usedSourceIds: {
          type: 'ARRAY',
          items: { type: 'STRING' },
        },
      },
      required: ['answer', 'pose', 'grounded', 'usedSourceIds'],
    },
  };

  if (useThinkingConfig) {
    generationConfig.thinkingConfig = { thinkingBudget: GEMINI_THINKING_BUDGET };
  }

  const body = {
    systemInstruction: {
      parts: [{ text: systemInstruction }],
    },
    contents,
    generationConfig,
  };

  let res;
  try {
    res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (networkErr) {
    const err = new Error(`Gemini network error: ${networkErr.message}`);
    err.model = model;
    err.isTimeout = isTimeoutError(networkErr);
    err.detail = String(networkErr.message || '').trim().slice(0, 400);
    throw err;
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    const trimmedBody = errText.replace(/\s+/g, ' ').trim().slice(0, 500);
    const err = new Error(`Gemini API HTTP ${res.status}`);
    err.status = res.status;
    err.model = model;
    err.detail = trimmedBody;
    throw err;
  }

  const json = await res.json();
  const rawText =
    json?.candidates?.[0]?.content?.parts
      ?.filter((p) => !p?.thought)
      .map((p) => p?.text || '')
      .join('')
      .trim() || '';

  if (!rawText) {
    const finishReason = json?.candidates?.[0]?.finishReason || 'UNKNOWN';
    const err = new Error(`Empty response from Gemini (finishReason=${finishReason})`);
    err.model = model;
    err.isEmptyMaxTokens = finishReason === 'MAX_TOKENS';
    err.detail = JSON.stringify(json?.usageMetadata || {}).slice(0, 300);
    throw err;
  }

  let parsedResult = {
    answer: cleanLeakedSourceTags(rawText),
    pose: 'didYouKnow',
    grounded: true,
    usedSourceIds: [],
  };

  try {
    const cleaned = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed.answer === 'string' && parsed.answer.trim()) {
      const usedSourceIds = Array.isArray(parsed.usedSourceIds)
        ? parsed.usedSourceIds
            .map((id) => String(id || '').replace(/[[\]\s]/g, '').toUpperCase())
            .filter(Boolean)
        : [];
      parsedResult = {
        answer: cleanLeakedSourceTags(parsed.answer),
        pose: VALID_POSES.has(parsed.pose) ? parsed.pose : 'didYouKnow',
        grounded: parsed.grounded !== false,
        usedSourceIds,
      };
    }
  } catch {
    // Fallback if model returned plain text
  }

  // Server-side Unicode guard: reject foreign-script glitches (Arabic/Cyrillic/CJK) in Hebrew answers
  if (lang === 'he' && FOREIGN_SCRIPT_RE.test(parsedResult.answer)) {
    const badSample = parsedResult.answer.match(FOREIGN_SCRIPT_RE)?.[0] || '';
    console.warn(
      `[chaim-chat] Foreign script character "${badSample}" detected in Hebrew answer (model=${model}); retrying/falling back.`
    );
    const err = new Error('Foreign script detected in Hebrew answer');
    err.model = model;
    err.isForeignScript = true;
    err.detail = `Matched foreign character "${badSample}"`;
    throw err;
  }

  return parsedResult;
}

async function invokeModelSafely(params) {
  try {
    return await invokeGeminiOnce(params);
  } catch (err) {
    // If a model rejects thinkingConfig with HTTP 400, remember it and retry once without thinkingConfig
    if (params.useThinkingConfig !== false && isThinkingConfigRejection(err)) {
      modelsWithoutThinkingConfig.add(params.model);
      console.warn(`[chaim-chat] Model ${params.model} rejected thinkingConfig; retrying without it.`);
      return invokeGeminiOnce({ ...params, useThinkingConfig: false });
    }
    throw err;
  }
}

function logGeminiAttemptError(attemptLabel, err) {
  const statusPart = err.status ? `HTTP ${err.status}` : err.isTimeout ? 'TIMEOUT' : 'NETWORK';
  const detailPart = err.detail ? ` | body=${err.detail}` : '';
  console.error(
    `[chaim-chat] Gemini ${attemptLabel} failed (model=${err.model || 'unknown'}, ${statusPart}): ${err.message}${detailPart}`
  );
}

async function callGemini({ apiKey, modelChain, lang, systemInstruction, history, userPrompt }) {
  const chain = Array.isArray(modelChain) && modelChain.length ? modelChain : [DEFAULT_GEMINI_MODEL];
  let lastErr;
  let allTransient = true;

  // Pass 1: try each configured model in order (primary uses 12s timeout, fallbacks 15s)
  for (let i = 0; i < chain.length; i += 1) {
    const model = chain[i];
    const isPrimary = i === 0;
    const timeoutMs =
      isPrimary && chain.length > 1 ? GEMINI_PRIMARY_TIMEOUT_MS : GEMINI_FALLBACK_TIMEOUT_MS;

    if (!isPrimary) {
      console.warn(
        `[chaim-chat] Falling back to ${model} (step ${i + 1}/${chain.length}) after ${lastErr?.status || (lastErr?.isForeignScript ? 'foreign-script' : 'timeout')}`
      );
    }

    try {
      return await invokeModelSafely({
        apiKey,
        model,
        lang,
        systemInstruction,
        history,
        userPrompt,
        timeoutMs,
      });
    } catch (err) {
      lastErr = err;
      logGeminiAttemptError(isPrimary ? 'primary' : `fallback-${i}`, err);
      if (!isTransientGeminiError(err)) {
        allTransient = false;
        break;
      }
    }
  }

  // Final retry on the fastest/primary model after ~1200ms if Pass 1 failed solely with transient 503/429/timeout/foreign-script
  if (allTransient && isTransientGeminiError(lastErr)) {
    await sleep(GEMINI_FINAL_RETRY_DELAY_MS);
    try {
      return await invokeModelSafely({
        apiKey,
        model: chain[0],
        lang,
        systemInstruction,
        history,
        userPrompt,
        timeoutMs: GEMINI_PRIMARY_TIMEOUT_MS,
      });
    } catch (err) {
      lastErr = err;
      logGeminiAttemptError('final-retry', err);
    }
  }

  throw lastErr;
}

// --- Sanitization ---
function sanitizePageContext(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const route = typeof raw.route === 'string' ? raw.route.slice(0, 120) : '';
  let type = raw.type === 'person' || raw.type === 'category' ? raw.type : null;
  let slug = typeof raw.slug === 'string' ? raw.slug.toLowerCase().trim().slice(0, 80) : '';
  const name = typeof raw.name === 'string' ? raw.name.trim().slice(0, 100) : '';

  // Infer type/slug from route if not explicitly provided
  if ((!type || !slug) && route) {
    const personMatch = route.match(/^\/encyclopedia\/person\/([a-z0-9-]+)$/i);
    const catMatch = route.match(/^\/encyclopedia\/([a-z0-9-]+)$/i);
    if (personMatch) {
      type = 'person';
      slug = personMatch[1].toLowerCase();
    } else if (catMatch && catMatch[1].toLowerCase() !== 'person') {
      type = 'category';
      slug = catMatch[1].toLowerCase();
    }
  }

  return { route, type, slug, name };
}

function sanitizeHistory(raw) {
  if (!Array.isArray(raw)) return [];
  const cleaned = [];
  for (const item of raw.slice(-MAX_HISTORY_TURNS)) {
    if (!item || typeof item !== 'object') continue;
    const role = item.role === 'assistant' || item.role === 'model' ? 'assistant' : item.role === 'user' ? 'user' : null;
    const text = typeof item.text === 'string' ? item.text.trim().slice(0, 420) : '';
    if (!role || !text) continue;
    // Drop leading assistant turns so history always starts with 'user'
    if (cleaned.length === 0 && role !== 'user') continue;
    // Enforce strict user/assistant alternation (replace consecutive same-role entries)
    if (cleaned.length > 0 && cleaned[cleaned.length - 1].role === role) {
      cleaned[cleaned.length - 1] = { role, text };
      continue;
    }
    cleaned.push({ role, text });
  }
  // Ensure history ends on 'assistant' because the new question is appended as 'user'
  if (cleaned.length > 0 && cleaned[cleaned.length - 1].role === 'user') {
    cleaned.pop();
  }
  return cleaned;
}

// --- Main Endpoint: POST /api/chaim-chat ---
router.post('/', async (req, res) => {
  const lang = req.body?.lang === 'en' ? 'en' : 'he';
  const isHe = lang === 'he';

  const apiKey = String(process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(503).json({
      code: 'UNCONFIGURED',
      message: isHe
        ? 'השיחה עם חיים אינה מופעלת כרגע. אפשר בינתיים לעיין בלומדות האילן.'
        : 'Chat with Chaim is temporarily unavailable. Feel free to explore the Study Guide in the meantime.',
    });
  }

  const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (!rawMessage) {
    return res.status(400).json({
      code: 'EMPTY_MESSAGE',
      message: isHe ? 'אנא כתבו שאלה לחיים.' : 'Please write a question for Chaim.',
    });
  }
  const message = rawMessage.slice(0, MAX_MESSAGE_LEN);
  const outfit = resolveOutfit(req.body?.outfit);
  const pageContext = sanitizePageContext(req.body?.pageContext);
  const history = sanitizeHistory(req.body?.history);

  // Check response cache before counting against rate limit for identical fresh queries
  const normalizedMsg = message.toLowerCase().replace(/\s+/g, ' ');
  const cacheKey = `${lang}|${outfit}|${pageContext?.type || ''}|${pageContext?.slug || ''}|${normalizedMsg}`;
  if (history.length === 0) {
    const cached = responseCache.get(cacheKey);
    if (cached && Date.now() - cached.ts < RESPONSE_CACHE_TTL_MS) {
      return res.json(cached.payload);
    }
  }

  // Enforce per-IP hourly limit & global daily safety cap
  const ip = getClientIp(req);
  const limitStatus = checkAndConsumeRateLimit(ip);
  if (!limitStatus.allowed) {
    const isDaily = limitStatus.code === 'DAILY_CAP';
    return res.status(429).json({
      code: limitStatus.code,
      message: isHe
        ? isDaily
          ? 'חיים שוחח היום עם הרבה מבקרים ונח קצת עד מחר. בינתיים אפשר להעמיק בלומדות האילן.'
          : 'שאלת הרבה שאלות בזמן קצר — בוא ניקח הפסקה קטנה ונמשיך בעוד כשעה.'
        : isDaily
          ? 'Chaim has chatted with many visitors today and is taking a rest until tomorrow. Meanwhile, feel free to explore the Study Guide.'
          : 'You have asked quite a few questions recently — let us take a short breather and continue in about an hour.',
    });
  }

  const { terms, meaningful, sefariaQuery, carriedOver } = resolveSearchWithFollowUp(
    message,
    history,
    pageContext
  );
  const preferTalmud = PREFER_TALMUD_RE.test(message);
  const pureSiteQuestion =
    !carriedOver &&
    isPureSiteQuestion(message, {
      meaningfulTerms: meaningful,
      hasEntityContext: Boolean(pageContext?.slug),
    });

  // Retrieve Priority #1 (MongoDB) and Priority #2 (Sefaria) in parallel
  // For pure site-overview/navigation questions, rely on chaimSiteContext and skip Sefaria & fuzzy figure lookups
  const [pageEntity, archiveMatches, sefariaHits] = await Promise.all([
    loadPageContextEntity(pageContext, lang).catch(() => null),
    pureSiteQuestion || terms.length === 0
      ? Promise.resolve({ people: [], categories: [], facts: [] })
      : searchArchive(terms, { lang, excludeSlug: pageContext?.slug || '' }).catch(() => ({
          people: [],
          categories: [],
          facts: [],
        })),
    pureSiteQuestion || !sefariaQuery
      ? Promise.resolve([])
      : searchSefariaClassic(sefariaQuery, { lang, limit: 4, preferTalmud }).catch(() => []),
  ]);

  const matchedSitePages = matchSitePages(message);

  // Number every candidate source snippet ([S0], [S1], ...) and map IDs -> verified server-built chips
  const sourceRegistry = new Map();
  const urlToSourceId = new Map();
  let sourceSeq = 0;

  const registerSource = (chip) => {
    if (!chip || !chip.url) return null;
    if (urlToSourceId.has(chip.url)) {
      return urlToSourceId.get(chip.url);
    }
    const id = `S${sourceSeq++}`;
    sourceRegistry.set(id, chip);
    urlToSourceId.set(chip.url, id);
    return id;
  };

  // Assemble grounded prompt context strictly in priority order with [S#] source IDs
  const contextSections = [];

  if (pageEntity?.contextBlock) {
    const id = registerSource(pageEntity.sourceChip);
    contextSections.push(
      `=== PRIORITY #1A: CURRENT PAGE IN STUDY GUIDE (לומדות האילן) ===\n[${id}] ${pageEntity.contextBlock}`
    );
  }

  if (archiveMatches.people.length || archiveMatches.categories.length || archiveMatches.facts.length) {
    const archiveLines = [];
    for (const p of archiveMatches.people) {
      const id = registerSource({
        label: pickLoc(p.name, lang),
        type: 'study-guide',
        url: `/encyclopedia/person/${p.slug}`,
        excerpt: truncateText(pickLoc(p.summary, lang) || pickLoc(p.autoSummary, lang), 140),
      });
      archiveLines.push(
        `[${id}] ${formatPersonRecord(p, {
          lang,
          categories: p._resolvedCategories || [],
          detailed: Boolean(p._detailed),
        })}`
      );
    }
    for (const c of archiveMatches.categories) {
      const id = registerSource({
        label: pickLoc(c.name, lang),
        type: 'study-guide',
        url: `/encyclopedia/${c.slug}`,
        excerpt: truncateText(pickLoc(c.description, lang), 140),
      });
      const desc = truncateText(pickLoc(c.description, lang), 260);
      const sampleNames = (c.samplePeople || [])
        .map((sp) => {
          const spName = pickLoc(sp.name, lang);
          const yrs = formatYears(sp.life);
          return yrs ? `${spName} (${yrs})` : spName;
        })
        .filter(Boolean);
      const sampleLine = sampleNames.length ? ` | Key figures in archive: ${sampleNames.join(', ')}` : '';
      archiveLines.push(
        `[${id}] • Era / Category: ${pickLoc(c.name, lang)} [URL: /encyclopedia/${c.slug}]${desc ? ` — ${desc}` : ''}${sampleLine}`
      );
    }
    for (const f of archiveMatches.facts) {
      const factSlug = String(f.relatedSlug || '').trim().toLowerCase();
      const factUrl = factSlug
        ? f.relatedType === 'category'
          ? `/encyclopedia/${factSlug}`
          : `/encyclopedia/person/${factSlug}`
        : null;
      const id = factUrl
        ? registerSource({
            label: pickLoc(f.title, lang),
            type: 'study-guide',
            url: factUrl,
            excerpt: truncateText(pickLoc(f.text, lang), 140),
          })
        : null;
      archiveLines.push(
        `${id ? `[${id}] ` : ''}• Did You Know Fact: ${pickLoc(f.title, lang)} — ${pickLoc(f.text, lang)}`
      );
    }
    contextSections.push(
      `=== PRIORITY #1B: TZOFIA STUDY GUIDE & ARCHIVE MATCHES ===\n${archiveLines.join('\n')}`
    );
  }

  // Register matched Tzofia site pages (or default /tree when answering a pure site question without specific match)
  const sitePagesToRegister =
    matchedSitePages.length > 0
      ? matchedSitePages.slice(0, 3)
      : pureSiteQuestion
        ? [{ url: '/tree', label: { he: 'אילנות היוחסין שלנו', en: 'Our Family Trees' } }]
        : [];
  const sitePageTags = sitePagesToRegister.map((sitePage) => {
    const id = registerSource({
      label: sitePage.label[isHe ? 'he' : 'en'],
      type: 'site',
      url: sitePage.url,
      excerpt: '',
    });
    return `[${id}] ${sitePage.label[isHe ? 'he' : 'en']} (${sitePage.url})`;
  });

  contextSections.push(
    [
      '=== PRIORITY #1C: TZOFIA WEBSITE & CHARTS ===',
      sitePageTags.length ? `Site source IDs: ${sitePageTags.join(' | ')}` : '',
      getSiteContext(lang),
    ]
      .filter(Boolean)
      .join('\n')
  );

  if (sefariaHits.length) {
    const sefariaLines = sefariaHits.map((hit) => {
      const id = registerSource({
        label: hit.label,
        type: 'sefaria',
        url: hit.url,
        excerpt: hit.excerpt,
      });
      return `[${id}] ${hit.label} (${hit.ref}) [${hit.path}]: "${hit.excerpt}"`;
    });
    contextSections.push(
      `=== PRIORITY #2: CLASSIC TORAH SOURCES (SEFARIA) ===\n${sefariaLines.join('\n')}`
    );
  }

  const pageNote = pageContext?.route
    ? `Current route: ${pageContext.route}${pageContext.name ? ` (${pageContext.name})` : ''}.`
    : '';

  const eraFocusNote =
    archiveMatches.categories.length > 0 && archiveMatches.people.length === 0
      ? `Focus: visitor asked about era/group(s): ${archiveMatches.categories
          .map((c) => pickLoc(c.name, lang))
          .filter(Boolean)
          .join(', ')}. Explain their role and transition directly using the sources.`
      : '';

  const outfitReminder = buildActiveOutfitReminder({ lang, outfit, history });
  const antiTagNote =
    lang === 'en'
      ? 'Reminder: NEVER write [S0]/[S1]/[S2] tags inside "answer"; put source IDs only in "usedSourceIds".'
      : 'תזכורת: לעולם אל תכתוב תגיות [S0]/[S1]/[S2] בתוך "answer" — שים מזהי מקורות אך ורק ב-"usedSourceIds".';

  const userPrompt = [
    outfitReminder,
    antiTagNote,
    pageNote,
    eraFocusNote,
    contextSections.join('\n\n'),
    `=== VISITOR QUESTION ===\n${message}`,
  ]
    .filter(Boolean)
    .join('\n');

  const systemInstruction = buildChaimSystemInstruction({ lang, outfit });
  const modelChain = resolveModelChain();

  try {
    let result = await callGemini({
      apiKey,
      modelChain,
      lang,
      systemInstruction,
      history,
      userPrompt,
    });

    // Hard code-level duplicate-opener & canned-preface guard
    const dupCheck = hasDuplicateOpening(result.answer, history);
    const hasCannedFiller = CANNED_FILLER_OPENER_RE.test(result.answer);
    if (dupCheck.duplicate || hasCannedFiller) {
      const badOpener = dupCheck.opener || result.answer.split(/\s+/).slice(0, 4).join(' ');
      console.warn(
        `[chaim-chat] Duplicate/canned opening detected ("${badOpener}"); retrying once with variation instruction.`
      );
      const retryNote =
        lang === 'en'
          ? `\nIMPORTANT: Your previous draft started with "${badOpener}". Rewrite the reply starting completely differently, jumping straight into answering without any filler preface.`
          : `\nחשוב: הטיוטה הקודמת פתחה במילים "${badOpener}". נסח את התשובה מחדש עם פתיחה שונה לגמרי, ישר לעניין ובלי הקדמה קבועה.`;
      try {
        result = await callGemini({
          apiKey,
          modelChain,
          lang,
          systemInstruction,
          history,
          userPrompt: `${userPrompt}${retryNote}`,
        });
      } catch {
        // Keep original result and let the fallback strip clean any redundant standalone preface
      }
      result = {
        ...result,
        answer: stripRedundantOpening(result.answer, dupCheck.opener),
      };
    }

    // Strictly filter returned sources to ONLY validated usedSourceIds reported by Gemini
    const sources = [];
    const seenUrls = new Set();
    for (const rawId of result.usedSourceIds || []) {
      const chip = sourceRegistry.get(rawId);
      if (!chip || !chip.url || seenUrls.has(chip.url)) continue;
      if (chip.type === 'sefaria' && !result.grounded) continue;
      seenUrls.add(chip.url);
      sources.push(chip);
      if (sources.length >= 5) break;
    }

    const finalPose = !result.grounded
      ? 'thinking'
      : VALID_POSES.has(result.pose)
        ? result.pose
        : sources.some((s) => s.type === 'sefaria')
          ? 'scroll'
          : 'didYouKnow';

    const payload = {
      answer: result.answer,
      pose: finalPose,
      sources,
      grounded: result.grounded,
    };

    if (history.length === 0) {
      pruneResponseCache();
      responseCache.set(cacheKey, { ts: Date.now(), payload });
    }

    return res.json(payload);
  } catch (err) {
    if (!err.model) {
      console.error('[chaim-chat] Gemini error:', err.message, err.detail ? `| body=${err.detail}` : '');
    }
    if (err.status === 429) {
      return res.status(429).json({
        code: 'UPSTREAM_RATE_LIMIT',
        message: isHe
          ? 'יש כרגע עומס קטן אצל חיים — נסו שוב בעוד דקה.'
          : 'Chaim is handling a lot of questions right now — please try again in a minute.',
      });
    }
    return res.status(502).json({
      code: 'UPSTREAM_ERROR',
      message: isHe
        ? 'לא הצלחתי לקבל תשובה כרגע. אפשר לנסות שוב בעוד רגע.'
        : 'I could not get an answer just now. Please try again in a moment.',
    });
  }
});

module.exports = router;
