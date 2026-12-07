import { act, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ProfileAvatar from './ProfileAvatar';
import api from '../../services/api';

vi.mock('../../services/api', () => ({
  default: { get: vi.fn() },
}));

describe('ProfileAvatar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockReset();
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: vi.fn(() => 'blob:profile-avatar'),
      revokeObjectURL: vi.fn(),
    });
  });

  it('loads the authenticated avatar and falls back to initials when unavailable', async () => {
    let resolveAvatar;
    api.get.mockReturnValue(new Promise((resolve) => {
      resolveAvatar = resolve;
    }));

    const user = {
      first_name: 'Jānis',
      last_name: 'Bērziņš',
      avatar_path: 'avatars/janis.png',
      updated_at: '2026-11-20T09:00:00.000000Z',
    };

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const { rerender } = render(
      <QueryClientProvider client={queryClient}>
        <ProfileAvatar user={user} />
      </QueryClientProvider>,
    );

    expect(screen.getByText('JB')).toBeTruthy();
    expect(api.get).toHaveBeenCalledWith('/api/profile/avatar', expect.objectContaining({
      responseType: 'blob',
      params: { v: user.updated_at },
    }));

    await act(async () => {
      resolveAvatar({ data: new Blob(['image']) });
    });

    expect((await screen.findByRole('img', { name: 'Jānis Bērziņš' })).getAttribute('src')).toBe('blob:profile-avatar');

    api.get.mockRejectedValueOnce(new Error('Avatar unavailable'));
    rerender(
      <QueryClientProvider client={queryClient}>
        <ProfileAvatar user={{ ...user, updated_at: '2026-11-21T09:00:00.000000Z' }} />
      </QueryClientProvider>,
    );

    expect(await screen.findByText('JB')).toBeTruthy();
  });

  it('shares profile media requests for matching user and version', async () => {
    api.get.mockResolvedValue({ data: new Blob(['image']) });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const user = {
      id: 7,
      first_name: 'Jānis',
      last_name: 'Bērziņš',
      avatar_path: 'avatars/janis.png',
      updated_at: '2026-11-20T09:00:00.000000Z',
    };

    render(
      <QueryClientProvider client={queryClient}>
        <>
          <ProfileAvatar user={user} />
          <ProfileAvatar user={user} />
        </>
      </QueryClientProvider>,
    );

    expect(await screen.findAllByRole('img', { name: 'Jānis Bērziņš' })).toHaveLength(2);
    expect(api.get).toHaveBeenCalledTimes(1);
    expect(api.get).toHaveBeenCalledWith('/api/users/7/avatar', expect.objectContaining({
      params: { v: user.updated_at },
    }));
  });
});
