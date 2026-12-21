/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  CHAIM_DEFAULT_OUTFIT,
  CHAIM_OUTFIT_STORAGE_KEY,
  isValidChaimOutfit,
} from './chaimConfig';

export const ChaimContext = createContext(null);

function readStoredOutfit() {
  try {
    const saved = localStorage.getItem(CHAIM_OUTFIT_STORAGE_KEY);
    if (isValidChaimOutfit(saved)) {
      return { outfit: saved, hasChosen: true };
    }
  } catch {
    // Private browsing or unavailable localStorage
  }
  return { outfit: CHAIM_DEFAULT_OUTFIT, hasChosen: false };
}

export const ChaimProvider = ({ children }) => {
  const initial = useMemo(() => readStoredOutfit(), []);

  const [selectedOutfit, setSelectedOutfitState] = useState(initial.outfit);
  const [hasChosenOutfit, setHasChosenOutfit] = useState(initial.hasChosen);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isWardrobeOpen, setIsWardrobeOpen] = useState(false);
  const [isFirstTimeWardrobe, setIsFirstTimeWardrobe] = useState(false);
  const [wardrobeOpenedFromTour, setWardrobeOpenedFromTour] = useState(false);
  const [isTourActive, setIsTourActive] = useState(false);
  const [isFactOpen, setIsFactOpen] = useState(false);
  // Reserved for Step 4 unread session fact indicator on ChaimHeaderButton
  const [hasUnreadFact, setHasUnreadFact] = useState(false);

  const selectOutfit = useCallback((outfitId) => {
    if (!isValidChaimOutfit(outfitId)) return;
    setSelectedOutfitState(outfitId);
    setHasChosenOutfit(true);
    try {
      localStorage.setItem(CHAIM_OUTFIT_STORAGE_KEY, outfitId);
    } catch {
      // Private browsing: selection stays in memory for this session
    }
  }, []);

  const closeAllPanels = useCallback(() => {
    setIsMenuOpen(false);
    setIsWardrobeOpen(false);
    setIsFirstTimeWardrobe(false);
    setWardrobeOpenedFromTour(false);
    setIsFactOpen(false);
  }, []);

  const openMenu = useCallback(() => {
    setIsWardrobeOpen(false);
    setIsFirstTimeWardrobe(false);
    setWardrobeOpenedFromTour(false);
    setIsFactOpen(false);
    setIsMenuOpen(true);
  }, []);

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  const toggleMenu = useCallback(() => {
    setIsWardrobeOpen(false);
    setIsFirstTimeWardrobe(false);
    setWardrobeOpenedFromTour(false);
    setIsFactOpen(false);
    setIsMenuOpen((prev) => !prev);
  }, []);

  const openWardrobe = useCallback((options = {}) => {
    setIsMenuOpen(false);
    setIsFactOpen(false);
    setIsFirstTimeWardrobe(Boolean(options?.firstTime));
    setWardrobeOpenedFromTour(Boolean(options?.fromTour));
    setIsWardrobeOpen(true);
  }, []);

  const closeWardrobe = useCallback(() => {
    setIsWardrobeOpen(false);
    setIsFirstTimeWardrobe(false);
    setWardrobeOpenedFromTour(false);
  }, []);

  const openFact = useCallback(() => {
    setIsMenuOpen(false);
    setIsWardrobeOpen(false);
    setIsFirstTimeWardrobe(false);
    setWardrobeOpenedFromTour(false);
    setIsFactOpen(true);
  }, []);

  const startTour = useCallback(() => {
    setIsMenuOpen(false);
    setIsWardrobeOpen(false);
    setIsFirstTimeWardrobe(false);
    setWardrobeOpenedFromTour(false);
    setIsFactOpen(false);
    setIsTourActive(true);
  }, []);

  const endTour = useCallback(() => {
    setIsTourActive(false);
  }, []);

  const handleHeaderTrigger = useCallback(() => {
    if (!hasChosenOutfit) {
      openWardrobe({ firstTime: true });
      return;
    }
    toggleMenu();
  }, [hasChosenOutfit, openWardrobe, toggleMenu]);

  const value = useMemo(
    () => ({
      selectedOutfit,
      setSelectedOutfit: selectOutfit,
      selectOutfit,
      hasChosenOutfit,
      isMenuOpen,
      setIsMenuOpen,
      isWardrobeOpen,
      setIsWardrobeOpen,
      isFirstTimeWardrobe,
      wardrobeOpenedFromTour,
      isTourActive,
      setIsTourActive,
      isFactOpen,
      setIsFactOpen,
      hasUnreadFact,
      setHasUnreadFact,
      closeAllPanels,
      openMenu,
      closeMenu,
      toggleMenu,
      openWardrobe,
      closeWardrobe,
      openFact,
      startTour,
      endTour,
      handleHeaderTrigger,
    }),
    [
      selectedOutfit,
      selectOutfit,
      hasChosenOutfit,
      isMenuOpen,
      isWardrobeOpen,
      isFirstTimeWardrobe,
      wardrobeOpenedFromTour,
      isTourActive,
      isFactOpen,
      hasUnreadFact,
      closeAllPanels,
      openMenu,
      closeMenu,
      toggleMenu,
      openWardrobe,
      closeWardrobe,
      openFact,
      startTour,
      endTour,
      handleHeaderTrigger,
    ]
  );

  return (
    <ChaimContext.Provider value={value}>
      {children}
    </ChaimContext.Provider>
  );
};

export function useChaim() {
  const context = useContext(ChaimContext);
  if (!context) {
    throw new Error('useChaim must be used within a ChaimProvider');
  }
  return context;
}
