import './jaungads.css';
import { createParticleLayer, createSeasonBanner } from '../shared/seasonParts';

function nextTargetDate(month, day) {
  const today = new Date();
  const isPast = today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() > day);
  const year = isPast ? today.getFullYear() + 1 : today.getFullYear();
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export const previewTheme = {
  key: 'jaungads',
  name: 'Jaungads',
  snow: true,
  banner_title: 'Laimīgu Jauno gadu!',
  banner_text: 'Lai jaunais gads nes mieru un prieku.',
  countdown: {
    label: 'Līdz Jaungadam',
    target_date: nextTargetDate(1, 1),
  },
};

export const Decorations = createParticleLayer({ shapes: 'embers' });
export const HomeBanner = createSeasonBanner('jaungads');

export default { previewTheme, Decorations, HomeBanner };
