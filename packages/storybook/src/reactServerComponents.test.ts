// Fast checks that React code from this repo works in a React Server Component,
// such as a Next.js App Router page. They catch known mistakes early; the
// Next.js fixture (packages/nextjs-server-components) builds every example to
// catch the rest.
import { describe, expect, it, vi } from 'vitest';
import { isComponent } from './reactComponents';
import { reactExamples } from './reactExamples';

vi.mock('@az-digital/storybook-addon-libraries', async () => (await import('./storyModulesInNode')).libraryAddon);

const examples = await reactExamples();

// Each module of the React Bootstrap package, by path, with its source and its exports.
const sources = import.meta.glob<string>('../../components-react-bootstrap/src/**/*.{ts,tsx}', { eager: true, query: '?raw', import: 'default' });
const modules = import.meta.glob<Record<string, unknown>>('../../components-react-bootstrap/src/**/*.{ts,tsx}', { eager: true });
const clientModules = Object.keys(sources).filter((path) => /^\s*['"]use client['"]/.test(sources[path]));

describe('React code in Server Components', () => {
  it('finds the React Bootstrap examples', () => {
    expect(examples.length).toBeGreaterThan(0);
  });

  // Every react-bootstrap module is a client module, so in a Server Component
  // `Card.Body` is a lookup on a client reference and comes back undefined.
  // react-bootstrap exports each part by name: `CardBody`. An example that's a
  // client component ('use client') can use either.
  const serverExamples = examples.filter((example) => !/^\s*'use client';/.test(example.source));
  it.each(serverExamples.map((example) => [`${example.title} › ${example.story}`, example] as const))(
    '%s: Show code uses named imports, not dot notation',
    (_name, { source }) => {
      expect(source.match(/<\/?[A-Z]\w*\.[A-Z]\w*/g) ?? []).toEqual([]);
    },
  );

  // On the server, every export of a 'use client' module is a client reference,
  // never the value itself: a string constant exported there isn't a string.
  it.each(clientModules.map((path) => [path.replace('../../components-react-bootstrap/', ''), path] as const))(
    "%s: a 'use client' module exports only components",
    (_name, path) => {
      const notComponents = Object.entries(modules[path])
        .filter(([name, value]) => !isComponent(name, value))
        .map(([name]) => name);
      expect(notComponents, 'move these to a module without the directive').toEqual([]);
    },
  );
});
