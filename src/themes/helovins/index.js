import './helovins.css';
import { createParticleLayer, createSeasonBanner } from '../shared/seasonParts';

function nextTargetDate(month, day) {
  const today = new Date();
  const isPast = today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() > day);
  const year = isPast ? today.getFullYear() + 1 : today.getFullYear();
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export const previewTheme = {
  key: 'helovins',
  name: 'Helovīns',
  snow: true,
  banner_title: 'Priecīgu Helovīnu!',
  banner_text: 'Ķirbji, maskas un stāsti vēlā vakarā.',
  countdown: {
    label: 'Līdz Helovīnam',
    target_date: nextTargetDate(10, 31),
  },
};

export const Decorations = createParticleLayer({ shapes: 'embers' });
export const HomeBanner = createSeasonBanner('helovins');

export default { previewTheme, Decorations, HomeBanner };
