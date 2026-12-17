import './valentindiena.css';
import { createParticleLayer, createSeasonBanner } from '../shared/seasonParts';

function nextTargetDate(month, day) {
  const today = new Date();
  const isPast = today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() > day);
  const year = isPast ? today.getFullYear() + 1 : today.getFullYear();
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export const previewTheme = {
  key: 'valentindiena',
  name: 'Valentīndiena',
  snow: true,
  banner_title: 'Priecīgu Valentīndienu!',
  banner_text: 'Pasaki siltu vārdu tiem, ko mīli.',
  countdown: {
    label: 'Līdz Valentīndienai',
    target_date: nextTargetDate(2, 14),
  },
};

export const Decorations = createParticleLayer({ shapes: 'petals' });
export const HomeBanner = createSeasonBanner('valentindiena');

export default { previewTheme, Decorations, HomeBanner };
