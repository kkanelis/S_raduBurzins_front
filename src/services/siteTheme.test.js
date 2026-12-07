import { createElement } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import api from './api';
import { useSeasonalTheme } from './siteTheme';

vi.mock('./api', () => ({
  default: { get: vi.fn() },
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return function Wrapper({ children }) {
    return createElement(QueryClientProvider, { client: queryClient }, children);
  };
}

describe('useSeasonalTheme', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('returns null when the API reports no active theme', async () => {
    api.get.mockResolvedValue({ data: { theme: null } });

    const { result } = renderHook(() => useSeasonalTheme(), { wrapper: createWrapper() });

    await waitFor(() => expect(api.get).toHaveBeenCalledWith('/api/site-theme'));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.theme).toBeNull();
    expect(JSON.parse(localStorage.getItem('rb-site-theme'))).toEqual({ theme: null });
  });

  it('returns the cached theme when the API request fails', async () => {
    const cachedResponse = {
      theme: {
        key: 'christmas',
        name: 'Ziemassvētki',
        snow: true,
        countdown: { label: 'Līdz Ziemassvētkiem', target_date: '2026-12-24' },
      },
    };
    localStorage.setItem('rb-site-theme', JSON.stringify(cachedResponse));
    api.get.mockRejectedValue(new Error('API unavailable'));

    const { result } = renderHook(() => useSeasonalTheme(), { wrapper: createWrapper() });

    await waitFor(() => expect(api.get).toHaveBeenCalledWith('/api/site-theme'));
    expect(result.current.theme.key).toBe('christmas');
    await waitFor(() => expect(result.current.error).toBeInstanceOf(Error));
  });
});
