import api from '../../services/api';

export function calendarMonthQueryKey(year, month) {
  return ['calendar-month', year, month];
}

export function getCalendarMonthsInRange(startDate, endDate) {
  const month = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
  const lastMonth = new Date(endDate.getFullYear(), endDate.getMonth(), 1);
  const months = [];

  while (month <= lastMonth) {
    months.push({
      year: month.getFullYear(),
      month: month.getMonth() + 1,
    });
    month.setMonth(month.getMonth() + 1);
  }

  return months;
}

export async function fetchCalendarMonth(year, month) {
  const response = await api.get('/api/calendar/month', { params: { year, month } });
  return response.data;
}
