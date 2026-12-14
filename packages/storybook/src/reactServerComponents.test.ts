// On the server, every export of a 'use client' module is a client reference,
// never the value itself. That's fine for a component, which React renders on
// the client, but a string constant exported there isn't a string to a Server
// Component. The Next.js fixture (packages/nextjs-server-components) checks the
// examples themselves.
import { describe, expect, it } from 'vitest';

const sources = import.meta.glob<string>('../../components-react-bootstrap/src/**/*.{ts,tsx}', { eager: true, query: '?raw', import: 'default' });
const modules = import.meta.glob<Record<string, unknown>>('../../components-react-bootstrap/src/**/*.{ts,tsx}', { eager: true });
const clientModules = Object.keys(sources).filter((path) => /^\s*['"]use client['"]/.test(sources[path]));

// A component is a PascalCase function, as JSX needs (a default export by its own
// name), or what forwardRef, memo or lazy returns, which is an object.
const wrappers = new Set([Symbol.for('react.forward_ref'), Symbol.for('react.memo'), Symbol.for('react.lazy')]);
function isComponent(name: string, value: unknown) {
  if (typeof value === 'object' && value !== null) return wrappers.has((value as { $$typeof?: symbol }).$$typeof as symbol);
  return typeof value === 'function' && /^[A-Z]/.test(name === 'default' ? value.name : name);
}

describe('React Bootstrap in Server Components', () => {
  it.each(clientModules.map((path) => [path.replace('../../components-react-bootstrap/', ''), path] as const))(
    "%s: a 'use client' module exports only components",
    (_name, path) => {
      const notComponents = Object.keys(modules[path]).filter((name) => !isComponent(name, modules[path][name]));
      expect(notComponents, 'move these to a module without the directive').toEqual([]);
    },
  );
});
