import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Settings from './Settings';
import { SeasonProvider } from '../../context/SeasonProvider';
import { AppearanceProvider } from '../../context/AppearanceProvider';

vi.mock('./PushNotificationSettings', () => ({ default: () => null }));
vi.mock('./CalendarReminderSettings', () => ({ default: () => null }));
vi.mock('../../context/useAuth', () => ({
  useAuth: () => ({ logout: vi.fn() }),
}));
vi.mock('../../services/siteTheme', () => ({
  useSeasonalTheme: () => ({ theme: null }),
}));

describe('Settings seasonal preference', () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.seasonDecorations;
  });

  afterEach(() => {
    cleanup();
    delete document.documentElement.dataset.seasonDecorations;
    delete document.documentElement.dataset.appearance;
  });

  it('disables decorations by default only after the user turns the switch off', () => {
    render(
      <MemoryRouter>
        <AppearanceProvider>
          <SeasonProvider>
            <Settings />
          </SeasonProvider>
        </AppearanceProvider>
      </MemoryRouter>,
    );

    const toggle = screen.getByRole('checkbox', { name: 'Svētku noskaņa (sniegs un dekorācijas)' });
    expect(toggle.checked).toBe(true);

    fireEvent.click(toggle);

    expect(toggle.checked).toBe(false);
    expect(document.documentElement.dataset.seasonDecorations).toBe('off');
    expect(localStorage.getItem('rb-seasonal-decorations-enabled')).toBe('false');
  });

  it('persists and applies the dark appearance preference', () => {
    render(
      <MemoryRouter>
        <AppearanceProvider>
          <SeasonProvider>
            <Settings />
          </SeasonProvider>
        </AppearanceProvider>
      </MemoryRouter>,
    );

    const toggle = screen.getByRole('checkbox', { name: 'Tumšais motīvs' });
    expect(toggle.checked).toBe(false);

    fireEvent.click(toggle);

    expect(toggle.checked).toBe(true);
    expect(document.documentElement.dataset.appearance).toBe('dark');
    expect(localStorage.getItem('rb-appearance')).toBe('dark');
  });
});
