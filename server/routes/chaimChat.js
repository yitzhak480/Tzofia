// POST /api/chaim-chat
// Grounded, pose-reactive AI chat for Chaim (חיים) backed by:
// Priority #1: Tzofia Art's Charts, Study Guide (MongoDB), ChaimFacts, and Site Context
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
const GEMINI_TIMEOUT_MS = 15000;
const GEMINI_RETRY_DELAY_MS = 800;
const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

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
  // Hebrew common question & function words
  'מי', 'מה', 'מתי', 'איפה', 'היכן', 'איך', 'כיצד', 'למה', 'מדוע', 'האם', 'כמה', 'איזה', 'איזו', 'אילו',
  'על', 'של', 'את', 'אל', 'עם', 'או', 'גם', 'רק', 'כל', 'זה', 'זו', 'זאת', 'אלה', 'אלו', 'כאן', 'שם',
  'הוא', 'היא', 'הם', 'הן', 'אני', 'אתה', 'אתם', 'אנחנו', 'לי', 'לך', 'לו', 'לה', 'לנו', 'שלו', 'שלה',
  'היה', 'היתה', 'הייתה', 'היו', 'יהיה', 'יש', 'אין', 'לא', 'כן', 'עוד', 'יותר', 'פחות', 'כמו', 'בין',
  'לפני', 'אחרי', 'בתוך', 'בגלל', 'כדי', 'אצל', 'עליו', 'עליה', 'עליהם', 'אותו', 'אותה', 'ממנו', 'ממנה',
  'ספר', 'תספר', 'תסביר', 'הסבר', 'בקצרה', 'בבקשה', 'תודה', 'שלום', 'היי', 'חיים', 'תוכל', 'יכול',
  'דמות', 'הדמות', 'הזה', 'הזו', 'תקופה', 'בתקופת', 'מקורות', 'מזכירים',
  // English common question & function words
  'who', 'what', 'when', 'where', 'how', 'why', 'which', 'whom', 'whose', 'does', 'did', 'do', 'is', 'are',
  'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'can', 'could', 'would', 'should', 'will',
  'the', 'a', 'an', 'and', 'or', 'but', 'of', 'in', 'on', 'at', 'to', 'for', 'from', 'with', 'about', 'by',
  'into', 'through', 'during', 'before', 'after', 'between', 'under', 'over', 'this', 'that', 'these', 'those',
  'he', 'she', 'it', 'they', 'him', 'her', 'them', 'his', 'their', 'me', 'my', 'you', 'your', 'we', 'our',
  'tell', 'explain', 'please', 'thanks', 'hello', 'hi', 'chaim', 'briefly', 'more', 'figure', 'person',
  'sources', 'mention', 'around', 'key', 'figures',
]);

