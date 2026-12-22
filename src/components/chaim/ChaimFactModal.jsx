import React, { useContext, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { FaBookOpen, FaCommentDots, FaRandom, FaTimes } from 'react-icons/fa';
import { api } from '../../api';
import { CartContext } from '../../context/context';
import { useChaim } from './ChaimContext';
import ChaimSprite from './ChaimSprite';
import ChaimProp from './ChaimProp';
import './chaim.css';

// Session-wide caches for async fallback matching (never cache transient network failures)
const studyLinkCache = new Map();
let categoriesCache = null;
let categoriesInFlight = null;

async function getCategoriesCached() {
  if (categoriesCache) return categoriesCache;
  if (!categoriesInFlight) {
    categoriesInFlight = api('/categories')
      .then((list) => {
        const result = Array.isArray(list) ? list : [];
        categoriesCache = result;
        return result;
      })
      .finally(() => {
        categoriesInFlight = null;
      });
  }
  return categoriesInFlight;
}

const HEBREW_HONORIFICS_RE =
  /(^|\s)(אבינו|אמנו|הראשון|מלך יהודה|מלך ישראל|מלך|הנביא|הנביאה|הזקן|הגאון|גאון|הכהן הגדול|הכהן|בן נח)(?=\s|$)/g;
const HEBREW_ERA_PREFIX_RE = /(^|\s)תקופת\s+ה?/g;
const ENGLISH_HONORIFICS_RE =
  /\b(king of judah|king of israel|king|the prophet|prophet|the elder|gaon|avinu|our father|son of noah|the first|era of the)\b/gi;

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[״"“”]/g, '')
    .replace(/[׳'’`]/g, '')
    .replace(/[־–—-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripParentheses(value) {
  return String(value || '').replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
}

function stripHonorifics(value) {
  return normalizeText(stripParentheses(value))
    .replace(HEBREW_ERA_PREFIX_RE, ' ')
    .replace(HEBREW_HONORIFICS_RE, ' ')
    .replace(ENGLISH_HONORIFICS_RE, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getCandidateNames(entry) {
  const rawNames = [
    entry?.name?.he,
    entry?.name?.en,
    entry?.hebrewName,
    entry?.englishName,
  ].filter(Boolean);

  const variants = new Set();
  for (const raw of rawNames) {
    const norm = normalizeText(raw);
    if (norm) variants.add(norm);

    const noParen = normalizeText(stripParentheses(raw));
    if (noParen) variants.add(noParen);

    const stripped = stripHonorifics(raw);
    if (stripped) variants.add(stripped);

    const parenMatches = String(raw).match(/\(([^)]+)\)/g) || [];
    for (const m of parenMatches) {
      const inner = normalizeText(m.slice(1, -1));
      if (inner) variants.add(inner);
    }
  }
  return Array.from(variants);
}

function scoreEntryMatch(entry, rawTerm) {
  const fullTarget = normalizeText(rawTerm);
  const strippedTarget = stripHonorifics(rawTerm);
  const targets = [fullTarget, strippedTarget].filter(Boolean);
  if (targets.length === 0) return 0;

  const names = getCandidateNames(entry);
  let bestScore = 0;

  for (const target of targets) {
    for (const name of names) {
      if (name === target) {
        bestScore = Math.max(bestScore, target === fullTarget ? 100 : 92);
      } else if (name.startsWith(`${target} `) || target.startsWith(`${name} `)) {
        bestScore = Math.max(bestScore, 80);
      } else if (target.length >= 3 && (name.includes(target) || target.includes(name))) {
        bestScore = Math.max(bestScore, 60);
      }
    }
  }

  return bestScore;
}

function pickBestMatch(entries, rawTerm) {
  if (!Array.isArray(entries) || entries.length === 0) return null;
  let best = null;
  let bestScore = 0;
  for (const entry of entries) {
    const score = scoreEntryMatch(entry, rawTerm);
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }
  return bestScore >= 60 ? best : null;
}

function buildSearchQueries(term) {
  const queries = [];
  const trimmed = String(term || '').trim();
  if (trimmed) queries.push(trimmed);

  const stripped = stripHonorifics(trimmed);
  if (stripped && stripped !== normalizeText(trimmed) && stripped.length >= 2) {
    queries.push(stripped);
  }

  const firstWord = stripped.split(' ')[0];
  if (
    firstWord &&
    firstWord.length >= 3 &&
    !['רב', 'רבי', 'רבן', 'מר', 'rav', 'rabbi'].includes(firstWord) &&
    !queries.includes(firstWord)
  ) {
    queries.push(firstWord);
  }

  return queries;
}

/**
 * Synchronous direct Study Guide link whenever a verified `relatedSlug` is present.
 */
function getDirectStudyLink(fact) {
  const slug = String(fact?.relatedSlug || '').trim().toLowerCase();
  if (!slug) return null;
  const to =
    fact.relatedType === 'category'
      ? `/encyclopedia/${encodeURIComponent(slug)}`
      : `/encyclopedia/person/${encodeURIComponent(slug)}`;
  return { to };
}

/**
 * Async fallback name-matching only when a fact has `relatedTerms` without a `relatedSlug`.
 */
async function resolveFallbackStudyLink(fact) {
  if (!fact || !Array.isArray(fact.relatedTerms) || fact.relatedTerms.length === 0) {
    return null;
  }

  const cacheKey = `${fact.id}|${fact.relatedTerms.join(',')}`;
  if (studyLinkCache.has(cacheKey)) {
    return studyLinkCache.get(cacheKey);
  }

  let resolved = null;
  let hadNetworkError = false;

  for (const term of fact.relatedTerms) {
    if (!term || resolved || hadNetworkError) break;
    const queries = buildSearchQueries(term);

    for (const query of queries) {
      try {
        const matches = await api(`/people?q=${encodeURIComponent(query)}`);
        const list = Array.isArray(matches) ? matches : [];
        const best = pickBestMatch(list, term);
        if (best?.slug) {
          resolved = {
            to: `/encyclopedia/person/${best.slug}`,
            label: best.name,
          };
          break;
        }
      } catch (err) {
        if (!err?.status) {
          hadNetworkError = true;
          break;
        }
      }
    }
  }

  if (!resolved && !hadNetworkError) {
    try {
      const categories = await getCategoriesCached();
      for (const term of fact.relatedTerms) {
        const bestCat = pickBestMatch(categories, term);
        if (bestCat?.slug) {
          resolved = { to: `/encyclopedia/${bestCat.slug}`, label: bestCat.name };
          break;
        }
      }
    } catch {
      hadNetworkError = true;
    }
  }

  if (!hadNetworkError) {
    studyLinkCache.set(cacheKey, resolved);
  }
  return resolved;
}

const ChaimFactModal = () => {
  const { lang } = useContext(CartContext);
  const {
    selectedOutfit,
    currentFact,
    facts,
    isFactOpen,
    closeFact,
    openChat,
    showAnotherFact,
  } = useChaim();

  const navigate = useNavigate();
  const [fallbackEntry, setFallbackEntry] = useState({ factId: null, link: null });

  const isHe = lang !== 'en';
  const dir = isHe ? 'rtl' : 'ltr';
  const langKey = isHe ? 'he' : 'en';

  const directLink = useMemo(() => getDirectStudyLink(currentFact), [currentFact]);

  // Body scroll lock + Escape key handling while modal is open
  useEffect(() => {
    if (!isFactOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        closeFact();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFactOpen, closeFact]);

  // Only run async API name-matching when a fact has relatedTerms without a direct relatedSlug
  useEffect(() => {
    if (!isFactOpen || !currentFact || directLink) return undefined;
    if (!Array.isArray(currentFact.relatedTerms) || currentFact.relatedTerms.length === 0) {
      return undefined;
    }

    let cancelled = false;
    const factId = currentFact.id;

    resolveFallbackStudyLink(currentFact).then((link) => {
      if (!cancelled) {
        setFallbackEntry({ factId, link });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [isFactOpen, currentFact, directLink]);

  if (!isFactOpen || !currentFact) return null;

  const studyLink =
    directLink || (fallbackEntry.factId === currentFact.id ? fallbackEntry.link : null);
  const canShowAnother = facts.length > 1;

  const handleOpenStudyLink = () => {
    if (!studyLink?.to) return;
    closeFact();
    navigate(studyLink.to);
  };

  const handleAskChaimAboutFact = () => {
    const topicTitle = currentFact.title[langKey] || currentFact.title.he;
    const initialMessage = isHe
      ? `אפשר לספר לי עוד על: ${topicTitle}`
      : `Can you tell me more about: ${topicTitle}`;

    let pageContextOverride = null;
    if (studyLink?.to) {
      const personMatch = studyLink.to.match(/^\/encyclopedia\/person\/([^/]+)$/i);
      const catMatch = studyLink.to.match(/^\/encyclopedia\/([^/]+)$/i);
      if (personMatch) {
        pageContextOverride = {
          route: studyLink.to,
          type: 'person',
          slug: decodeURIComponent(personMatch[1]).toLowerCase(),
          name: studyLink.label?.[langKey] || topicTitle,
        };
      } else if (catMatch && catMatch[1].toLowerCase() !== 'person') {
        pageContextOverride = {
          route: studyLink.to,
          type: 'category',
          slug: decodeURIComponent(catMatch[1]).toLowerCase(),
          name: studyLink.label?.[langKey] || topicTitle,
        };
      }
    }

    closeFact();
    openChat({ initialMessage, pageContextOverride });
  };

  const modalNode = (
    <div
      className="chaim-modal-backdrop chaim-fact-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          closeFact();
        }
      }}
    >
      <div
        className="chaim-fact-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="chaim-fact-title"
        aria-describedby="chaim-fact-text"
        dir={dir}
      >
        <button
          type="button"
          className="chaim-modal-close chaim-fact-close"
          onClick={closeFact}
          aria-label={isHe ? 'סגור' : 'Close'}
          title={isHe ? 'סגור' : 'Close'}
        >
          <FaTimes aria-hidden="true" />
        </button>

        <div className="chaim-fact-layout">
          <div className="chaim-fact-figure" aria-hidden="true">
            <span className="chaim-fact-lightbulb">
              <ChaimProp prop="lightbulb" size="100%" decorative />
            </span>
            <ChaimSprite
              outfit={selectedOutfit}
              pose="didYouKnow"
              size="100%"
              flip={isHe}
              decorative
              className="chaim-fact-sprite"
            />
          </div>

          <div key={currentFact.id} className="chaim-fact-content">
            <span className="chaim-fact-kicker">
              {isHe ? 'הידעת?' : 'Did You Know?'}
            </span>
            <h2 id="chaim-fact-title" className="chaim-fact-title">
              {currentFact.title[langKey]}
            </h2>
            <p id="chaim-fact-text" className="chaim-fact-text">
              {currentFact.text[langKey]}
            </p>
            <p className="chaim-fact-chat-hint">
              {isHe
                ? 'רוצים לשאול עוד על הנושא הזה? אפשר להמשיך איתי בצ׳אט.'
                : 'Want to ask more about this topic? You can continue with me in the chat.'}
            </p>
          </div>
        </div>

        <footer className="chaim-fact-footer">
          <div className="chaim-fact-actions">
            <button
              type="button"
              className="chaim-btn chaim-btn--secondary chaim-fact-action-btn chaim-fact-chat-btn"
              onClick={handleAskChaimAboutFact}
            >
              <FaCommentDots aria-hidden="true" />
              <span>{isHe ? 'שאל את חיים על הנושא' : 'Ask Chaim about this'}</span>
            </button>

            {studyLink && (
              <button
                type="button"
                className="chaim-btn chaim-btn--secondary chaim-fact-action-btn"
                onClick={handleOpenStudyLink}
              >
                <FaBookOpen aria-hidden="true" />
                <span>
                  {isHe ? 'קרא עוד בלומדות האילן' : 'Read more in the Study Guide'}
                </span>
              </button>
            )}

            {canShowAnother && (
              <button
                type="button"
                className="chaim-btn chaim-btn--primary chaim-fact-action-btn"
                onClick={showAnotherFact}
              >
                <FaRandom aria-hidden="true" />
                <span>{isHe ? 'עוד עובדה' : 'Another Fact'}</span>
              </button>
            )}

            <button
              type="button"
              className="chaim-btn chaim-btn--ghost chaim-fact-action-btn"
              onClick={closeFact}
            >
              {isHe ? 'סגור' : 'Close'}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
};

export default ChaimFactModal;
