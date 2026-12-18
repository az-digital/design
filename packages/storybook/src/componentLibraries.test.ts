import { readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { configureLibraries, discoverLibraries } from '@az-digital/storybook-addon-libraries/node';
import type { LibraryAdapter } from '@az-digital/storybook-addon-libraries';

const storybookDir = fileURLToPath(new URL('../', import.meta.url));
const libraries = discoverLibraries(storybookDir);
const requiredSections = ['## What it is / Best for', '## Install / use', '## How it consumes design tokens', '## Contribute to it', '## Verification'];

const adapters = new Map<string, LibraryAdapter>(
  await Promise.all(
    libraries
      .filter((library): library is (typeof libraries)[number] & { adapterFile: string } => Boolean(library.adapterFile))
      .map(async (library) => [library.key, (await import(pathToFileURL(library.adapterFile).href)).default] as const),
  ),
);

// Each story file that uses componentStories: its component id and its lib:* tags.
const storyFiles = Object.entries(
  import.meta.glob('../stories/**/*.stories.{ts,tsx,js,jsx,mjs}', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>,
).flatMap(([path, source]) => {
  const component = source.match(/componentStories\(\s*(['"])([^'"]+)\1/)?.[2];
  if (!component) return [];
  const tags = [...(source.match(/^ {2}tags: \[([^\]]*)\]/m)?.[1] ?? '').matchAll(/'lib:([^']+)'/g)].map((match) => match[1]);
  return [{ path: relative(storybookDir, resolve(storybookDir, 'src', path)), component, tags, source }];
});

describe('component libraries', () => {
  it('registers Arizona Bootstrap and Web Components', () => {
    expect(libraries.map((library) => library.key)).toEqual(expect.arrayContaining(['html', 'web']));
  });

  it.each(libraries.map((library) => [library.packageName, library] as const))('%s has an adapter or a ref', (_name, library) => {
    expect(Boolean(library.adapterFile) !== Boolean(library.ref)).toBe(true);
    if (library.adapterFile) expect(adapters.get(library.key)?.components).toBeTypeOf('object');
  });

  it.each(libraries.map((library) => [library.packageName, library] as const))('%s has a README with the standard sections', (_name, library) => {
    expect(library.readme, 'set azDesign.library.readme').toBeTruthy();
    const readme = readFileSync(library.readme, 'utf8');
    for (const section of requiredSections) expect(readme).toContain(section);
  });

  it('finds component stories to check', () => {
    expect(storyFiles.length).toBeGreaterThan(0);
  });

  it.each(storyFiles.map((file) => [file.path, file] as const))('%s: every lib:* tag has the component', (_path, { component, tags }) => {
    expect(tags.length, 'list the libraries the component has as lib:* tags').toBeGreaterThan(0);
    for (const key of tags) {
      const library = libraries.find((candidate) => candidate.key === key);
      expect(library, `no library is registered as "${key}"`).toBeDefined();
      if (library?.ref) continue;
      expect(adapters.get(key)?.components[component], `${library?.packageName}'s adapter has no "${component}"`).toBeDefined();
    }
  });
});

// The library the stories draw with until the toolbar picks another: the
// Library addon's `default` option in main.ts, resolved the way the addon does.
const { default: mainConfig } = await import('../.storybook/main');
const libraryAddon = mainConfig.addons?.find(
  (addon): addon is { name: string; options?: Record<string, unknown> } => typeof addon !== 'string' && addon.name.includes('storybook-addon-libraries'),
);
const { defaultLibrary } = configureLibraries(libraries, libraryAddon?.options);

/** Source text with its comments blanked, so a commented-out example can't satisfy a check. */
const withoutComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\/|(^|[^:\\])\/\/.*$/gm, '$1');
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);

// Accessibility checks run each story once, with the library it's pinned to
// (`globals: { library: 'web' }`) or else the default one, so a library that's
// never pinned would never be checked, however many components it has.
describe('accessibility coverage of each library', () => {
  it('finds the default library', () => {
    expect(libraries.map((library) => library.key)).toContain(defaultLibrary);
  });

  it.each(storyFiles.map((file) => [file.path, file] as const))('%s: has a story pinned to each library besides the default', (_path, { tags, source }) => {
    const code = withoutComments(source);
    for (const key of tags.filter((tag) => tag !== defaultLibrary && !libraries.find((library) => library.key === tag)?.ref)) {
      expect(code, `add a story with \`globals: { library: '${key}' }\` so ${key} is checked for accessibility`).toMatch(
        new RegExp(String.raw`export\s+const\s+\w+[^=]*=\s*\{[^]*?globals:\s*\{\s*library:\s*['"]${escapeRegExp(key)}['"]`),
      );
    }
  });
});
