import { readFileSync } from 'node:fs';
import { chromium, type Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * The Web Components library's built layout.css, the file sites load, drawn in
 * Chromium with tokens.css. CSS variables can't be used in media queries, so the
 * build writes each breakpoint as a number; these tests hold those numbers, and
 * the container widths and grid they switch, to the az.breakpoint, az.container
 * and az.grid design tokens.
 */
const tokensCss = readFileSync(new URL('../../tokens/dist/tokens.css', import.meta.url), 'utf8');
const layoutCss = readFileSync(new URL('../../components-web/dist/layout.css', import.meta.url), 'utf8');

/** A token's value in tokens.css, as written there. */
function token(name: string) {
  const match = tokensCss.match(new RegExp(`--${name}:\\s*([^;]+);`));
  if (!match) throw new Error(`--${name} isn't in tokens.css`);
  return match[1].trim();
}

// Each breakpoint, and the container max width it switches to.
const breakpoints = ['sm', 'md', 'lg', 'xl', 'xxl'].map((name) => ({
  name,
  min: parseFloat(token(`az-breakpoint-${name}`)),
  maxWidth: parseFloat(token(`az-container-max-width-${name}`)),
}));

let browser: Browser;
beforeAll(async () => {
  browser = await chromium.launch();
});
afterAll(async () => {
  await browser?.close();
});

/** The container's and grid's drawn sizes at one viewport width. */
async function measure(width: number) {
  const page = await browser.newPage({ viewport: { width, height: 400 } });
  try {
    await page.setContent(`<!doctype html><style>body { margin: 0; } ${tokensCss}${layoutCss}</style>
      <div class="az-container"><div class="az-grid">${'<div></div>'.repeat(12)}</div></div>`);
    return await page.evaluate(() => {
      const container = document.querySelector('.az-container')!;
      const grid = getComputedStyle(document.querySelector('.az-grid')!);
      return {
        width: container.getBoundingClientRect().width,
        padding: parseFloat(getComputedStyle(container).paddingLeft),
        columns: grid.gridTemplateColumns.split(' ').length,
        gap: parseFloat(grid.columnGap),
      };
    });
  } finally {
    await page.close();
  }
}

describe('layout.css', () => {
  it('uses only CSS variables that tokens.css defines', () => {
    const used = [...new Set([...layoutCss.matchAll(/var\((--[a-z0-9-]+)/g)].map((match) => match[1]))];
    expect(used.filter((name) => !tokensCss.includes(`${name}:`))).toEqual([]);
  });

  it('switches the container width at each az.breakpoint token, to its az.container.max-width token', () => {
    const queries = [...layoutCss.matchAll(/@media \(min-width: (\d+)px\) \{\s*:where\(\.az-container\) \{\s*max-width: var\(--az-container-max-width-([a-z]+)\);\s*\}/g)].map(
      (match) => ({ min: Number(match[1]), name: match[2] }),
    );
    expect(queries).toEqual(breakpoints.map(({ name, min }) => ({ min, name })));
  });

  it.each(breakpoints)('draws the container $maxWidth px wide from $name ($min px), and narrower just below it', async ({ min, maxWidth }) => {
    const index = breakpoints.findIndex((breakpoint) => breakpoint.min === min);
    const below = await measure(min - 1);
    expect(below.width).toBe(index === 0 ? min - 1 : breakpoints[index - 1].maxWidth);
    const at = await measure(min);
    expect(at.width).toBe(maxWidth);
  }, 30_000);

  it('draws the grid in az.grid.columns columns, with an az.grid.gutter gap and half a gutter at each edge', async () => {
    const gutter = parseFloat(token('az-spacing-300'));
    const { columns, gap, padding } = await measure(1200);
    expect(token('az-grid-gutter')).toBe('var(--az-spacing-300)');
    expect({ columns, gap, padding }).toEqual({ columns: Number(token('az-grid-columns')), gap: gutter, padding: gutter / 2 });
  }, 30_000);
});
