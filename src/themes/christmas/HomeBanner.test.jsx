import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import HomeBanner from './HomeBanner';

describe('Christmas HomeBanner countdown', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('uses "dienas" for a seventeen-day countdown', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 7, 12));

    const markup = renderToStaticMarkup(createElement(HomeBanner, {
      theme: {
        countdown: {
          label: 'Līdz Ziemassvētkiem',
          target_date: '2026-12-24',
        },
      },
    }));

    expect(markup).toContain('Līdz Ziemassvētkiem 17 dienas');
  });

  it('uses the singular form for a one-day countdown', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 7, 12));

    const markup = renderToStaticMarkup(createElement(HomeBanner, {
      theme: {
        countdown: {
          label: 'Līdz Ziemassvētkiem',
          target_date: '2026-12-08',
        },
      },
    }));

    expect(markup).toContain('Līdz Ziemassvētkiem 1 diena');
  });
});
