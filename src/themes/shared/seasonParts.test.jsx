import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createSeasonBanner } from './seasonParts';
import { seasonThemes } from '../seasonThemes';

describe('createSeasonBanner', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the design key, title, text and countdown', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 5, 20, 12));

    const Banner = createSeasonBanner('janu');
    const markup = renderToStaticMarkup(createElement(Banner, {
      theme: {
        banner_title: 'Priecīgus Jāņus!',
        banner_text: 'Līgo saule, līgo zāle.',
        countdown: { label: 'Līdz Jāņiem', target_date: '2026-06-24' },
      },
    }));

    expect(markup).toContain('data-season-banner="janu"');
    expect(markup).toContain('janu-home-banner');
    expect(markup).toContain('Priecīgus Jāņus!');
    expect(markup).toContain('Līgo saule, līgo zāle.');
    expect(markup).toContain('Līdz Jāņiem 4 dienas');
  });

  it('renders nothing when the theme carries no banner data', () => {
    const Banner = createSeasonBanner('helovins');
    expect(renderToStaticMarkup(createElement(Banner, { theme: {} }))).toBe('');
    expect(renderToStaticMarkup(createElement(Banner, { theme: null }))).toBe('');
  });
});

describe('seasonThemes registry', () => {
  it('registers a loader for every implemented season', () => {
    expect(Object.keys(seasonThemes).sort()).toEqual([
      'christmas',
      'helovins',
      'janu',
      'jaungads',
      'lieldienas',
      'valentindiena',
      'valsts_svetki',
    ]);
  });

  it('every loader exposes a preview theme, decorations and a home banner', async () => {
    for (const [key, load] of Object.entries(seasonThemes)) {
      const module = await load();
      expect(module.previewTheme?.key, key).toBe(key);
      expect(typeof module.Decorations, key).toBe('function');
      expect(typeof module.HomeBanner, key).toBe('function');
    }
  });
});
