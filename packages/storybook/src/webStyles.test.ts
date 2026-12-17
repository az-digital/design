import { readFileSync } from 'node:fs';
import { chromium, type Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

type DimensionToken = { $value: string };
type TokenSource = {
  az: {
    breakpoint: Record<string, DimensionToken>;
    container: { 'max-width': Record<string, DimensionToken> };
  };
};

const webPackage = new URL('../../components-web/', import.meta.url);
const tokenSource: TokenSource = JSON.parse(readFileSync(new URL('../../tokens/tokens.json', import.meta.url), 'utf8'));
const tokenSet = tokenSource.az;
const tokensCss = readFileSync(new URL('../../tokens/dist/tokens.css', import.meta.url), 'utf8');
const stylesheet = (name: string) => readFileSync(new URL(`dist/${name}`, webPackage), 'utf8');

let browser: Browser;
beforeAll(async () => {
  browser = await chromium.launch();
});
afterAll(async () => {
  await browser?.close();
});

describe('built Web Components stylesheets', () => {
  it('outputs split and combined readable and minified stylesheets', () => {
    for (const name of ['layout', 'typography', 'components']) {
      const readable = stylesheet(`${name}.css`);
      const minified = stylesheet(`${name}.min.css`);
      expect(minified.length).toBeLessThan(readable.length);
    }

    const combined = stylesheet('components.css');
    expect(combined.indexOf('@layer az.layout')).toBeLessThan(combined.indexOf('@layer az.typography'));
  });

  it('applies container widths at the token-defined breakpoints in both output formats', async () => {
    const page = await browser.newPage({ viewport: { width: 400, height: 600 } });
    try {
      for (const name of ['layout.css', 'layout.min.css']) {
        await page.setContent(`<style>${tokensCss}</style><style>${stylesheet(name)}</style><main class="az-container"></main>`);
        let previousMaxWidth = 'none';

        for (const [breakpoint, token] of Object.entries(tokenSet.breakpoint)) {
          const width = Number.parseFloat(token.$value);
          await page.setViewportSize({ width: width - 1, height: 600 });
          expect(await page.locator('.az-container').evaluate((element) => getComputedStyle(element).maxWidth)).toBe(previousMaxWidth);

          await page.setViewportSize({ width, height: 600 });
          const expected = tokenSet.container['max-width'][breakpoint].$value;
          expect(await page.locator('.az-container').evaluate((element) => getComputedStyle(element).maxWidth)).toBe(expected);
          previousMaxWidth = expected;
        }
      }
    } finally {
      await page.close();
    }
  });

  it('gives headings and their visual classes the same block margins', async () => {
    const page = await browser.newPage();
    try {
      const levels = [1, 2, 3, 4, 5, 6];
      const samples = levels.map((level) =>
        `<h${level}>Heading</h${level}><p class="h${level} az-headings-serif">Heading style</p>`,
      ).join('');
      await page.setContent(`<!doctype html><style>${tokensCss}${stylesheet('typography.css')}</style>
        <main>${samples}</main>`);

      const margins = await page.locator('main > *').evaluateAll((elements) =>
        elements.map((element) => {
          const { marginBlockStart, marginBlockEnd } = getComputedStyle(element);
          return [marginBlockStart, marginBlockEnd];
        }),
      );
      expect(margins).toEqual(levels.flatMap((level) => {
        const expected = ['24px', level === 1 ? '24px' : '16px'];
        return [expected, expected];
      }));
    } finally {
      await page.close();
    }
  });
});
