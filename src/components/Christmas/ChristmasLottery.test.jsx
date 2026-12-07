import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ChristmasLottery from './ChristmasLottery';
import api from '../../services/api';

vi.mock('../../context/useAuth', () => ({
  useAuth: () => ({ user: { id: 42 } }),
}));
vi.mock('../../context/useSeason', () => ({
  useSeason: () => ({ prefersReducedMotion: true }),
}));
vi.mock('../../services/api', () => ({
  default: { get: vi.fn() },
}));

describe('ChristmasLottery', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue({
      data: {
        assignments: [{
          year: new Date().getFullYear(),
          giver: { id: 42 },
          recipient: { name: 'Līga' },
        }],
      },
    });
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('handles rejected audio playback and respects reduced-motion preference', async () => {
    const play = vi.fn().mockRejectedValue(new Error('Audio is unavailable'));
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const audio = vi.fn(function AudioMock() {
      this.play = play;
    });
    vi.stubGlobal('Audio', audio);

    render(<ChristmasLottery />);
    const gift = await screen.findByRole('button', { name: '🎁' });

    vi.stubGlobal('setTimeout', vi.fn(() => 0));
    await act(async () => {
      fireEvent.click(gift);
      await Promise.resolve();
    });

    expect(audio).toHaveBeenCalledTimes(1);
    expect(play).toHaveBeenCalledTimes(1);
    expect(warning).toHaveBeenCalledWith('Neizdevās atskaņot svētku skaņu.', expect.any(Error));
    expect(gift.className).not.toContain('animate-spin');
  });

  it('redirects users who are not selected for the lottery', async () => {
    api.get.mockRejectedValueOnce({ response: { status: 403 } });

    render(
      <MemoryRouter initialEntries={['/christmas']}>
        <Routes>
          <Route path="/christmas" element={<ChristmasLottery />} />
          <Route path="/RegWelcome" element={<p>Sākums</p>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Sākums')).toBeTruthy();
    expect(screen.queryByText('Slepenais vecītis')).toBeNull();
  });
});
