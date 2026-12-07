import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { SeasonProvider } from './SeasonProvider';
import { useSeason } from './useSeason';
import { useSeasonalTheme } from '../services/siteTheme';

vi.mock('../services/siteTheme', () => ({
  useSeasonalTheme: vi.fn(),
}));

function SeasonControls() {
  const { decorationsEnabled, setDecorationsEnabled } = useSeason();
  const { search } = useLocation();

  return (
    <>
      <button type="button" onClick={() => setDecorationsEnabled(!decorationsEnabled)}>
        Pārslēgt dekorācijas
      </button>
      <output data-testid="search">{search}</output>
    </>
  );
}

function renderSeasonProvider(initialEntry) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <SeasonProvider>
        <SeasonControls />
      </SeasonProvider>
    </MemoryRouter>,
  );
}

describe('SeasonProvider', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    delete document.documentElement.dataset.season;
    delete document.documentElement.dataset.seasonDecorations;
    useSeasonalTheme.mockReturnValue({ theme: null });
    vi.stubGlobal('matchMedia', vi.fn(() => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })));
    vi.stubGlobal('requestAnimationFrame', vi.fn(() => 1));
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      setTransform: vi.fn(),
      clearRect: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    delete document.documentElement.dataset.season;
    delete document.documentElement.dataset.seasonDecorations;
  });

  it('applies a mapped preview, persists the decoration switch, and removes preview on close', async () => {
    renderSeasonProvider('/?season_preview=christmas');

    await waitFor(() => expect(document.documentElement.dataset.season).toBe('christmas'));
    expect(sessionStorage.getItem('rb-season-preview')).toBe('christmas');

    fireEvent.click(screen.getByRole('button', { name: 'Pārslēgt dekorācijas' }));
    expect(document.documentElement.dataset.seasonDecorations).toBe('off');
    expect(localStorage.getItem('rb-seasonal-decorations-enabled')).toBe('false');

    fireEvent.click(screen.getByRole('button', { name: 'Priekšskatījums · Aizvērt' }));
    await waitFor(() => expect(document.documentElement.dataset.season).toBeUndefined());
    expect(sessionStorage.getItem('rb-season-preview')).toBeNull();
    expect(screen.getByTestId('search').textContent).toBe('');
  });

  it('ignores a preview key that is not in the theme registry', () => {
    renderSeasonProvider('/?season_preview=helovins');

    expect(document.documentElement.dataset.season).toBeUndefined();
    expect(sessionStorage.getItem('rb-season-preview')).toBeNull();
  });

  it('uses the server theme and removes its dataset when the server returns no theme', async () => {
    useSeasonalTheme.mockReturnValue({
      theme: { key: 'christmas', snow: false },
    });
    const view = renderSeasonProvider('/');

    await waitFor(() => expect(document.documentElement.dataset.season).toBe('christmas'));
    useSeasonalTheme.mockReturnValue({ theme: null });
    view.rerender(
      <MemoryRouter initialEntries={['/']}>
        <SeasonProvider><SeasonControls /></SeasonProvider>
      </MemoryRouter>,
    );

    await waitFor(() => expect(document.documentElement.dataset.season).toBeUndefined());
  });
});
