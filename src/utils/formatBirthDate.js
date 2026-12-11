export function getBirthDateParts(value) {
  if (typeof value !== 'string' || !value) return null;

  if (value.length > 10 && /(?:Z|[+-]\d{2}:\d{2})$/i.test(value)) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;

    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Riga',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    const dateParts = Object.fromEntries(parts.map(({ type, value: part }) => [type, Number(part)]));
    return { year: dateParts.year, month: dateParts.month, day: dateParts.day };
  }

  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  if (!year || !month || !day) return null;

  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;

  return { year, month, day };
}

export function formatBirthDate(value) {
  const parts = getBirthDateParts(value);
  if (!parts) return '';

  return new Date(parts.year, parts.month - 1, parts.day)
    .toLocaleDateString('lv-LV', { day: 'numeric', month: 'long', year: 'numeric' });
}
