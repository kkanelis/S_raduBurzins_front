import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from './api';

const SITE_THEME_CACHE_KEY = 'rb-site-theme';
export const SITE_THEME_QUERY_KEY = ['site-theme'];

function isThemeResponse(value) {
  return value !== null
    && typeof value === 'object'
    && Object.prototype.hasOwnProperty.call(value, 'theme')
    && (value.theme === null || (typeof value.theme === 'object' && typeof value.theme.key === 'string'));
}

function readCachedTheme() {
  try {
    const stored = localStorage.getItem(SITE_THEME_CACHE_KEY);
    if (!stored) return undefined;
    const parsed = JSON.parse(stored);
    return isThemeResponse(parsed) ? parsed : undefined;
  } catch (error) {
    console.warn('Neizdevās nolasīt saglabāto svētku dizainu.', error);
    return undefined;
  }
}

function saveCachedTheme(value) {
  try {
    localStorage.setItem(SITE_THEME_CACHE_KEY, JSON.stringify(value));
  } catch (error) {
    console.warn('Neizdevās saglabāt svētku dizainu.', error);
  }
}

export async function fetchSiteTheme() {
  const response = await api.get('/api/site-theme');
  if (!isThemeResponse(response.data)) {
    throw new Error('Svētku dizaina API atgrieza nederīgu atbildi.');
  }
  return response.data;
}

export function useSeasonalTheme() {
  const query = useQuery({
    queryKey: SITE_THEME_QUERY_KEY,
    queryFn: fetchSiteTheme,
    initialData: readCachedTheme,
    initialDataUpdatedAt: 0,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (query.data && isThemeResponse(query.data)) {
      saveCachedTheme(query.data);
    }
  }, [query.data]);

  return {
    theme: query.data?.theme ?? null,
    error: query.error ?? null,
    isLoading: query.isLoading,
  };
}
