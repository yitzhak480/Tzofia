import React, { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaCommentDots, FaHistory, FaTimes } from 'react-icons/fa';
import { CartContext } from '../../context/context';
import { useChaim } from './ChaimContext';
import { CHAIM_EASEL_PROPS, getTourStepsForPath, resolveTourStepText } from './tourSteps';
import ChaimSprite from './ChaimSprite';
import ChaimProp from './ChaimProp';
import './chaim.css';

const MOBILE_BREAKPOINT = 768;
const VIEWPORT_MARGIN = 16;
const STAGE_GAP = 18;

function getVisualBoundingRect(el) {
  const base = el.getBoundingClientRect();
  let top = base.top;
  let left = base.left;
  let right = base.right;
  let bottom = base.bottom;

  // Include children that visually extend outside the wrapper (e.g., negative-margin <h1> page titles)
  const children = el.querySelectorAll(
    ':scope > *, h1, .page-title, .main-product-title, .about-main-title, .cart-heading'
  );
  for (const child of children) {
    if (!isElementVisible(child)) continue;
    const r = child.getBoundingClientRect();
    top = Math.min(top, r.top);
    left = Math.min(left, r.left);
    right = Math.max(right, r.right);
    bottom = Math.max(bottom, r.bottom);
  }

  return {
    top,
    left,
    right,
    bottom,
    width: Math.max(0, right - left),
    height: Math.max(0, bottom - top),
  };
}

