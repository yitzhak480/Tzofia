import React, { useContext } from 'react';
import { CartContext } from '../context/context';
import { Link, useLocation } from 'react-router-dom';
import { FaShoppingCart, FaGlobe, FaHome, FaMoon, FaSun } from 'react-icons/fa';
import { ChaimHeaderButton } from './chaim';

const Header = () => {
  const { toggleLanguage, lang, theme, toggleTheme, cartItems } = useContext(CartContext);
  const totalItemsInCart = cartItems.reduce((total, item) => total + item.quantity, 0);
  
  // מביא לנו את הנתיב הנוכחי שהלקוח נמצא בו
  const location = useLocation();
  const isDark = theme === 'dark';

  return (
    <header className="biblical-header">
      
      <div className="header-tools" data-chaim-target="header-tools">
        
        {/* כפתור שפה (תמיד מופיע, יהיה הכי שמאלי) */}
        <button
          onClick={toggleLanguage}
          className="square-tool-btn"
          data-chaim-target="header-lang"
          title={lang === 'he' ? 'Change to English' : 'החלף לעברית'}
        >
          <FaGlobe className="tool-icon" />
          {/* שינינו מ-HE ל-עב */}
          <span className="tool-text">{lang === 'he' ? 'EN' : 'עב'}</span>
        </button>

        {/* כפתור מצב כהה / בהיר */}
        <button
          type="button"
          onClick={toggleTheme}
          className="square-tool-btn theme-toggle-btn"
          data-chaim-target="header-theme"
          aria-pressed={isDark}
          title={
            isDark
              ? (lang === 'he' ? 'עבור למצב בהיר' : 'Switch to Light Mode')
              : (lang === 'he' ? 'עבור למצב כהה' : 'Switch to Dark Mode')
          }
        >
          {isDark ? <FaSun className="tool-icon" /> : <FaMoon className="tool-icon" />}
          <span className="tool-text">
            {isDark
              ? (lang === 'he' ? 'בהיר' : 'Light')
              : (lang === 'he' ? 'כהה' : 'Dark')}
          </span>
        </button>

        {/* כפתור עגלה - מופיע רק אם אנחנו *לא* בדף העגלה */}
        {location.pathname !== '/cart' && (
          <Link to="/cart" className="square-tool-btn cart-link-btn" data-chaim-target="header-cart" title={lang === 'he' ? 'עגלת קניות' : 'Shopping Cart'}>
            <FaShoppingCart className="tool-icon" />
            <span className="tool-text">{lang === 'he' ? 'סל' : 'Cart'}</span>
            {totalItemsInCart > 0 && (
              <span className="cart-badge">{totalItemsInCart}</span>
            )}
          </Link>
        )}

        {/* כפתור בית - מופיע רק אם אנחנו *לא* בדף הבית */}
        {location.pathname !== '/' && (
          <Link to="/" className="square-tool-btn" data-chaim-target="header-home" title={lang === 'he' ? 'דף הבית' : 'Home'}>
            <FaHome className="tool-icon" />
            <span className="tool-text">{lang === 'he' ? 'בית' : 'Home'}</span>
          </Link>
        )}

        {/* חיים — מדריך האתר */}
        <ChaimHeaderButton />

      </div>

      <Link to="/" className="logo-link" data-chaim-target="header-logo">
        <img src="/images/Asset 5.svg" alt="Tzofia Art Logo" className="header-logo" />
      </Link>
      
    </header>
  );
};

export default Header;