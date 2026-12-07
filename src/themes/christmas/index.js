import './christmas.css';
import SnowLayer from './SnowLayer';
import HomeBanner from './HomeBanner';

const today = new Date();
const nextChristmasYear = today.getMonth() > 11 || (today.getMonth() === 11 && today.getDate() > 24)
  ? today.getFullYear() + 1
  : today.getFullYear();

export const previewTheme = {
  key: 'christmas',
  name: 'Ziemassvētki',
  snow: true,
  banner_title: 'Priecīgus Ziemassvētkus!',
  banner_text: 'Lai izdevušies ziemassvētki!',
  countdown: {
    label: 'Līdz Ziemassvētkiem',
    target_date: `${nextChristmasYear}-12-24`,
  },
};

export const Decorations = SnowLayer;
export { HomeBanner };
