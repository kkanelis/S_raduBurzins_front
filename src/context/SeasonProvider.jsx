import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSeasonalTheme } from '../services/siteTheme';
import SeasonContext from './SeasonContext';
import { seasonThemes } from '../themes/seasonThemes';

const DECORATIONS_STORAGE_KEY = 'rb-seasonal-decorations-enabled';
const PREVIEW_STORAGE_KEY = 'rb-season-preview';

function isKnownSeason(key) {
  return typeof key === 'string' && Object.hasOwn(seasonThemes, key);
}

function readDecorationsPreference() {
  try {
    const value = localStorage.getItem(DECORATIONS_STORAGE_KEY);
    return value === null ? true : value === 'true';
  } catch (error) {
    console.warn('Neizdevās nolasīt svētku noskaņas iestatījumu.', error);
    return true;
  }
}

function readStoredPreview() {
  try {
    const key = sessionStorage.getItem(PREVIEW_STORAGE_KEY);
    return isKnownSeason(key) ? key : null;
  } catch (error) {
    console.warn('Neizdevās nolasīt svētku dizaina priekšskatījumu.', error);
    return null;
  }
}

function savePreview(key) {
  try {
    sessionStorage.setItem(PREVIEW_STORAGE_KEY, key);
  } catch (error) {
    console.warn('Neizdevās saglabāt svētku dizaina priekšskatījumu.', error);
  }
}

function clearStoredPreview() {
  try {
    sessionStorage.removeItem(PREVIEW_STORAGE_KEY);
  } catch (error) {
    console.warn('Neizdevās aizvērt svētku dizaina priekšskatījumu.', error);
  }
}

function getPreviewFromSearch(search) {
  const key = new URLSearchParams(search).get('season_preview');
  return isKnownSeason(key) ? key : null;
}

export function SeasonProvider({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme: serverTheme } = useSeasonalTheme();
  const [previewKey, setPreviewKey] = useState(
    () => getPreviewFromSearch(location.search) || readStoredPreview(),
  );
  const [themeModule, setThemeModule] = useState(null);
  const [decorationsEnabled, setDecorationsEnabled] = useState(readDecorationsPreference);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => typeof window !== 'undefined'
      && typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const keyFromUrl = getPreviewFromSearch(location.search);
    if (keyFromUrl) {
      savePreview(keyFromUrl);
      setPreviewKey(keyFromUrl);
    }
  }, [location.search]);

  const seasonKey = previewKey || (isKnownSeason(serverTheme?.key) ? serverTheme.key : null);

  useEffect(() => {
    let active = true;
    setThemeModule(null);

    if (!seasonKey || !isKnownSeason(seasonKey)) return undefined;

    seasonThemes[seasonKey]()
      .then((module) => {
        if (active) setThemeModule(module);
      })
      .catch((error) => {
        console.error(`Neizdevās ielādēt svētku dizainu "${seasonKey}".`, error);
      });

    return () => {
      active = false;
    };
  }, [seasonKey]);

  useEffect(() => {
    const root = document.documentElement;
    if (seasonKey) root.dataset.season = seasonKey;
    else delete root.dataset.season;
    root.dataset.seasonDecorations = decorationsEnabled ? 'on' : 'off';

    return () => {
      delete root.dataset.season;
      delete root.dataset.seasonDecorations;
    };
  }, [seasonKey, decorationsEnabled]);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = (event) => setPrefersReducedMotion(event.matches);
    setPrefersReducedMotion(mediaQuery.matches);

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', updatePreference);
      return () => mediaQuery.removeEventListener('change', updatePreference);
    }

    mediaQuery.addListener(updatePreference);
    return () => mediaQuery.removeListener(updatePreference);
  }, []);

  const updateDecorations = useCallback((enabled) => {
    setDecorationsEnabled(enabled);
    try {
      localStorage.setItem(DECORATIONS_STORAGE_KEY, String(enabled));
    } catch (error) {
      console.warn('Neizdevās saglabāt svētku noskaņas iestatījumu.', error);
    }
  }, []);

  const closePreview = useCallback(() => {
    setPreviewKey(null);
    clearStoredPreview();
    const searchParams = new URLSearchParams(location.search);
    searchParams.delete('season_preview');
    const search = searchParams.toString();
    navigate({
      pathname: location.pathname,
      search: search ? `?${search}` : '',
      hash: location.hash,
    }, { replace: true });
  }, [location.hash, location.pathname, location.search, navigate]);

  const activeTheme = previewKey
    ? themeModule?.previewTheme || null
    : serverTheme;
  const contextValue = useMemo(() => ({
    theme: activeTheme,
    themeKey: seasonKey,
    isPreview: Boolean(previewKey),
    decorationsEnabled,
    prefersReducedMotion,
    setDecorationsEnabled: updateDecorations,
    closePreview,
    HomeBanner: themeModule?.HomeBanner || null,
  }), [
    activeTheme,
    closePreview,
    decorationsEnabled,
    prefersReducedMotion,
    previewKey,
    seasonKey,
    themeModule,
    updateDecorations,
  ]);
  const Decorations = themeModule?.Decorations;

  return (
    <SeasonContext.Provider value={contextValue}>
      {children}
      {Decorations && activeTheme?.snow !== false && decorationsEnabled && !prefersReducedMotion && (
        <Decorations />
      )}
      {previewKey && (
        <button
          type="button"
          onClick={closePreview}
          className="fixed right-3 top-20 z-[90] rounded-full border border-[var(--season-gold,#c9a24d)] bg-[var(--season-pine,#2f4a3c)] px-4 py-2 text-sm font-bold text-white shadow-lg transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--season-gold,#c9a24d)]"
        >
          Priekšskatījums · Aizvērt
        </button>
      )}
    </SeasonContext.Provider>
  );
}
