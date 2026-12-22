// Filtered Classic Torah Sources client for the Sefaria Public API.
// Strictly excludes Modern Commentary, Reference, academic essays, and secular criticism.

const SEFARIA_SEARCH_URL = 'https://www.sefaria.org/api/search-wrapper';
const SEFARIA_USER_AGENT = 'TzofiaArt/1.0 (https://www.tzofia.art)';
const SEFARIA_TIMEOUT_MS = 4800;
const CACHE_TTL_MS = 15 * 60 * 1000;
const CACHE_MAX_ENTRIES = 200;

const sefariaCache = new Map();

// Explicitly disallowed Sefaria categories, paths, and modern/academic markers.
const DISALLOWED_PATTERNS = [
  /modern commentary/i,
  /modern works/i,
  /\breference\b/i,
  /\bessays?\b/i,
  /\bsecond temple\b/i, // Sefaria classifies Apocrypha/Pseudepigrapha under Second Temple
  /\bapocrypha\b/i,
  /\bpseudepigrapha\b/i,
  /\bbiblical criticism\b/i,
  /\bacademic\b/i,
  /\bsecular\b/i,
  /\bcontemporary\b/i,
  /\bdictionary\b/i,
  /\blexicon\b/i,
  /\bencyclopedia\b/i,
  /\bsteinsaltz\b/i,
  /\bkoren\b/i,
  /\bjps\b/i,
  /\beverett fox\b/i,
  /\bplaut\b/i,
  /\betz hayim\b/i,
  /\bthetorah\b/i,
  /\btorah\.com\b/i,
  /\blehrhaus\b/i,
  /\bmy jewish learning\b/i,
  /\bsefaria community\b/i,
  /\bsheet\b/i,
  /\benglish explanation of mishnah\b/i,
  /\bwilliam davidson\b/i,
  /\bnotes by\b/i,
  /\bbibliography\b/i,
  /\bguides\b/i,
  /\bintroductions to amoraic\b/i,
  /\bintroductions to tannaitic\b/i,
];

// Core classic Torah text top-level buckets (non-commentary primary texts).
const CORE_TORAH_BUCKETS = new Set([
  'tanakh',
  'mishnah',
  'talmud',
  'tosefta',
  'midrash',
]);

// Classic chronological & chain-of-tradition works explicitly allowed.
const CLASSIC_CHRONICLE_PATTERNS = [
  /\bseder olam\b/i,
  /סדר עולם/,
  /\bepistle of rav sherira gaon\b/i,
  /\biggeret rav sherira gaon\b/i,
  /\biggeret of rav sherira gaon\b/i,
  /איגרת רב שרירא/,
  /\bsefer hakabbalah\b/i,
  /\bseder hakabbalah\b/i,
  /ספר הקבלה/,
  /\bseder hadorot\b/i,
  /סדר הדורות/,
  /\bmishneh torah\b/i,
  /\btransmission of the oral law\b/i,
  /\bintroduction to the mishneh torah\b/i,
  /\bintroduction to the mishnah\b/i,
  /\brambam on mishnah\b/i,
  /\bpirkei avot\b/i,
  /\bavot derabbi natan\b/i,
];

// Classic Torah commentators (Rishonim & classic traditional Acharonim).
const CLASSIC_COMMENTATOR_PATTERNS = [
  /\brashi\b/i,
  /רש״י|רש"י/,
  /\btosafot\b/i,
  /תוספות/,
  /\bramban\b/i,
  /רמב״ן|רמב"ן/,
  /\bibn ezra\b/i,
  /אבן עזרא/,
  /\bradak\b/i,
  /רד״ק|רד"ק/,
  /\brashbam\b/i,
  /רשב״ם|רשב"ם/,
  /\bsforno\b/i,
  /ספורנו/,
  /\bor hachaim\b/i,
  /\bohr hachaim\b/i,
  /אור החיים/,
  /\brambam\b/i,
  /רמב״ם|רמב"ם/,
  /\bmaharsha\b/i,
  /מהרש״א|מהרש"א/,
  /\bralbag\b/i,
  /רלב״ג|רלב"ג/,
  /\babarbanel\b/i,
  /\babravanel\b/i,
  /אברבנאל/,
  /\bchizkuni\b/i,
  /חזקוני/,
  /\bbaal haturim\b/i,
  /בעל הטורים/,
  /\bkli yakar\b/i,
  /כלי יקר/,
  /\bmalbim\b/i,
  /מלבי״ם|מלבי"ם/,
  /\bmetzudat david\b/i,
  /\bmetzudat zion\b/i,
  /מצודת דוד|מצודת ציון/,
  /\bbartenura\b/i,
  /ברטנורא/,
  /\btosafot yom tov\b/i,
  /\bmeiri\b/i,
  /מאירי/,
  /\britva\b/i,
  /\brashba\b/i,
  /\bran on\b/i,
  /\brosh on\b/i,
  /\brif\b/i,
  /\bnimukei yosef\b/i,
  /\bmaharal\b/i,
  /\bvilna gaon\b/i,
  /\bgra on\b/i,
  /\bnetziv\b/i,
  /\bhaemek davar\b/i,
  /\btiferet yisrael\b/i,
  /\brabbeinu bachya\b/i,
  /\bbechor shor\b/i,
  /\bdaat zekenim\b/i,
  /\bonkelos\b/i,
  /\btargum\b/i,
  /תרגום/,
];

