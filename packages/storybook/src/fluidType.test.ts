import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * The fluid type scale in the built tokens.css, measured in Chromium at the `sm`
 * (576px) and `xl` (1200px) breakpoints, their midpoint (888px), and outside them.
 * A theme on a [data-az-theme] element overrides H1's mobile and desktop font
 * sizes; its fluid font size must run between those values instead of the root's.
 * The line height is a ratio of the font size, so it follows whatever size applies.
 */
const tokensCss = readFileSync(
  fileURLToPath(new URL('../../tokens/dist/tokens.css', import.meta.url)),
  'utf8',
);

const SUPPORTS = '(width: calc(1px * progress(1, 0, 2)))';
/** tokens.css as a browser without progress() reads it. */
const withoutProgress = tokensCss.replaceAll(SUPPORTS, '(not-a-property: none)');

const THEME = `
  [data-az-theme="test"] {
    --az-font-size-fluid-h1-min: 2.5rem; /* 40px */
    --az-font-size-h1: 3.75rem; /* 60px */
  }
  .sample {
    font-size: var(--az-font-size-fluid-h1);
    line-height: var(--az-line-height-h1);
  }
`;

const BODY = `
  <p class="sample" id="root">Root</p>
  <section data-az-theme="test"><div><p class="sample" id="theme">Theme</p></div></section>
`;

let browser: Browser;
beforeAll(async () => {
  browser = await chromium.launch();
});
afterAll(async () => {
  await browser?.close();
});

/** H1's line height as a multiple of its font size: 52px over 44px. */
const H1_RATIO = 1.1818;

/** H1's fluid font size and line height, in px, at one viewport width. */
async function measure(css: string, width: number) {
  const page = await browser.newPage({ viewport: { width, height: 600 } });
  try {
    await page.setContent(
      `<!doctype html><html data-az-theme="default"><head><style>${css}${THEME}</style></head><body>${BODY}</body></html>`,
    );
    return await page.evaluate(() => {
      const read = (id: string) => {
        const style = getComputedStyle(document.getElementById(id)!);
        return [parseFloat(style.fontSize), parseFloat(style.lineHeight)];
      };
      return { root: read('root'), theme: read('theme') };
    });
  } finally {
    await page.close();
  }
}

describe('fluid type scale', () => {
  const expectH1 = (measured: number[], size: number, digits: number) => {
    expect(measured[0]).toBeCloseTo(size, digits);
    expect(measured[1]).toBeCloseTo(size * H1_RATIO, digits);
  };

  it.each([
    // width, root font size, theme font size (px)
    [400, 36, 40],
    [576, 36, 40],
    [888, 40, 50],
    [1200, 44, 60],
    [1600, 44, 60],
  ])('at %ipx follows the root and a nested theme', async (width, root, theme) => {
    const result = await measure(tokensCss, width);
    expectH1(result.root, root, 1);
    expectH1(result.theme, theme, 1);
  }, 30_000);

  it.each([
    // Without progress(): the root keeps its fluid scale; a nested theme uses
    // its mobile value, then its desktop value from xl.
    [576, 36, 40],
    [888, 40, 40],
    [1199, 44, 40],
    [1200, 44, 60],
  ])('without progress(), at %ipx falls back', async (width, root, theme) => {
    const result = await measure(withoutProgress, width);
    expectH1(result.root, root, 0);
    expectH1(result.theme, theme, 1);
  }, 30_000);

  it('tests the same support condition tokens.css uses', () => {
    expect(tokensCss).toContain(`@supports ${SUPPORTS}`);
    expect(tokensCss).toContain(`@supports not ${SUPPORTS}`);
  });
});
