import './lieldienas.css';
import { createParticleLayer, createSeasonBanner } from '../shared/seasonParts';

function nextTargetDate(month, day) {
  const today = new Date();
  const isPast = today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() > day);
  const year = isPast ? today.getFullYear() + 1 : today.getFullYear();
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export const previewTheme = {
  key: 'lieldienas',
  name: 'Lieldienas',
  snow: true,
  banner_title: 'Priecīgas Lieldienas!',
  banner_text: 'Pavasaris, olas un ģimenes kopā būšana.',
  countdown: {
    label: 'Līdz Lieldienām',
    target_date: nextTargetDate(4, 5),
  },
};

export const Decorations = createParticleLayer({ shapes: 'petals' });
export const HomeBanner = createSeasonBanner('lieldienas');

export default { previewTheme, Decorations, HomeBanner };
