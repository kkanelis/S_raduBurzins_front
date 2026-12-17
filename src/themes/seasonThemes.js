import './shared/seasonalSkins.css';

export const seasonThemes = {
  christmas: () => import('./christmas'),
  lieldienas: () => import('./lieldienas'),
  janu: () => import('./janu'),
  valsts_svetki: () => import('./valsts_svetki'),
  helovins: () => import('./helovins'),
  jaungads: () => import('./jaungads'),
  valentindiena: () => import('./valentindiena'),
};
