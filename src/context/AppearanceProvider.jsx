import { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import AppearanceContext from './AppearanceContext';

const APPEARANCE_STORAGE_KEY = 'rb-appearance';

function readAppearance() {
  try {
    return localStorage.getItem(APPEARANCE_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch (error) {
    console.warn('Neizdevās nolasīt motīva iestatījumu.', error);
    return 'light';
  }
}

export function AppearanceProvider({ children }) {
  const [appearance, setAppearanceState] = useState(readAppearance);

  useLayoutEffect(() => {
    if (appearance === 'dark') {
      document.documentElement.dataset.appearance = 'dark';
    } else {
      delete document.documentElement.dataset.appearance;
    }
  }, [appearance]);

  const setAppearance = useCallback((nextAppearance) => {
    const next = nextAppearance === 'dark' ? 'dark' : 'light';
    setAppearanceState(next);
    try {
      localStorage.setItem(APPEARANCE_STORAGE_KEY, next);
    } catch (error) {
      console.warn('Neizdevās saglabāt motīva iestatījumu.', error);
    }
  }, []);

  const value = useMemo(() => ({ appearance, setAppearance }), [appearance, setAppearance]);

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}