const HEBREW_PREFIX_RE = /^[הובכלמש]/;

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
    if (STOP_WORDS.has(lower)) continue;
    if (isHe && token.length < 2) continue;
    if (!isHe && token.length < 3) continue;
    meaningful.push(token);
  }

  const phrases = [];
  // Bigrams from consecutive meaningful words (great for "דוד המלך", "רבי עקיבא", "King David")
  for (let i = 0; i < meaningful.length - 1 && phrases.length < 4; i += 1) {
    phrases.push(`${meaningful[i]} ${meaningful[i + 1]}`);
  }

  const keywords = new Set();
  for (const p of phrases) keywords.add(p);
  for (const tok of meaningful) {
    keywords.add(tok);
    // Add Hebrew stem without single-letter prefix (e.g., "לדוד" -> "דוד", "המלכים" -> "מלכים")
    if (/[\u0590-\u05FF]/.test(tok) && tok.length >= 4 && HEBREW_PREFIX_RE.test(tok)) {
      const stripped = tok.slice(1);
      if (!STOP_WORDS.has(stripped) && stripped.length >= 3) {
        keywords.add(stripped);
      }
    }
  }

  // If the user is asking on a Study Guide page, include the current figure/category name
  if (pageContext?.name) {
    keywords.add(pageContext.name);
  }

  const terms = Array.from(keywords).slice(0, 8);
  const sefariaQuery =
    phrases[0] ||
    (meaningful.length > 0 ? meaningful.slice(0, 3).join(' ') : '') ||
    (pageContext?.name ? String(pageContext.name) : '');

  return { terms, sefariaQuery: sefariaQuery.trim() };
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
    const rels = person.relations
      .slice(0, detailed ? 18 : 8)
      .map((r) => `${r.type}: ${pickLoc(r.name, lang)}${r.muvhak ? ' (talmid muvhak)' : ''}${r.uncertain ? ' (?)' : ''}`)
      .filter((s) => !s.endsWith(': '));
    if (rels.length) lines.push(`  Connections: ${rels.join('; ')}`);
  }

  const sources = (lang === 'en' && person.sourcesEn?.length ? person.sourcesEn : person.sources) || [];
  if (sources.length) {
    lines.push(`  Cited sources in archive: ${sources.slice(0, 8).join('; ')}`);
  }

  const body =
    pickLoc(person.content, lang) ||
    pickLoc(person.summary, lang) ||
    pickLoc(person.autoSummary, lang);
  if (body) {
    lines.push(`  Article text: ${truncateText(body, detailed ? 1800 : 650)}`);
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

  const regexes = terms.slice(0, 6).map((t) => new RegExp(escapeRegex(t), 'i'));

  const personOr = [];
  for (const re of regexes) {
    personOr.push(
      { 'name.he': re },
      { 'name.en': re },
      { 'titles.he': re },
      { 'roles.he': re },
      { 'summary.he': re },
      { 'content.he': re },
      { 'content.en': re }
    );
  }

  const catOr = [];
  for (const re of regexes) {
    catOr.push({ 'name.he': re }, { 'name.en': re }, { 'description.he': re }, { 'description.en': re });
  }

  const factOr = [];
  for (const re of regexes) {
    factOr.push({ 'title.he': re }, { 'title.en': re }, { 'text.he': re }, { 'text.en': re }, { relatedTerms: re });
  }

  const [rawPeople, rawCategories, rawFacts] = await Promise.all([
    Person.find({
      published: true,
      ...(excludeSlug ? { slug: { $ne: excludeSlug } } : {}),
      $or: personOr,
    })
      .select('slug name titles roles life offices period summary autoSummary content relations sources sourcesEn treeSpots')
      .limit(18)
      .lean(),
    Category.find({
      ...(excludeSlug ? { slug: { $ne: excludeSlug } } : {}),
      $or: catOr,
    })
      .select('slug name description')
      .limit(6)
      .lean(),
    ChaimFact.find({ active: true, $or: factOr }).limit(5).lean(),
  ]);

  // Rank people so direct name matches beat body-only mentions
  const scoredPeople = rawPeople.map((p) => {
    const nameHe = (p.name?.he || '').toLowerCase();
    const nameEn = (p.name?.en || '').toLowerCase();
    const summary = `${p.summary?.he || ''} ${p.summary?.en || ''}`.toLowerCase();
    let score = 0;
    for (const term of terms) {
      const t = term.toLowerCase();
      if (nameHe === t || nameEn === t) score += 100;
      else if (nameHe.includes(t) || nameEn.includes(t)) score += 45;
      else if (summary.includes(t)) score += 12;
      else score += 4;
    }
    return { person: p, score };
  });

  scoredPeople.sort((a, b) => b.score - a.score);

  return {
    people: scoredPeople.slice(0, 4).map((x) => x.person),
    categories: rawCategories.slice(0, 3),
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

async function invokeGeminiOnce({ apiKey, model, systemInstruction, history, userPrompt }) {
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

  const body = {
    systemInstruction: {
      parts: [{ text: systemInstruction }],
    },
    contents,
    generationConfig: {
      temperature: 0.35,
      maxOutputTokens: 2048,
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
        },
        required: ['answer', 'pose', 'grounded'],
      },
    },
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
      signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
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
    err.detail = JSON.stringify(json?.usageMetadata || {}).slice(0, 300);
    throw err;
  }

  try {
    const cleaned = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed.answer === 'string' && parsed.answer.trim()) {
      return {
        answer: parsed.answer.trim(),
        pose: VALID_POSES.has(parsed.pose) ? parsed.pose : 'didYouKnow',
        grounded: parsed.grounded !== false,
      };
    }
  } catch {
    // Fallback if model returned plain text
  }

  return {
    answer: rawText,
    pose: 'didYouKnow',
    grounded: true,
  };
}

