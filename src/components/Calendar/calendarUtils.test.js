import { describe, expect, it } from 'vitest';
import { SEASONAL_HOLIDAY_LEGEND_LABELS, getSeasonalHoliday } from './calendarUtils';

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

  it.each([
    ['lieldienas', new Date(2026, 3, 5), 'Lieldienas'],
    ['janu', new Date(2026, 5, 24), 'Jāņi'],
    ['valsts_svetki', new Date(2026, 10, 18), 'Latvijas dzimšanas diena'],
    ['helovins', new Date(2026, 9, 31), 'Helovīns'],
    ['jaungads', new Date(2026, 11, 31), 'Vecgada vakars'],
    ['jaungads', new Date(2027, 0, 1), 'Jaunais gads'],
    ['valentindiena', new Date(2027, 1, 14), 'Valentīndiena'],
  ])('returns the %s holiday on its own day', (seasonKey, date, label) => {
    expect(getSeasonalHoliday(date, seasonKey)).toEqual({ label });
  });

  it('does not leak one season\'s holidays into another', () => {
    expect(getSeasonalHoliday(new Date(2026, 11, 25), 'janu')).toBeNull();
    expect(getSeasonalHoliday(new Date(2026, 5, 24), 'christmas')).toBeNull();
  });

  it('has a calendar legend label for every implemented season', () => {
    expect(Object.keys(SEASONAL_HOLIDAY_LEGEND_LABELS).sort()).toEqual([
      'christmas',
      'helovins',
      'janu',
      'jaungads',
      'lieldienas',
      'valentindiena',
      'valsts_svetki',
    ]);
  });
});