function stripHtml(value) {
  return String(value || '')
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

function truncate(text, max = 240) {
  const clean = stripHtml(text);
  if (clean.length <= max) return clean;
  const slice = clean.slice(0, max);
  const cut = slice.lastIndexOf(' ');
  return `${slice.slice(0, cut > max * 0.55 ? cut : max).trim()}…`;
}

/**
 * Extracts normalized, deduplicated category segments from a Sefaria hit `_source`.
 */
function extractCategorySegments(source = {}) {
  const segments = [];
  const seen = new Set();
  const push = (val) => {
    const clean = String(val || '').trim();
    const key = clean.toLowerCase();
    if (clean && !seen.has(key)) {
      seen.add(key);
      segments.push(clean);
    }
  };
  if (typeof source.path === 'string' && source.path.trim()) {
    for (const part of source.path.split('/')) push(part);
  } else if (Array.isArray(source.path)) {
    for (const part of source.path) push(part);
  }
  if (Array.isArray(source.categories)) {
    for (const c of source.categories) push(c);
  }
  return segments;
}

/**
 * Strict classic Torah source filter.
 * Returns { allowed: boolean, priority: number } where lower priority number = higher rank.
 */
function classifySefariaSource(source = {}) {
  const segments = extractCategorySegments(source);
  const pathStr = segments.join(' / ');
  const ref = String(source.ref || '').trim();
  const heRef = String(source.heRef || '').trim();
  const versionTitle = String(source.version || source.versionTitle || '').trim();

  if (!ref) return { allowed: false, priority: 99 };

  // Check denylist across path, categories, ref, and version
  const combinedMeta = `${pathStr} | ${ref} | ${heRef}`;
  for (const re of DISALLOWED_PATTERNS) {
    if (re.test(combinedMeta)) {
      return { allowed: false, priority: 99 };
    }
  }
  // Reject Steinsaltz / academic modern commentary versions
  if (/\bcommentary\b/i.test(pathStr) && /\b(steinsaltz|jps|koren|academic|modern)\b/i.test(versionTitle)) {
    return { allowed: false, priority: 99 };
  }

  // 1. Classic chronological & chain-of-tradition works (very relevant for our timelines)
  if (CLASSIC_CHRONICLE_PATTERNS.some((re) => re.test(combinedMeta))) {
    return { allowed: true, priority: 1 };
  }

  const lowerSegments = segments.map((s) => s.toLowerCase());
  const topBucket = lowerSegments[0] || '';
  const isCommentaryPath = lowerSegments.some(
    (s) => s.includes('commentary') || s.includes('rishonim') || s.includes('acharonim')
  );

  // 2. Primary Core Torah texts (Tanakh, Mishnah, Talmud, Tosefta, Midrash)
  if (CORE_TORAH_BUCKETS.has(topBucket) && !isCommentaryPath) {
    return { allowed: true, priority: 2 };
  }

  // 3. Classic Torah commentators (under Commentary / Rishonim / Acharonim or matching classic name)
  if (
    isCommentaryPath &&
    CLASSIC_COMMENTATOR_PATTERNS.some((re) => re.test(combinedMeta))
  ) {
    return { allowed: true, priority: 3 };
  }

  // 4. Direct Targum under Tanakh
  if (topBucket === 'tanakh' && lowerSegments.some((s) => s.includes('targum'))) {
    return { allowed: true, priority: 3 };
  }

  return { allowed: false, priority: 99 };
}

/**
 * Constructs a verified canonical Sefaria URL directly from Sefaria's `ref`.
 */
function buildSefariaUrl(ref) {
  const clean = String(ref || '').trim();
  if (!clean) return '';
  // Convert Sefaria ref (e.g. "II Samuel 5:4", "Sanhedrin 20b:5") to canonical URL slug ("II_Samuel.5.4")
  const normalized = clean
    .replace(/\s+(\d+[ab]?(?::\d+)*)$/, '.$1')
    .replace(/:/g, '.')
    .replace(/\s+/g, '_');
  return `https://www.sefaria.org/${encodeURIComponent(normalized).replace(/%2C/g, ',').replace(/%2F/g, '/')}`;
}

function pruneCache() {
  const now = Date.now();
  for (const [k, entry] of sefariaCache.entries()) {
    if (now - entry.ts > CACHE_TTL_MS) {
      sefariaCache.delete(k);
    }
  }
  while (sefariaCache.size > CACHE_MAX_ENTRIES) {
    const oldestKey = sefariaCache.keys().next().value;
    if (!oldestKey) break;
    sefariaCache.delete(oldestKey);
  }
}

function extractHitExcerpt(hit) {
  const hl = hit?.highlight || {};
  const candidates = [
    ...(Array.isArray(hl.naive_lemmatizer) ? hl.naive_lemmatizer : []),
    ...(Array.isArray(hl.exact) ? hl.exact : []),
  ];
  if (candidates.length > 0) {
    return truncate(candidates.join(' … '), 240);
  }
  const src = hit?._source || {};
  return truncate(src.exact || src.naive_lemmatizer || '', 240);
}

/**
 * Searches Sefaria's public text search API and returns strictly filtered classic Torah passages.
 * Gracefully returns [] on timeout or network error so chat never breaks.
 */
async function searchSefariaClassic(query, { lang = 'he', limit = 4 } = {}) {
  const cleanQuery = String(query || '').trim();
  if (cleanQuery.length < 2) return [];

  const cacheKey = `${lang}|${cleanQuery.toLowerCase()}`;
  const cached = sefariaCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.results.slice(0, limit);
  }

  const hasHebrew = /[\u0590-\u05FF]/.test(cleanQuery);
  const filters = [
    'Tanakh',
    'Mishnah',
    'Talmud',
    'Tosefta',
    'Midrash',
    'Responsa/Geonim',
    'Halakhah/Mishneh Torah/Introduction',
  ];
  const payload = {
    query: cleanQuery,
    type: 'text',
    field: hasHebrew ? 'naive_lemmatizer' : 'exact',
    slop: 10,
    size: 28,
    source_proj: true,
    filters,
    filter_fields: filters.map(() => 'path'),
  };

  try {
    const res = await fetch(SEFARIA_SEARCH_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        Accept: 'application/json',
        'User-Agent': SEFARIA_USER_AGENT,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(SEFARIA_TIMEOUT_MS),
    });

    if (!res.ok) {
      return [];
    }

    const data = await res.json();
    const rawHits = data?.hits?.hits || [];

    const seenRefs = new Set();
    const filtered = [];

    for (const hit of rawHits) {
      const src = hit?._source || {};
      const verdict = classifySefariaSource(src);
      if (!verdict.allowed) continue;

      const ref = String(src.ref || '').trim();
      const refKey = ref.toLowerCase();
      if (!ref || seenRefs.has(refKey)) continue;

      const excerpt = extractHitExcerpt(hit);
      if (!excerpt) continue;

      seenRefs.add(refKey);
      const heRef = String(src.heRef || '').trim();
      const url = buildSefariaUrl(ref);

      filtered.push({
        ref,
        heRef,
        label: lang === 'he' ? (heRef || ref) : ref,
        type: 'sefaria',
        url,
        excerpt,
        path: extractCategorySegments(src).join(' / '),
        priority: verdict.priority,
        langMatch: src.lang === lang ? 1 : 0,
        rank: Number(src.pagesheetrank || 0),
        score: Number(hit?._score || 0),
      });
    }

    // Sort by classic priority first, then language match, then authority/relevance
    filtered.sort(
      (a, b) =>
        a.priority - b.priority ||
        b.langMatch - a.langMatch ||
        (b.rank > 50 ? 1 : 0) - (a.rank > 50 ? 1 : 0) ||
        b.score - a.score
    );

    const results = filtered
      .slice(0, Math.max(limit, 5))
      .map(({ priority: _p, langMatch: _l, rank: _r, score: _s, ...item }) => item);

    pruneCache();
    sefariaCache.set(cacheKey, { ts: Date.now(), results });
    return results.slice(0, limit);
  } catch {
    return [];
  }
}

module.exports = {
  SEFARIA_SEARCH_URL,
  SEFARIA_USER_AGENT,
  classifySefariaSource,
  buildSefariaUrl,
  searchSefariaClassic,
};
