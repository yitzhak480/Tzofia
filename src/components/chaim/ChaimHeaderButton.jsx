import React, { useContext, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { CartContext } from '../../context/context';
import { useChaim } from './ChaimContext';
import { getChaimOutfit } from './chaimConfig';
import ChaimProp from './ChaimProp';
import ChaimMenu from './ChaimMenu';
import './chaim.css';

const ChaimHeaderButton = () => {
  const { lang } = useContext(CartContext);
  const {
    selectedOutfit,
    hasChosenOutfit,
    isMenuOpen,
    isWardrobeOpen,
    hasUnreadFact,
    closeMenu,
    handleHeaderTrigger,
  } = useChaim();

  const buttonRef = useRef(null);
  const location = useLocation();
  const isHe = lang !== 'en';
  const isOpen = isMenuOpen || isWardrobeOpen;

  // Close the anchored action menu if the user navigates to another route
  useEffect(() => {
    closeMenu();
  }, [location.pathname, closeMenu]);

  const titleText = hasUnreadFact
    ? isHe
      ? 'חיים — יש לי עובדה מעניינת בשבילך!'
      : 'Chaim — I have a fun fact for you!'
    : isHe
      ? 'חיים — המדריך שלך באתר'
      : 'Chaim — Your site guide';

  return (
    <div className="chaim-header-anchor">
      <button
        ref={buttonRef}
        type="button"
        onClick={handleHeaderTrigger}
        className={`chaim-header-btn${isOpen ? ' is-open' : ''}`}
        aria-haspopup={hasChosenOutfit ? 'menu' : 'dialog'}
        aria-expanded={isOpen}
        aria-label={titleText}
        title={titleText}
      >
        <span className="chaim-header-sprite-wrap" aria-hidden="true">
          <img
            src={getChaimOutfit(selectedOutfit).thumbPath}
            alt=""
            width="78"
            height="78"
            decoding="async"
            draggable="false"
            className="chaim-header-sprite chaim-thumb-img"
          />
        </span>

        {/* Unread session fact badge using the exclamation prop from props.webp */}
        <span
          className={`chaim-header-badge${hasUnreadFact ? ' is-visible' : ''}`}
          aria-hidden={!hasUnreadFact}
        >
          <ChaimProp
            prop="exclamation"
            size="100%"
            decorative
            className="chaim-header-badge-prop"
          />
        </span>
      </button>

      <ChaimMenu anchorRef={buttonRef} />
    </div>
  );
};

export default ChaimHeaderButton;