function isElementVisible(el) {
  if (!el || !el.isConnected) return false;
  const style = window.getComputedStyle(el);
  if (
    style.display === 'none' ||
    style.visibility === 'hidden' ||
    parseFloat(style.opacity) === 0
  ) {
    return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function findTargetElement(targetId) {
  if (!targetId) return null;
  const el = document.querySelector(`[data-chaim-target="${targetId}"]`);
  return isElementVisible(el) ? el : null;
}

function resolveVisibleSteps(pathname) {
  const candidates = getTourStepsForPath(pathname);
  return candidates.filter((step) => {
    if (!step.target) return true;
    return Boolean(findTargetElement(step.target));
  });
}

function readPageEntityMeta() {
  const el = document.querySelector('[data-chaim-gender], [data-chaim-kind]');
  return {
    gender: el?.getAttribute('data-chaim-gender') || 'male',
    kind: el?.getAttribute('data-chaim-kind') || 'person',
  };
}

function clamp(value, min, max) {
  if (max < min) return min;
  return Math.min(Math.max(value, min), max);
}

const ChaimTourSession = ({ pathname }) => {
  const { lang } = useContext(CartContext);
  const {
    selectedOutfit,
    isWardrobeOpen,
    openWardrobe,
    openChat,
    endTour,
  } = useChaim();

  const [steps, setSteps] = useState(() => resolveVisibleSteps(pathname));
  const [stepIndex, setStepIndex] = useState(0);

  const spotlightRef = useRef(null);
  const backdropDimRef = useRef(null);
  const stageRef = useRef(null);
  const characterRef = useRef(null);
  const rafRef = useRef(null);
  const prevPathnameRef = useRef(pathname);

  const isHe = lang !== 'en';
  const dir = isHe ? 'rtl' : 'ltr';

  const safeIndex = steps.length > 0 ? Math.min(stepIndex, steps.length - 1) : 0;
  const activeStep = steps[safeIndex] ?? null;
  const isFirst = safeIndex === 0;
  const isLast = safeIndex >= steps.length - 1;

  // Exit tour cleanly if the user navigates to a different route
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      endTour();
    }
  }, [pathname, endTour]);

  const goNext = useCallback(() => {
    if (safeIndex >= steps.length - 1) {
      endTour();
      return;
    }
    setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
  }, [safeIndex, steps.length, endTour]);

  const goPrev = useCallback(() => {
    setStepIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  const handleSwitchEra = useCallback(() => {
    openWardrobe({ firstTime: false, fromTour: true });
  }, [openWardrobe]);

  const handleOpenChatFromTour = useCallback(() => {
    endTour();
    openChat();
  }, [endTour, openChat]);

  const syncLayout = useCallback(() => {
    if (isWardrobeOpen || !activeStep) return;

    const spotlightEl = spotlightRef.current;
    const dimEl = backdropDimRef.current;
    const stageEl = stageRef.current;
    const charEl = characterRef.current;
    if (!stageEl) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isMobile = vw < MOBILE_BREAKPOINT;

    const targetEl = activeStep.target ? findTargetElement(activeStep.target) : null;

    if (!targetEl) {
      // Centered spotlight-free step (e.g., closing celebration step)
      if (spotlightEl) spotlightEl.style.opacity = '0';
      if (dimEl) dimEl.style.opacity = '1';

      if (isMobile) {
        stageEl.style.top = '';
        stageEl.style.left = '';
        stageEl.dataset.placement = 'mobile-dock';
        stageEl.dataset.chaimSide = isHe ? 'right' : 'left';
      } else {
        const sRect = stageEl.getBoundingClientRect();
        const top = clamp((vh - sRect.height) / 2, VIEWPORT_MARGIN, vh - sRect.height - VIEWPORT_MARGIN);
        const left = clamp((vw - sRect.width) / 2, VIEWPORT_MARGIN, vw - sRect.width - VIEWPORT_MARGIN);
        stageEl.style.top = `${top}px`;
        stageEl.style.left = `${left}px`;
        stageEl.dataset.placement = 'center';
        stageEl.dataset.chaimSide = isHe ? 'right' : 'left';
      }

      if (charEl) {
        charEl.dataset.flip = activeStep.flip ? 'true' : 'false';
      }
      stageEl.classList.add('is-positioned');
      return;
    }

    const rawRect = getVisualBoundingRect(targetEl);
    const pad = isMobile ? 8 : 10;

    const sLeft = clamp(rawRect.left - pad, 4, vw - 24);
    const sRight = clamp(rawRect.right + pad, sLeft + 24, vw - 4);
    // Let the spotlight cutout match the true vertical bounds of the component so on mobile
    // the highlight continues naturally underneath Chaim and the bottom card instead of clipping mid-element.
    const sTop = rawRect.top - pad;
    const sBottom = Math.max(sTop + 44, rawRect.bottom + pad);

    const sWidth = Math.max(24, sRight - sLeft);
    const sHeight = Math.max(24, sBottom - sTop);
    const sCenterX = sLeft + sWidth / 2;
    const visibleTop = clamp(sTop, 4, vh - 40);
    const visibleBottom = clamp(sBottom, visibleTop + 44, vh - 4);
    const sCenterY = (visibleTop + visibleBottom) / 2;

    if (dimEl) dimEl.style.opacity = '0';
    if (spotlightEl) {
      spotlightEl.style.opacity = '1';
      spotlightEl.style.top = `${sTop}px`;
      spotlightEl.style.left = `${sLeft}px`;
      spotlightEl.style.width = `${sWidth}px`;
      spotlightEl.style.height = `${sHeight}px`;
    }

    if (isMobile) {
      stageEl.style.top = '';
      stageEl.style.left = '';
      stageEl.dataset.placement = 'mobile-dock';
      stageEl.dataset.chaimSide = isHe ? 'right' : 'left';
    } else {
      const stageRect = stageEl.getBoundingClientRect();
      const stageW = stageRect.width;
      const stageH = stageRect.height;

      const spaceBelow = vh - visibleBottom - VIEWPORT_MARGIN;
      const spaceAbove = visibleTop - VIEWPORT_MARGIN;
      const spaceRight = vw - sRight - VIEWPORT_MARGIN;
      const spaceLeft = sLeft - VIEWPORT_MARGIN;

      let top;
      let left;
      let placement = 'below';
      let chaimSide = isHe ? 'right' : 'left';

      if (spaceBelow >= stageH + STAGE_GAP) {
        placement = 'below';
        top = visibleBottom + STAGE_GAP;
        left = clamp(sCenterX - stageW / 2, VIEWPORT_MARGIN, vw - stageW - VIEWPORT_MARGIN);
      } else if (spaceAbove >= stageH + STAGE_GAP) {
        placement = 'above';
        top = visibleTop - stageH - STAGE_GAP;
        left = clamp(sCenterX - stageW / 2, VIEWPORT_MARGIN, vw - stageW - VIEWPORT_MARGIN);
      } else if (spaceRight >= stageW + STAGE_GAP) {
        placement = 'right';
        left = sRight + STAGE_GAP;
        top = clamp(sCenterY - stageH / 2, VIEWPORT_MARGIN, vh - stageH - VIEWPORT_MARGIN);
        chaimSide = 'left'; // Chaim stands nearest the spotlighted target on the left
      } else if (spaceLeft >= stageW + STAGE_GAP) {
        placement = 'left';
        left = sLeft - stageW - STAGE_GAP;
        top = clamp(sCenterY - stageH / 2, VIEWPORT_MARGIN, vh - stageH - VIEWPORT_MARGIN);
        chaimSide = 'right'; // Chaim stands nearest the spotlighted target on the right
      } else {
        placement = 'fallback-bottom';
        top = clamp(vh - stageH - VIEWPORT_MARGIN, VIEWPORT_MARGIN, vh - stageH - VIEWPORT_MARGIN);
        left = clamp((vw - stageW) / 2, VIEWPORT_MARGIN, vw - stageW - VIEWPORT_MARGIN);
      }

      stageEl.style.top = `${top}px`;
      stageEl.style.left = `${left}px`;
      stageEl.dataset.placement = placement;
      stageEl.dataset.chaimSide = chaimSide;
    }

    // Smart pointer-stick orientation: default `pointing` stick points RIGHT (flip=false)
    if (charEl) {
      if (typeof activeStep.flip === 'boolean') {
        charEl.dataset.flip = activeStep.flip ? 'true' : 'false';
      } else if (activeStep.pose === 'pointing') {
        const charRect = charEl.getBoundingClientRect();
        const charCenterX = charRect.left + charRect.width / 2;
        charEl.dataset.flip = charCenterX > sCenterX ? 'true' : 'false';
      } else {
        charEl.dataset.flip = 'false';
      }
    }

    stageEl.classList.add('is-positioned');
  }, [activeStep, isHe, isWardrobeOpen]);

  // Smoothly scroll the active target into view when the step changes
  useEffect(() => {
    if (isWardrobeOpen || !activeStep?.target) return undefined;

    const targetEl = findTargetElement(activeStep.target);
    if (!targetEl) return undefined;

    const rect = getVisualBoundingRect(targetEl);
    const vh = window.innerHeight;
    const isMobile = window.innerWidth < MOBILE_BREAKPOINT;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior = prefersReduced ? 'auto' : 'smooth';

    const docTop = window.scrollY + rect.top;

    if (isMobile) {
      // Position target near the top of the screen so maximum content is visible above the bottom card
      const desiredTop = Math.min(48, vh * 0.06);
      const targetScrollY = Math.max(0, docTop - desiredTop);
      if (Math.abs(window.scrollY - targetScrollY) > 12) {
        window.scrollTo({ top: targetScrollY, behavior });
      }
    } else {
      const comfortablyVisible = rect.top >= 84 && rect.bottom <= vh - 120;
      if (!comfortablyVisible) {
        const offset = rect.height > vh * 0.6 ? 88 : Math.max(88, (vh - rect.height) * 0.3);
        const targetScrollY = Math.max(0, docTop - offset);
        window.scrollTo({ top: targetScrollY, behavior });
      }
    }

    return undefined;
  }, [activeStep, isWardrobeOpen]);

  // Keep spotlight and stage synchronized before paint and on scroll/resize
  useLayoutEffect(() => {
    if (isWardrobeOpen || !activeStep) return undefined;

    const scheduleSync = () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        syncLayout();
      });
    };

    const handleResize = () => {
      const nextSteps = resolveVisibleSteps(pathname);
      setSteps((prev) => {
        if (
          prev.length === nextSteps.length &&
          prev.every((s, i) => s.id === nextSteps[i].id)
        ) {
          return prev;
        }
        return nextSteps;
      });
      scheduleSync();
    };

    syncLayout();
    // Re-sync shortly after smooth scrolling settles
    const settleTimer = setTimeout(syncLayout, 360);

    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(settleTimer);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', handleResize);
    };
  }, [activeStep, isWardrobeOpen, pathname, syncLayout]);

  // Keyboard navigation (RTL/LTR-aware arrows, Enter, Escape)
  useEffect(() => {
    if (isWardrobeOpen || !activeStep) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        endTour();
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        if (isHe) {
          if (!isFirst) goPrev();
        } else {
          goNext();
        }
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        if (isHe) {
          goNext();
        } else if (!isFirst) {
          goPrev();
        }
        return;
      }

      if (event.key === 'Enter') {
        const activeTag = document.activeElement?.tagName;
        // Let focused buttons handle their own Enter click (e.g., Back / Close / Switch Era)
        if (activeTag === 'BUTTON' || activeTag === 'A') return;
        event.preventDefault();
        goNext();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [activeStep, isWardrobeOpen, isHe, isFirst, goNext, goPrev, endTour]);

  if (!activeStep || isWardrobeOpen) return null;

  const langKey = isHe ? 'he' : 'en';
  const entityMeta = readPageEntityMeta();
  const stepText = resolveTourStepText(activeStep, langKey, entityMeta);
  const hasEaselProp = Boolean(activeStep.prop && CHAIM_EASEL_PROPS.has(activeStep.prop));
  const hasFloatingProp = Boolean(activeStep.prop && !hasEaselProp);

  const NextArrow = isHe ? FaChevronLeft : FaChevronRight;
  const PrevArrow = isHe ? FaChevronRight : FaChevronLeft;

  const overlayNode = (
    <div
      className="chaim-tour-root"
      role="dialog"
      aria-modal="false"
      aria-labelledby="chaim-tour-title"
      aria-describedby="chaim-tour-desc"
    >
      {/* Intercept stray background clicks so underlying links aren't triggered mid-tour */}
      <div className="chaim-tour-shield" aria-hidden="true" />

      {/* Full dim backdrop for centered steps without a specific target */}
      <div ref={backdropDimRef} className="chaim-tour-backdrop-dim" aria-hidden="true" />

      {/* Crisp rounded spotlight cutout + warm gold highlight ring */}
      <div ref={spotlightRef} className="chaim-tour-spotlight" aria-hidden="true" />

      {/* Positioned Chaim character + optional prop + speech bubble */}
      <div
        ref={stageRef}
        className={`chaim-tour-stage${hasEaselProp ? ' has-easel' : ''}`}
      >
        <div className="chaim-tour-figure-area" aria-hidden="true">
          {hasEaselProp && (
            <div key={`easel-${activeStep.id}`} className="chaim-tour-easel">
              <ChaimProp
                prop={activeStep.prop}
                size="100%"
                decorative
                className="chaim-tour-easel-sprite"
              />
            </div>
          )}

          <div
            ref={characterRef}
            key={`char-${activeStep.id}`}
            className="chaim-tour-character"
          >
            <ChaimSprite
              outfit={selectedOutfit}
              pose={activeStep.pose}
              size="100%"
              decorative
              className="chaim-tour-character-sprite"
            />

            {hasFloatingProp && (
              <span
                key={`prop-${activeStep.id}`}
                className={`chaim-tour-floating-prop chaim-tour-floating-prop--${activeStep.prop}`}
              >
                <ChaimProp
                  prop={activeStep.prop}
                  size="100%"
                  decorative
                />
              </span>
            )}
          </div>
        </div>

        <div key={`card-${activeStep.id}`} className="chaim-tour-card" dir={dir}>
          <div className="chaim-tour-card-top">
            <span className="chaim-tour-counter" aria-live="polite">
              {`${safeIndex + 1} / ${steps.length}`}
            </span>

            <div className="chaim-tour-top-actions">
              <button
                type="button"
                className="chaim-tour-era-btn"
                onClick={handleSwitchEra}
                aria-label={isHe ? 'החלף תקופה' : 'Switch Era'}
                title={isHe ? 'החלף תקופה' : 'Switch Era'}
              >
                <FaHistory aria-hidden="true" />
                <span>{isHe ? 'החלף תקופה' : 'Switch Era'}</span>
              </button>

              <button
                type="button"
                className="chaim-tour-close-btn"
                onClick={endTour}
                aria-label={isHe ? 'סגור סיור' : 'Close tour'}
                title={isHe ? 'דלג וסגור' : 'Skip & close'}
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>
          </div>

          <h3 id="chaim-tour-title" className="chaim-tour-title">
            {stepText.title}
          </h3>
          <p id="chaim-tour-desc" className="chaim-tour-desc">
            {stepText.description}
          </p>

          <div className="chaim-tour-controls">
            {!isFirst ? (
              <button
                type="button"
                className="chaim-btn chaim-btn--secondary chaim-tour-nav-btn"
                onClick={goPrev}
                aria-label={isHe ? 'לשלב הקודם' : 'Previous step'}
              >
                <PrevArrow aria-hidden="true" className="chaim-tour-nav-icon" />
                <span>{isHe ? 'הקודם' : 'Back'}</span>
              </button>
            ) : (
              <button
                type="button"
                className="chaim-btn chaim-btn--ghost chaim-tour-nav-btn"
                onClick={endTour}
                aria-label={isHe ? 'דלג על הסיור' : 'Skip tour'}
              >
                <span>{isHe ? 'דלג' : 'Skip'}</span>
              </button>
            )}

            {isLast && (
              <button
                type="button"
                className="chaim-btn chaim-btn--secondary chaim-tour-nav-btn chaim-tour-chat-btn"
                onClick={handleOpenChatFromTour}
                aria-label={isHe ? 'שיחה עם חיים' : 'Chat with Chaim'}
              >
                <FaCommentDots aria-hidden="true" className="chaim-tour-nav-icon" />
                <span>{isHe ? 'שיחה עם חיים' : 'Chat with Chaim'}</span>
              </button>
            )}

            <button
              type="button"
              className="chaim-btn chaim-btn--primary chaim-tour-nav-btn"
              onClick={goNext}
              aria-label={
                isLast
                  ? isHe
                    ? 'סיום הסיור'
                    : 'Finish tour'
                  : isHe
                    ? 'לשלב הבא'
                    : 'Next step'
              }
            >
              <span>
                {isLast
                  ? isHe
                    ? 'סיום'
                    : 'Finish'
                  : isHe
                    ? 'הבא'
                    : 'Next'}
              </span>
              {!isLast && <NextArrow aria-hidden="true" className="chaim-tour-nav-icon" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(overlayNode, document.body);
};

const ChaimTourOverlay = () => {
  const { isTourActive } = useChaim();
  const location = useLocation();

  if (!isTourActive) return null;

  return <ChaimTourSession pathname={location.pathname} />;
};

export default ChaimTourOverlay;
