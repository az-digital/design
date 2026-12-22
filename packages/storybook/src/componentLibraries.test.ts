import { readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';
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

const stringsOf = (node: ts.Expression | undefined) =>
  node && ts.isArrayLiteralExpression(node) ? node.elements.filter(ts.isStringLiteralLike).map((element) => element.text) : [];

/** The property `name` of an object literal, looking through `as` and `satisfies`. */
function property(node: ts.Expression | undefined, name: string): ts.Expression | undefined {
  while (node && (ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isParenthesizedExpression(node))) node = node.expression;
  if (!node || !ts.isObjectLiteralExpression(node)) return undefined;
  const found = node.properties.find((member): member is ts.PropertyAssignment => ts.isPropertyAssignment(member) && member.name.getText() === name);
  return found?.initializer;
}

/**
 * The libraries that this story file's runnable stories are pinned to with
 * `globals: { library: '…' }`. Reads the file's syntax tree, so a comment, a
 * story that isn't exported, an object that isn't a story, or one that opts
 * out of tests with the `!test` tag doesn't count.
 */
function pinnedLibraries(source: string) {
  const file = ts.createSourceFile('story.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const metaTags: string[] = [];
  for (const statement of file.statements) {
    if (ts.isExportAssignment(statement)) metaTags.push(...stringsOf(property(statement.expression, 'tags')));
    // `const meta = {…}; export default meta;`
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        const exportedAsDefault = file.statements.some(
          (other) => ts.isExportAssignment(other) && ts.isIdentifier(other.expression) && other.expression.text === declaration.name.getText(),
        );
        if (exportedAsDefault) metaTags.push(...stringsOf(property(declaration.initializer, 'tags')));
      }
    }
  }
  if (metaTags.includes('!test')) return new Set<string>();

  const pinned = new Set<string>();
  for (const statement of file.statements) {
    if (!ts.isVariableStatement(statement) || !statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)) continue;
    for (const { initializer } of statement.declarationList.declarations) {
      const library = property(property(initializer, 'globals'), 'library');
      if (library && ts.isStringLiteralLike(library) && !stringsOf(property(initializer, 'tags')).includes('!test')) pinned.add(library.text);
    }
  }
  return pinned;
}

// A story's own accessibility check runs once, with the library it's pinned to
// (`globals: { library: 'web' }`) or else the default one. A library's design
// contract test also checks every variant it draws, so a library is covered by
// either a pinned story or a design contract test for the component.
describe('accessibility coverage of each library', () => {
  it('finds the default library', () => {
    expect(libraries.map((library) => library.key)).toContain(defaultLibrary);
  });

  it.each(storyFiles.map((file) => [file.path, file] as const))('%s: checks each library besides the default', (_path, { component, tags, source }) => {
    const pinned = pinnedLibraries(source);
    for (const key of tags.filter((tag) => tag !== defaultLibrary && !libraries.find((library) => library.key === tag)?.ref)) {
      const tested = Boolean(adapters.get(key)?.components[component]?.designContractTest);
      expect(pinned.has(key) || tested, `give ${key}'s adapter a design contract test for "${component}", or add an exported story with \`globals: { library: '${key}' }\` that runs in tests, so ${key} is checked for accessibility`).toBe(true);
    }
  });
});
