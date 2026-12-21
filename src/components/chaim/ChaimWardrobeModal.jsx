import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FaCheck, FaTimes } from 'react-icons/fa';
import { CartContext } from '../../context/context';
import { useChaim } from './ChaimContext';
import { chaimOutfits, getChaimOutfit } from './chaimConfig';
import ChaimSprite from './ChaimSprite';
import './chaim.css';

const ChaimWardrobeModal = () => {
  const { lang } = useContext(CartContext);
  const {
    selectedOutfit,
    hasChosenOutfit,
    isWardrobeOpen,
    isFirstTimeWardrobe,
    selectOutfit,
    closeWardrobe,
    openMenu,
    startTour,
  } = useChaim();

  const [pickedInSession, setPickedInSession] = useState(false);
  const dialogRef = useRef(null);

  const isHe = lang !== 'en';
  const dir = isHe ? 'rtl' : 'ltr';
  const currentOutfit = getChaimOutfit(selectedOutfit);

  const handleClose = useCallback(() => {
    setPickedInSession(false);
    closeWardrobe();
  }, [closeWardrobe]);

  // Handle Escape + body scroll lock while modal is open
  useEffect(() => {
    if (!isWardrobeOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        handleClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isWardrobeOpen, handleClose]);

  const handleSelect = (outfitId) => {
    selectOutfit(outfitId);
    setPickedInSession(true);
  };

  const handleStartTour = () => {
    setPickedInSession(false);
    startTour();
  };

  const handleContinueToMenu = () => {
    setPickedInSession(false);
    openMenu();
  };

  if (!isWardrobeOpen) return null;

  const showFirstTimeConfirm = isFirstTimeWardrobe && pickedInSession;
  const previewPose = showFirstTimeConfirm ? 'excited' : 'wave';

  const modalNode = (
    <div
      className="chaim-modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        className="chaim-wardrobe-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="chaim-wardrobe-title"
        dir={dir}
      >
        <header className="chaim-wardrobe-header">
          <div className="chaim-wardrobe-header-intro">
            <span className="chaim-wardrobe-avatar" aria-hidden="true">
              <ChaimSprite
                outfit={selectedOutfit}
                pose={previewPose}
                size="100%"
                decorative
              />
            </span>
            <div className="chaim-wardrobe-heading">
              <h2 id="chaim-wardrobe-title" className="chaim-wardrobe-title">
                {isFirstTimeWardrobe
                  ? isHe
                    ? 'שלום! אני חיים — בחרו את הלבוש שלי'
                    : "Hi! I'm Chaim — Pick My Outfit"
                  : isHe
                    ? 'ארון הבגדים של חיים'
                    : "Chaim's Wardrobe"}
              </h2>
              <p className="chaim-wardrobe-subtitle">
                {isFirstTimeWardrobe
                  ? isHe
                    ? 'בחרו באיזו תקופה היסטורית אלבש כשנסייר יחד באתר (תמיד אפשר להחליף).'
                    : 'Choose which historical era I should wear while guiding you (you can change anytime).'
                  : isHe
                    ? 'לחצו על כל תקופה כדי להחליף את הלבוש של חיים מיד.'
                    : 'Click any era to dress Chaim right away.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="chaim-modal-close"
            onClick={handleClose}
            aria-label={isHe ? 'סגור' : 'Close'}
            title={isHe ? 'סגור' : 'Close'}
          >
            <FaTimes aria-hidden="true" />
          </button>
        </header>

        <div className="chaim-wardrobe-body">
          <div
            className="chaim-wardrobe-grid"
            role="group"
            aria-label={isHe ? 'בחירת לבוש לחיים' : "Choose Chaim's outfit"}
          >
            {chaimOutfits.map((outfit) => {
              const isSelected =
                outfit.id === selectedOutfit &&
                (hasChosenOutfit || pickedInSession);
              const outfitLabel = outfit.name[isHe ? 'he' : 'en'];

              return (
                <button
                  key={outfit.id}
                  type="button"
                  className={`chaim-outfit-card${isSelected ? ' is-selected' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => handleSelect(outfit.id)}
                >
                  {isSelected && (
                    <span className="chaim-outfit-check" aria-hidden="true">
                      <FaCheck />
                    </span>
                  )}
                  <span className="chaim-outfit-sprite-frame" aria-hidden="true">
                    <ChaimSprite
                      outfit={outfit.id}
                      pose="wave"
                      size="100%"
                      decorative
                      className="chaim-outfit-sprite"
                    />
                  </span>
                  <span className="chaim-outfit-name">{outfitLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        <footer className="chaim-wardrobe-footer">
          {showFirstTimeConfirm ? (
            <div className="chaim-wardrobe-confirm">
              <div className="chaim-wardrobe-status">
                <span className="chaim-wardrobe-status-badge">
                  {isHe ? 'בחירה מצוינת!' : 'Great choice!'}
                </span>
                <span className="chaim-wardrobe-status-text">
                  {isHe
                    ? `חיים מוכן בלבוש ${currentOutfit.name.he}. מה תרצו לעשות עכשיו?`
                    : `Chaim is ready in ${currentOutfit.name.en}. What would you like to do next?`}
                </span>
              </div>
              <div className="chaim-wardrobe-actions">
                <button
                  type="button"
                  className="chaim-btn chaim-btn--primary"
                  onClick={handleStartTour}
                >
                  {isHe ? 'התחל סיור בדף' : 'Start Page Tour'}
                </button>
                <button
                  type="button"
                  className="chaim-btn chaim-btn--secondary"
                  onClick={handleContinueToMenu}
                >
                  {isHe ? 'לתפריט של חיים' : 'Open Menu'}
                </button>
                <button
                  type="button"
                  className="chaim-btn chaim-btn--ghost"
                  onClick={handleClose}
                >
                  {isHe ? 'סגור' : 'Close'}
                </button>
              </div>
            </div>
          ) : isFirstTimeWardrobe ? (
            <div className="chaim-wardrobe-footer-row">
              <span className="chaim-wardrobe-hint">
                {isHe
                  ? 'לחצו על תלבושת מהרשימה למעלה כדי לבחור'
                  : 'Tap any outfit above to choose'}
              </span>
              <button
                type="button"
                className="chaim-btn chaim-btn--ghost"
                onClick={handleClose}
              >
                {isHe ? 'אולי אחר כך' : 'Maybe later'}
              </button>
            </div>
          ) : (
            <div className="chaim-wardrobe-footer-row">
              <span className="chaim-wardrobe-hint">
                {isHe
                  ? `לבוש נבחר: ${currentOutfit.name.he}`
                  : `Selected outfit: ${currentOutfit.name.en}`}
              </span>
              <div className="chaim-wardrobe-actions">
                <button
                  type="button"
                  className="chaim-btn chaim-btn--secondary"
                  onClick={handleContinueToMenu}
                >
                  {isHe ? 'לתפריט של חיים' : 'Open Menu'}
                </button>
                <button
                  type="button"
                  className="chaim-btn chaim-btn--primary"
                  onClick={handleClose}
                >
                  {isHe ? 'סיום' : 'Done'}
                </button>
              </div>
            </div>
          )}
        </footer>
      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
};

export default ChaimWardrobeModal;
