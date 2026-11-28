import { describe, expect, it } from 'vitest';
import { getCalendarMonthsInRange } from './calendarApi';

describe('getCalendarMonthsInRange', () => {
  it('includes each month crossed by the date range, including across years', () => {
    const startDate = new Date(2026, 10, 28);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 120);

    expect(getCalendarMonthsInRange(startDate, endDate)).toEqual([
      { year: 2026, month: 11 },
      { year: 2026, month: 12 },
      { year: 2027, month: 1 },
      { year: 2027, month: 2 },
      { year: 2027, month: 3 },
    ]);
  });
});
