import { forwardRef, lazy, memo } from 'react';
import { describe, expect, it } from 'vitest';
import { isComponent } from './reactComponents';

function Card() {
  return null;
}
function formatHref() {
  return '';
}

describe('isComponent', () => {
  it.each([
    ['a PascalCase function', 'Card', Card],
    ['forwardRef', 'Card', forwardRef(Card)],
    ['memo', 'Card', memo(Card)],
    ['lazy', 'Card', lazy(async () => ({ default: Card }))],
    ['a default-exported component', 'default', Card],
  ])('accepts %s', (_case, name, value) => {
    expect(isComponent(name, value)).toBe(true);
  });

  it.each([
    ['a string', 'fullscreenNavigationOffsetClassName', 'navbar-az-fullscreen-fixed-top-offset'],
    ['a camelCase function', 'formatHref', formatHref],
    ['a default-exported helper', 'default', formatHref],
    ['a default-exported string', 'default', 'value'],
    ['a plain object', 'Links', { href: '/' }],
  ])('rejects %s', (_case, name, value) => {
    expect(isComponent(name, value)).toBe(false);
  });
});
