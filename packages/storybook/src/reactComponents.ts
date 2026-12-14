// Whether a module export is a React component, for the Server Component checks.
// A component is a function named in PascalCase, as JSX needs, or what
// forwardRef, memo or lazy returns, which is an object. A default export is
// judged by the component's own name: `export default function Card` is one,
// `export default function formatHref` isn't.
const WRAPPERS = new Set([Symbol.for('react.forward_ref'), Symbol.for('react.memo'), Symbol.for('react.lazy')]);

export function isComponent(name: string, value: unknown): boolean {
  if (typeof value === 'object' && value !== null) {
    return WRAPPERS.has((value as { $$typeof?: symbol }).$$typeof as symbol);
  }
  if (typeof value !== 'function') return false;
  return /^[A-Z]/.test(name === 'default' ? value.name : name);
}
