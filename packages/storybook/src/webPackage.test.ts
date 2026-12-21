import { readFileSync } from 'node:fs';
import { chromium, type Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Checks @az-digital/components-web's built package as a site gets it, not the
// TypeScript source Storybook reads.
const webPackage = new URL('../../components-web/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, webPackage), 'utf8');
const manifest = JSON.parse(read('package.json'));
const tokensCss = readFileSync(new URL('../../tokens/dist/tokens.css', import.meta.url), 'utf8');

// The module specifiers a built file imports from, such as "lit".
const importedFrom = (code: string) =>
  [...code.matchAll(/(?:^|[;\s])(?:import|export)\s*(?:[^'"]*?\sfrom\s*)?["']([^"']+)["']/g)].map(([, specifier]) => specifier);

let browser: Browser;
beforeAll(async () => {
  browser = await chromium.launch();
});
afterAll(async () => {
  await browser?.close();
});

describe('the built Web Components package', () => {
  it('is publishable, with its JavaScript, types and CDN bundle exported', () => {
    expect(manifest.private).toBeUndefined();
    expect(manifest.exports['.']).toMatchObject({ types: './dist/types/index.d.ts', default: './dist/index.js' });
    expect(manifest.exports['./react']).toEqual({ types: './dist/types/react.d.ts' });
    expect(manifest.exports['./cdn']).toBe('./dist/cdn/components-web.js');
  });

  it('imports only Lit, for the site to share, from dist/index.js', () => {
    expect(new Set(importedFrom(read('dist/index.js')))).toEqual(new Set(['lit']));
  });

  it('imports nothing from the CDN bundle', () => {
    expect(importedFrom(read('dist/cdn/components-web.js'))).toEqual([]);
  });

  it('declares the elements for React and the DOM', () => {
    const react = read('dist/types/react.d.ts');
    for (const tag of ['az-brand-header', 'az-brand-header-button', 'az-button']) {
      expect(react).toContain(`'${tag}'`);
    }
    expect(read('dist/types/az-brand-header.d.ts')).toContain('HTMLElementTagNameMap');
  });

  it('draws the elements on a plain HTML page from the CDN bundle, with no bundler', async () => {
    const origin = 'https://cdn.example.test';
    const files: Record<string, [string, string]> = {
      '/tokens.css': ['text/css', tokensCss],
      '/layout.css': ['text/css', read('dist/layout.css')],
      '/components-web.js': ['text/javascript', read('dist/cdn/components-web.js')],
      '/': ['text/html', `<!doctype html>
        <html lang="en">
          <head>
            <link rel="stylesheet" href="${origin}/tokens.css">
            <link rel="stylesheet" href="${origin}/layout.css">
            <script type="module" src="${origin}/components-web.js"></script>
          </head>
          <body>
            <az-brand-header>
              <az-brand-header-button label="Menu"></az-brand-header-button>
            </az-brand-header>
            <main class="az-container"><az-button>Apply</az-button></main>
          </body>
        </html>`],
    };
    const page = await browser.newPage({ viewport: { width: 400, height: 600 } });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    try {
      await page.route(`${origin}/**`, (route) => {
        const [contentType, body] = files[new URL(route.request().url()).pathname];
        return route.fulfill({ contentType, body });
      });
      await page.goto(`${origin}/`);
      await page.waitForFunction(() => customElements.get('az-brand-header') && customElements.get('az-button'));

      const drawn = await page.evaluate(async () => {
        const header = document.querySelector('az-brand-header') as HTMLElement & { updateComplete: Promise<boolean> };
        await header.updateComplete;
        const shadow = header.shadowRoot!;
        return {
          logo: shadow.querySelector('.logo img')?.getAttribute('src'),
          content: shadow.querySelector('.content')?.className,
          fill: getComputedStyle(shadow.querySelector('.header')!).backgroundColor,
          button: Boolean(document.querySelector('az-button')!.shadowRoot!.querySelector('button')),
        };
      });
      expect(errors).toEqual([]);
      expect(drawn.logo).toMatch(/wordmark/);
      expect(drawn.content).toBe('az-container content');
      expect(drawn.fill).not.toBe('rgba(0, 0, 0, 0)');
      expect(drawn.button).toBe(true);
    } finally {
      await page.close();
    }
  });
});
