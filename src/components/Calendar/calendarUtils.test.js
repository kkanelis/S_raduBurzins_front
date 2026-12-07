import { describe, expect, it } from 'vitest';
import { getSeasonalHoliday } from './calendarUtils';

describe('getSeasonalHoliday', () => {
  it('returns Christmas labels only while the Christmas theme is active', () => {
    expect(getSeasonalHoliday(new Date(2026, 11, 24), 'christmas'))
      .toEqual({ label: 'Ziemassvētku vakars' });
    expect(getSeasonalHoliday(new Date(2026, 11, 25), 'christmas'))
      .toEqual({ label: 'Ziemassvētki' });
    expect(getSeasonalHoliday(new Date(2026, 11, 26), 'christmas'))
      .toEqual({ label: 'Otrie Ziemassvētki' });
    expect(getSeasonalHoliday(new Date(2026, 11, 25), null)).toBeNull();
    expect(getSeasonalHoliday(new Date(2026, 11, 27), 'christmas')).toBeNull();
  });
});
