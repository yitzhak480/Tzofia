import React, { useCallback, useContext, useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CartContext } from '../../context/context';
import { useChaim } from './ChaimContext';
import { getChaimOutfit } from './chaimConfig';
import ChaimSprite from './ChaimSprite';
import ChaimProp from './ChaimProp';
import './chaim.css';

const VIEWPORT_MARGIN = 12;
const DESKTOP_MENU_WIDTH = 264;
const ANCHOR_GAP = 12;

const ChaimMenu = ({ anchorRef }) => {
  const { lang } = useContext(CartContext);
  const {
    selectedOutfit,
    hasUnreadFact,
    isMenuOpen,
    closeMenu,
    openWardrobe,
    openFact,
    openChat,
    startTour,
  } = useChaim();

  const menuRef = useRef(null);
  const isHe = lang !== 'en';
  const dir = isHe ? 'rtl' : 'ltr';
  const currentOutfit = getChaimOutfit(selectedOutfit);

  const syncPosition = useCallback(() => {
    const anchor = anchorRef?.current;
    const menuEl = menuRef.current;
    if (!anchor || !menuEl) return;

    const rect = anchor.getBoundingClientRect();
    const vw = window.innerWidth;
    const width = Math.min(DESKTOP_MENU_WIDTH, Math.max(200, vw - VIEWPORT_MARGIN * 2));
    const anchorCenterX = rect.left + rect.width / 2;

    // On mobile, center under Chaim before clamping; on desktop, align cleanly to Chaim's left edge
    const preferredLeft =
      vw < 768 ? anchorCenterX - width / 2 : rect.left - 8;

    const maxLeft = Math.max(VIEWPORT_MARGIN, vw - width - VIEWPORT_MARGIN);
    const left = Math.min(Math.max(VIEWPORT_MARGIN, preferredLeft), maxLeft);
    const arrowX = Math.min(Math.max(22, anchorCenterX - left), width - 22);
    const top = Math.max(VIEWPORT_MARGIN, rect.bottom + ANCHOR_GAP);

    menuEl.style.top = `${top}px`;
    menuEl.style.left = `${left}px`;
    menuEl.style.width = `${width}px`;
    menuEl.style.setProperty('--chaim-arrow-x', `${arrowX}px`);
    menuEl.classList.add('is-ready');
  }, [anchorRef]);

  useLayoutEffect(() => {
    if (!isMenuOpen) return undefined;
    syncPosition();
    window.addEventListener('resize', syncPosition);
    window.addEventListener('scroll', syncPosition, { passive: true });
    return () => {
      window.removeEventListener('resize', syncPosition);
      window.removeEventListener('scroll', syncPosition);
    };
  }, [isMenuOpen, syncPosition]);

  useEffect(() => {
    if (!isMenuOpen) return undefined;

    const handlePointerDown = (event) => {
      const target = event.target;
      if (
        menuRef.current?.contains(target) ||
        anchorRef?.current?.contains(target)
      ) {
        return;
      }
      closeMenu();
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        closeMenu();
        anchorRef?.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen, closeMenu, anchorRef]);

  if (!isMenuOpen) return null;

  const menuNode = (
    <div
      ref={menuRef}
      className="chaim-menu"
      role="menu"
      dir={dir}
      aria-label={isHe ? 'תפריט חיים' : "Chaim's menu"}
    >
      <span className="chaim-menu-arrow" aria-hidden="true" />

      <div className="chaim-menu-header">
        <div className="chaim-menu-greeting">
          <strong className="chaim-menu-title">
            {isHe ? 'שלום! אני חיים' : "Hi! I'm Chaim"}
          </strong>
          <span className="chaim-menu-outfit-pill">
            {currentOutfit.name[isHe ? 'he' : 'en']}
          </span>
        </div>
        <p className="chaim-menu-subtitle">
          {isHe ? 'איך אוכל לעזור לך בדף הזה?' : 'How can I help on this page?'}
        </p>
      </div>

      <div className="chaim-menu-actions">
        <button
          type="button"
          role="menuitem"
          className="chaim-menu-item"
          onClick={startTour}
        >
          <span className="chaim-menu-item-icon" aria-hidden="true">
            <ChaimProp prop="magnifier" size={32} decorative />
          </span>
          <span className="chaim-menu-item-text">
            <span className="chaim-menu-item-label">
              {isHe ? 'סיור והסבר על הדף' : 'Page Tour'}
            </span>
            <span className="chaim-menu-item-desc">
              {isHe ? 'היכרות קצרה עם מה שכאן' : 'Guided walkthrough of this page'}
            </span>
          </span>
        </button>

        <button
          type="button"
          role="menuitem"
          className="chaim-menu-item"
          onClick={() => openChat()}
        >
          <span className="chaim-menu-item-icon" aria-hidden="true">
            <ChaimProp prop="question" size={32} decorative />
          </span>
          <span className="chaim-menu-item-text">
            <span className="chaim-menu-item-label">
              {isHe ? 'שיחה עם חיים' : 'Chat with Chaim'}
            </span>
            <span className="chaim-menu-item-desc">
              {isHe
                ? 'שאלו על האילנות, הדמויות ומקורות התורה'
                : 'Ask about our charts, figures & Torah sources'}
            </span>
          </span>
        </button>

        <button
          type="button"
          role="menuitem"
          className={`chaim-menu-item${hasUnreadFact ? ' is-unread' : ''}`}
          onClick={openFact}
        >
          <span className="chaim-menu-item-icon" aria-hidden="true">
            <ChaimProp prop="lightbulb" size={32} decorative />
          </span>
          <span className="chaim-menu-item-text">
            <span className="chaim-menu-item-label-row">
              <span className="chaim-menu-item-label">
                {isHe ? 'הידעת? עובדה לביקור' : 'Did You Know?'}
              </span>
              {hasUnreadFact && (
                <span className="chaim-menu-new-pill">
                  {isHe ? 'חדש!' : 'New!'}
                </span>
              )}
            </span>
            <span className="chaim-menu-item-desc">
              {isHe ? 'עובדה מפתיעה מהיסטוריית ישראל' : 'A historical gem for your visit'}
            </span>
          </span>
        </button>

        <button
          type="button"
          role="menuitem"
          className="chaim-menu-item"
          onClick={() => openWardrobe({ firstTime: false })}
        >
          <span className="chaim-menu-item-icon" aria-hidden="true">
            <ChaimSprite
              outfit={selectedOutfit}
              pose="excited"
              size={34}
              decorative
            />
          </span>
          <span className="chaim-menu-item-text">
            <span className="chaim-menu-item-label">
              {isHe ? 'החלף תקופה' : 'Switch Era'}
            </span>
            <span className="chaim-menu-item-desc">
              {isHe ? '15 תקופות היסטוריות לבחירה' : '15 historical eras to choose from'}
            </span>
          </span>
        </button>
      </div>
    </div>
  );

  return createPortal(menuNode, document.body);
};

export default ChaimMenu;
