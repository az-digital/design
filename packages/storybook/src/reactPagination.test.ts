import { createElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { Pagination, type PaginationProps } from '../../components-react-bootstrap/src';
import adapter from '../../components-react-bootstrap/storybook/adapter';
import { renderPagination } from '../../components-html/src/Pagination';

type ItemProps = { 'aria-label'?: string; onClick?: () => void; href?: string };

// Pagination has no hooks, so calling it returns its element tree. That lets a
// node test reach each item's click handler without a DOM.
function items(props: PaginationProps): ReactElement<ItemProps>[] {
  const found: ReactElement<ItemProps>[] = [];
  const walk = (node: ReactNode) => {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!isValidElement<ItemProps & { children?: ReactNode }>(node)) return;
    if (node.type === 'a' || node.type === 'button') found.push(node);
    walk(node.props.children);
  };
  walk(Pagination(props));
  return found;
}

const item = (props: PaginationProps, ariaLabel: string) => {
  const match = items(props).find((element) => element.props['aria-label'] === ariaLabel);
  if (!match) throw new Error(`No item labeled "${ariaLabel}"`);
  return match;
};

describe('React Pagination', () => {
  it('renders buttons that call onPageChange with the page they go to', () => {
    const onPageChange = vi.fn();
    const props = { currentPage: 5, totalPages: 20, onPageChange };

    expect(items(props).every((element) => element.type === 'button')).toBe(true);

    item(props, 'Page 7').props.onClick?.();
    item(props, 'Previous page').props.onClick?.();
    item(props, 'Last page').props.onClick?.();
    expect(onPageChange.mock.calls).toEqual([[7], [4], [20]]);
  });

  it('renders links with no click handlers when given hrefTemplate, even with onPageChange', () => {
    const onPageChange = vi.fn();
    const props = { currentPage: 5, totalPages: 20, hrefTemplate: '?page={page}&sort={page}', onPageChange };

    const elements = items(props);
    expect(elements.every((element) => element.type === 'a' && element.props.onClick === undefined)).toBe(true);
    expect(item(props, 'Page 7').props.href).toBe('?page=7&sort=7');

    const markup = renderToStaticMarkup(createElement(Pagination, props));
    expect(markup).not.toContain('<button');
    expect(markup).toContain('aria-current="page" href="?page=5&amp;sort=5"');
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it('truncates a fractional page count, in both libraries', () => {
    const props = { currentPage: 3, totalPages: 2.5, hrefTemplate: '?page={page}' };
    const markup = renderToStaticMarkup(createElement(Pagination, props));
    expect(markup).toContain('aria-label="Page 2" aria-current="page" href="?page=2"');
    expect(markup).toContain('aria-label="Previous page" href="?page=1"');
    expect(markup).toContain('Page 2 of 2');
    expect(markup).not.toContain('2.5');

    const html = renderPagination(props);
    expect(html).toContain('href="?page=2" aria-label="Page 2" aria-current="page"');
    expect(html).toContain('Page 2 of 2');
    expect(html).not.toContain('2.5');

    expect(renderPagination({ currentPage: 1, totalPages: 1.9 })).toBe('');
    expect(renderToStaticMarkup(createElement(Pagination, { currentPage: 1, totalPages: Number.NaN }))).toBe('');
  });

  it('renders nothing for a single page', () => {
    expect(renderToStaticMarkup(createElement(Pagination, { currentPage: 1, totalPages: 1 }))).toBe('');
  });

  it('generates React usage that keeps quotes in its strings', () => {
    const source = adapter.components.pagination.source({
      currentPage: 2,
      totalPages: 5,
      label: 'Results "archive"',
      hrefTemplate: '?q="a&b"&page={page}',
    });
    expect(source).toBe(
      '<Pagination currentPage={2} totalPages={5} label={"Results \\"archive\\""} hrefTemplate={"?q=\\"a&b\\"&page={page}"} />',
    );
  });
});
