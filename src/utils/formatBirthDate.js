export function formatBirthDate(value) {
  if (!value) return '';

  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  if (!year || !month || !day) return '';

  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return '';

  return date.toLocaleDateString('lv-LV', { day: 'numeric', month: 'long', year: 'numeric' });
}
