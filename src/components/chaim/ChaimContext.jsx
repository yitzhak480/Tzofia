/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../../api';
import {
  CHAIM_DEFAULT_OUTFIT,
  CHAIM_OUTFIT_STORAGE_KEY,
  isValidChaimOutfit,
} from './chaimConfig';
import {
  CHAIM_SEED_FACTS,
  initSessionFact,
  pickNextUnseenFact,
  resolveChaimFactsPool,
  writeSessionFactRead,
} from './chaimFacts';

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
  const initialOutfit = useMemo(() => readStoredOutfit(), []);
  const initialFact = useMemo(() => initSessionFact(CHAIM_SEED_FACTS), []);

  const [selectedOutfit, setSelectedOutfitState] = useState(initialOutfit.outfit);
  const [hasChosenOutfit, setHasChosenOutfit] = useState(initialOutfit.hasChosen);

  const [facts, setFacts] = useState(CHAIM_SEED_FACTS);
  const [sessionFactId, setSessionFactId] = useState(initialFact.factId);
  const [hasUnreadFact, setHasUnreadFact] = useState(!initialFact.isRead);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isWardrobeOpen, setIsWardrobeOpen] = useState(false);
  const [isFirstTimeWardrobe, setIsFirstTimeWardrobe] = useState(false);
  const [wardrobeOpenedFromTour, setWardrobeOpenedFromTour] = useState(false);
  const [isTourActive, setIsTourActive] = useState(false);
  const [isFactOpen, setIsFactOpen] = useState(false);

  // Load facts from backend API and gracefully fall back / merge with seed facts
  useEffect(() => {
    let cancelled = false;
    api('/chaim-facts')
      .then((apiFacts) => {
        if (cancelled) return;
        const merged = resolveChaimFactsPool(apiFacts);
        setFacts(merged);
        setSessionFactId((currentId) => {
          if (currentId && merged.some((f) => f.id === currentId)) {
            return currentId;
          }
          const replacement = pickNextUnseenFact(merged);
          return replacement?.id ?? currentId;
        });
      })
      .catch(() => {
        // Offline or backend not yet updated: keep built-in seed facts silently
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const currentFact = useMemo(() => {
    if (!facts.length) return null;
    return facts.find((f) => f.id === sessionFactId) ?? facts[0];
  }, [facts, sessionFactId]);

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
    setHasUnreadFact(false);
    writeSessionFactRead(true);
  }, []);

  const closeFact = useCallback(() => {
    setIsFactOpen(false);
  }, []);

  const showAnotherFact = useCallback(() => {
    const next = pickNextUnseenFact(facts, currentFact?.id ?? null);
    if (next) {
      setSessionFactId(next.id);
    }
    setHasUnreadFact(false);
    writeSessionFactRead(true);
  }, [facts, currentFact]);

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
      facts,
      currentFact,
      hasUnreadFact,
      setHasUnreadFact,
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
      closeAllPanels,
      openMenu,
      closeMenu,
      toggleMenu,
      openWardrobe,
      closeWardrobe,
      openFact,
      closeFact,
      showAnotherFact,
      startTour,
      endTour,
      handleHeaderTrigger,
    }),
    [
      selectedOutfit,
      selectOutfit,
      hasChosenOutfit,
      facts,
      currentFact,
      hasUnreadFact,
      isMenuOpen,
      isWardrobeOpen,
      isFirstTimeWardrobe,
      wardrobeOpenedFromTour,
      isTourActive,
      isFactOpen,
      closeAllPanels,
      openMenu,
      closeMenu,
      toggleMenu,
      openWardrobe,
      closeWardrobe,
      openFact,
      closeFact,
      showAnotherFact,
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
