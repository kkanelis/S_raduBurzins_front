import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatBirthDate } from './formatBirthDate';

describe('formatBirthDate', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('keeps an ISO birth date on the same calendar day in negative UTC offsets', () => {
    vi.stubEnv('TZ', 'Pacific/Honolulu');

    expect(formatBirthDate('2000-06-07T00:00:00.000000Z'))
      .toBe(new Date(2000, 5, 7).toLocaleDateString('lv-LV', { day: 'numeric', month: 'long', year: 'numeric' }));
  });

  it('returns an empty string for invalid dates', () => {
    expect(formatBirthDate('2000-02-30')).toBe('');
  });
});
