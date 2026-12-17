import './janu.css';
import { createParticleLayer, createSeasonBanner } from '../shared/seasonParts';

function nextTargetDate(month, day) {
  const today = new Date();
  const isPast = today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() > day);
  const year = isPast ? today.getFullYear() + 1 : today.getFullYear();
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export const previewTheme = {
  key: 'janu',
  name: 'Jāņi',
  snow: true,
  banner_title: 'Priecīgus Jāņus!',
  banner_text: 'Līgo saule, līgo zāle, līgo mūsu sētiņa.',
  countdown: {
    label: 'Līdz Jāņiem',
    target_date: nextTargetDate(6, 24),
  },
};

export const Decorations = createParticleLayer({ shapes: 'leaves' });
export const HomeBanner = createSeasonBanner('janu');

export default { previewTheme, Decorations, HomeBanner };