function logGeminiAttemptError(attemptLabel, err) {
  const statusPart = err.status ? `HTTP ${err.status}` : err.isTimeout ? 'TIMEOUT' : 'NETWORK';
  const detailPart = err.detail ? ` | body=${err.detail}` : '';
  console.error(
    `[chaim-chat] Gemini ${attemptLabel} failed (model=${err.model || 'unknown'}, ${statusPart}): ${err.message}${detailPart}`
  );
}

async function callGemini({ apiKey, model, fallbackModel, systemInstruction, history, userPrompt }) {
  let lastErr;

  // Attempt 1 on primary model
  try {
    return await invokeGeminiOnce({ apiKey, model, systemInstruction, history, userPrompt });
  } catch (err) {
    lastErr = err;
    logGeminiAttemptError('attempt 1', err);
  }

  // Retry primary model once after ~800ms on HTTP 503 or network timeout
  if (lastErr.status === 503 || isTimeoutError(lastErr)) {
    await sleep(GEMINI_RETRY_DELAY_MS);
    try {
      return await invokeGeminiOnce({ apiKey, model, systemInstruction, history, userPrompt });
    } catch (err) {
      lastErr = err;
      logGeminiAttemptError('retry', err);
    }
  }

  // Optional fallback model once if primary still fails with 503, 429, or timeout
  const cleanFallback = String(fallbackModel || '').trim();
  const shouldFallback =
    cleanFallback &&
    cleanFallback !== model &&
    (lastErr.status === 503 || lastErr.status === 429 || isTimeoutError(lastErr));

  if (shouldFallback) {
    console.warn(
      `[chaim-chat] Falling back from ${model} to ${cleanFallback} after ${lastErr.status || 'timeout'}`
    );
    try {
      return await invokeGeminiOnce({
        apiKey,
        model: cleanFallback,
        systemInstruction,
        history,
        userPrompt,
      });
    } catch (err) {
      lastErr = err;
      logGeminiAttemptError('fallback', err);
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
    if (role && text) {
      cleaned.push({ role, text });
    }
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

  const { terms, sefariaQuery } = extractSearchTerms(message, pageContext);
  const skipSefaria = isPureSiteQuestion(message) && !pageContext?.slug;

  // Retrieve Priority #1 (MongoDB) and Priority #2 (Sefaria) in parallel
  const [pageEntity, archiveMatches, sefariaHits] = await Promise.all([
    loadPageContextEntity(pageContext, lang).catch(() => null),
    searchArchive(terms, { lang, excludeSlug: pageContext?.slug || '' }).catch(() => ({
      people: [],
      categories: [],
      facts: [],
    })),
    skipSefaria || !sefariaQuery
      ? Promise.resolve([])
      : searchSefariaClassic(sefariaQuery, { lang, limit: 4 }).catch(() => []),
  ]);

  const matchedSitePages = matchSitePages(message);

  // Assemble grounded prompt context strictly in priority order
  const contextSections = [];

  if (pageEntity?.contextBlock) {
    contextSections.push(
      `=== PRIORITY #1A: CURRENT PAGE IN STUDY GUIDE (לומדות האילן) ===\n${pageEntity.contextBlock}`
    );
  }

  if (archiveMatches.people.length || archiveMatches.categories.length || archiveMatches.facts.length) {
    const archiveLines = [];
    for (const p of archiveMatches.people) {
      archiveLines.push(formatPersonRecord(p, { lang, detailed: false }));
    }
    for (const c of archiveMatches.categories) {
      const desc = truncateText(pickLoc(c.description, lang), 260);
      archiveLines.push(
        `• Category: ${pickLoc(c.name, lang)} [URL: /encyclopedia/${c.slug}]${desc ? ` — ${desc}` : ''}`
      );
    }
    for (const f of archiveMatches.facts) {
      archiveLines.push(
        `• Did You Know Fact: ${pickLoc(f.title, lang)} — ${pickLoc(f.text, lang)}`
      );
    }
    contextSections.push(
      `=== PRIORITY #1B: TZOFIA STUDY GUIDE & ARCHIVE MATCHES ===\n${archiveLines.join('\n')}`
    );
  }

  contextSections.push(`=== PRIORITY #1C: TZOFIA ART WEBSITE & CHARTS ===\n${getSiteContext(lang)}`);

  if (sefariaHits.length) {
    const sefariaLines = sefariaHits.map(
      (hit, i) => `${i + 1}. ${hit.label} (${hit.ref}) [${hit.path}]: "${hit.excerpt}"`
    );
    contextSections.push(
      `=== PRIORITY #2: RETRIEVED CLASSIC TORAH SOURCES (SEFARIA) ===\n${sefariaLines.join('\n')}`
    );
  } else {
    contextSections.push(
      '=== PRIORITY #2: RETRIEVED CLASSIC TORAH SOURCES (SEFARIA) ===\n(No additional Sefaria passages retrieved for this query.)'
    );
  }

  const pageNote = pageContext?.route
    ? `Visitor is currently viewing route: ${pageContext.route}${pageContext.name ? ` (${pageContext.name})` : ''}.`
    : '';

  const userPrompt = [
    pageNote,
    contextSections.join('\n\n'),
    '',
    `=== VISITOR QUESTION ===\n${message}`,
  ]
    .filter(Boolean)
    .join('\n');

  const systemInstruction = buildChaimSystemInstruction({ lang, outfit });
  const model = String(process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim();
  const fallbackModel = String(process.env.GEMINI_FALLBACK_MODEL || '').trim();

  try {
    const result = await callGemini({
      apiKey,
      model,
      fallbackModel,
      systemInstruction,
      history,
      userPrompt,
    });

    // Build verified source chips ONLY from records actually retrieved in this pipeline
    const sources = [];
    const seenUrls = new Set();
    const pushSource = (item) => {
      if (!item || !item.url || seenUrls.has(item.url) || sources.length >= 5) return;
      seenUrls.add(item.url);
      sources.push(item);
    };

    if (pageEntity?.sourceChip) {
      pushSource(pageEntity.sourceChip);
    }

    for (const p of archiveMatches.people.slice(0, 2)) {
      pushSource({
        label: pickLoc(p.name, lang),
        type: 'study-guide',
        url: `/encyclopedia/person/${p.slug}`,
        excerpt: truncateText(pickLoc(p.summary, lang) || pickLoc(p.autoSummary, lang), 140),
      });
    }

    if (sources.length < 3) {
      for (const c of archiveMatches.categories.slice(0, 1)) {
        pushSource({
          label: pickLoc(c.name, lang),
          type: 'study-guide',
          url: `/encyclopedia/${c.slug}`,
          excerpt: truncateText(pickLoc(c.description, lang), 140),
        });
      }
    }

    for (const sitePage of matchedSitePages.slice(0, 2)) {
      pushSource({
        label: sitePage.label[isHe ? 'he' : 'en'],
        type: 'site',
        url: sitePage.url,
        excerpt: '',
      });
    }

    if (result.grounded) {
      for (const hit of sefariaHits.slice(0, 2)) {
        pushSource({
          label: hit.label,
          type: 'sefaria',
          url: hit.url,
          excerpt: hit.excerpt,
        });
      }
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
