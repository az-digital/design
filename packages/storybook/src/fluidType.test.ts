import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser } from 'playwright';
import { compile, Logger } from 'sass-embedded';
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

const webTypographyCss = readFileSync(new URL('../../components-web/src/typography.css', import.meta.url), 'utf8');

/** Arizona Bootstrap compiled on its own, without local patches or tokens.css. */
const modules = fileURLToPath(new URL('../../../node_modules', import.meta.url));
const arizonaBootstrapCss = compile(`${modules}/arizona-bootstrap/scss/arizona-bootstrap.scss`, {
  loadPaths: [modules],
  logger: Logger.silent,
}).css;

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
    line-height: var(--az-line-height-120);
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

/** H1's line height as a multiple of its font size. */
const H1_RATIO = 1.2;

/** H1's fluid font size and line height, in px, at one viewport width, with an optional theme on `<html>`. */
async function measure(css: string, width: number, rootTheme?: string) {
  const page = await browser.newPage({ viewport: { width, height: 600 } });
  try {
    await page.setContent(
      `<!doctype html><html${rootTheme ? ` data-az-theme="${rootTheme}"` : ''}><head><style>${css}${THEME}</style></head><body>${BODY}</body></html>`,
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

  it('styles both heading samples with the Web Components typography stylesheet', async () => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 600 } });
    try {
      await page.setContent(`<!doctype html><style>${tokensCss}${webTypographyCss}</style>
        <h1>Sans heading</h1>
        <section class="az-headings-serif"><span class="h1">Serif sample</span></section>`);
      const headings = await page.locator('h1, .h1').evaluateAll((elements) =>
        elements.map((element) => {
          const style = getComputedStyle(element);
          return {
            family: style.fontFamily.split(',')[0],
            size: parseFloat(style.fontSize),
            lineHeight: parseFloat(style.lineHeight),
            weight: style.fontWeight,
          };
        }),
      );
      expect(headings).toEqual([
        { family: 'proxima-nova', size: 44, lineHeight: 52.8, weight: '600' },
        { family: 'garamond-premier-pro', size: 48, lineHeight: 57.6, weight: '600' },
      ]);
    } finally {
      await page.close();
    }
  }, 30_000);

  it('sets the heading mode on the page, a region or one heading, nearest first', async () => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 600 } });
    try {
      await page.setContent(`<!doctype html><html class="az-headings-serif"><style>${tokensCss}${webTypographyCss}
        #override { font-size: 10px; }</style>
        <h1 id="page">Page</h1>
        <section class="az-headings-sans">
          <h1 id="region">Region</h1>
          <h1 id="element" class="az-headings-serif">Element</h1>
        </section>
        <h1 id="override">Unlayered override</h1></html>`);
      const read = (id: string) =>
        page.locator(`#${id}`).evaluate((element) => {
          const style = getComputedStyle(element);
          return [style.fontFamily.split(',')[0], parseFloat(style.fontSize)];
        });
      expect(await read('page')).toEqual(['garamond-premier-pro', 48]);
      expect(await read('region')).toEqual(['proxima-nova', 44]);
      expect(await read('element')).toEqual(['garamond-premier-pro', 48]);
      expect(await read('override')).toEqual(['garamond-premier-pro', 10]);
    } finally {
      await page.close();
    }
  }, 30_000);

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

  it.each([
    [576, 40],
    [888, 50],
    [1200, 60],
  ])('at %ipx follows a theme on <html>', async (width, size) => {
    const result = await measure(tokensCss, width, 'test');
    expectH1(result.root, size, 1);
  }, 30_000);

  it.each([
    [576, 40],
    [1199, 40],
    [1200, 60],
  ])('without progress(), at %ipx follows a theme on <html>', async (width, size) => {
    const result = await measure(withoutProgress, width, 'test');
    expectH1(result.root, size, 1);
  }, 30_000);

  it.each([
    // width, then H1 to H6 (px)
    [400, [36, 32, 28, 26, 22, 18]],
    [888, [40, 35, 30, 27, 22, 18]],
    [1600, [44, 38, 32, 28, 22, 18]],
  ])('in Arizona Bootstrap without tokens.css, at %ipx headings keep their sizes', async (width, sizes) => {
    const page = await browser.newPage({ viewport: { width, height: 600 } });
    try {
      const headings = sizes.map((_, index) => `<h${index + 1}>Heading</h${index + 1}>`).join('');
      await page.setContent(`<!doctype html><html><head><style>${arizonaBootstrapCss}</style></head><body>${headings}</body></html>`);
      const measured = await page.evaluate(() =>
        [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((heading) => parseFloat(getComputedStyle(heading).fontSize)),
      );
      measured.forEach((size, index) => expect(size).toBeCloseTo(sizes[index], 1));
    } finally {
      await page.close();
    }
  }, 30_000);

  it('tests the same support condition tokens.css uses', () => {
    expect(tokensCss).toContain(`@supports ${SUPPORTS}`);
    expect(tokensCss).toContain(`@supports not ${SUPPORTS}`);
  });
});
