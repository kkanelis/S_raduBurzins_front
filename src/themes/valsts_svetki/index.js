import './valsts_svetki.css';
import { createParticleLayer, createSeasonBanner } from '../shared/seasonParts';

function nextTargetDate(month, day) {
  const today = new Date();
  const isPast = today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() > day);
  const year = isPast ? today.getFullYear() + 1 : today.getFullYear();
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export const previewTheme = {
  key: 'valsts_svetki',
  name: 'Valsts svētki',
  snow: true,
  banner_title: 'Priecīgus valsts svētkus!',
  banner_text: 'Mūsu zeme, mūsu valoda, mūsu ģimene.',
  countdown: {
    label: 'Līdz Latvijas dzimšanas dienai',
    target_date: nextTargetDate(11, 18),
  },
};

export const Decorations = createParticleLayer({ shapes: 'dots' });
export const HomeBanner = createSeasonBanner('valsts_svetki');

export default { previewTheme, Decorations, HomeBanner };
