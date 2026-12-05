import type { ReactNode } from 'react';

/**
 * Props mirror `@az-digital/components-html`'s `renderPagination` so the HTML
 * and React implementations render equivalent markup from the same args,
 * except `onPageChange`, which only exists here: the HTML implementation
 * always renders links.
 */
export type PaginationProps = {
  /** The current page, 1-based. Clamped into `1..totalPages`. */
  currentPage: number;
  /** How many pages there are, truncated to a whole number. Nothing renders when this is 1 or less. */
  totalPages: number;
  /** The `<nav>`'s `aria-label`. Defaults to `Pagination`. */
  label?: string;
  /** Renders `Page {current} of {total}` below the list. Defaults to `true`. */
  showCaption?: boolean;
  /**
   * Renders each item as a link (`<a class="page-link">`), with every `{page}`
   * in this string replaced by that item's page number, such as
   * `?page={page}`. Takes precedence over `onPageChange`.
   */
  hrefTemplate?: string;
  /**
   * When there's no `hrefTemplate`, items are `<button type="button">`s that
   * call this with the page they go to.
   */
  onPageChange?: (page: number) => void;
};

/** One entry in the row of numbered items: a page number, or an ellipsis on a truncated side. */
type PageWindowEntry = number | 'ellipsis-start' | 'ellipsis-end';

/** How many numbered items to show at most, as in Drupal's pager. */
const WINDOW_SIZE = 9;

/** A page count as a whole number, so 2.5 pages is 2; NaN is 0. */
function wholePages(totalPages: number): number {
  return Math.trunc(totalPages) || 0;
}

function clampPage(page: number, totalPages: number): number {
  return Math.min(Math.max(1, Math.trunc(page) || 1), Math.max(1, totalPages));
}

/** Up to `WINDOW_SIZE` page numbers centered on `current`, with an ellipsis on each truncated side. */
function pageWindow(current: number, totalPages: number): PageWindowEntry[] {
  const count = Math.min(WINDOW_SIZE, totalPages);
  const first = Math.min(Math.max(1, current - Math.floor((count - 1) / 2)), totalPages - count + 1);
  const last = first + count - 1;

  const entries: PageWindowEntry[] = [];
  if (first > 1) entries.push('ellipsis-start');
  for (let page = first; page <= last; page++) entries.push(page);
  if (last < totalPages) entries.push('ellipsis-end');
  return entries;
}

/**
 * Arizona Digital pagination: Arizona Bootstrap's `.pagination`, arranged
 * like Drupal's pager. `« First` and `‹ Prev` appear only after page 1, and
 * `Next ›` and `Last »` only before the last page.
 *
 * Hand-rolled rather than wrapping `react-bootstrap`'s `Pagination`: it's
 * markup and class names, and has no hooks, so like `Button` it stays
 * usable from a React Server Component when given `hrefTemplate` (an
 * `onClick` is only attached in `onPageChange` mode).
 */
export function Pagination(props: PaginationProps) {
  const { label = 'Pagination', showCaption = true, hrefTemplate, onPageChange } = props;
  const totalPages = wholePages(props.totalPages);

  if (totalPages <= 1) {
    return null;
  }

  const current = clampPage(props.currentPage, totalPages);

  const item = (key: string, page: number, content: ReactNode, ariaLabel: string) => {
    const isCurrent = page === current;
    const common = {
      className: 'page-link',
      'aria-label': ariaLabel,
      'aria-current': isCurrent ? ('page' as const) : undefined,
    };

    return (
      <li key={key} className={isCurrent ? 'page-item active' : 'page-item'}>
        {hrefTemplate !== undefined ? (
          <a {...common} href={hrefTemplate.split('{page}').join(String(page))}>
            {content}
          </a>
        ) : (
          <button {...common} type="button" onClick={onPageChange ? () => onPageChange(page) : undefined}>
            {content}
          </button>
        )}
      </li>
    );
  };

  return (
    <nav aria-label={label}>
      <ul className="pagination mb-0">
        {current > 1 && item('first', 1, '« First', 'First page')}
        {current > 1 && item('previous', current - 1, '‹ Prev', 'Previous page')}
        {pageWindow(current, totalPages).map((entry) =>
          typeof entry === 'number' ? (
            item(`page-${entry}`, entry, entry, `Page ${entry}`)
          ) : (
            <li key={entry} className="page-item disabled" aria-hidden="true">
              <span className="page-link">…</span>
            </li>
          ),
        )}
        {current < totalPages && item('next', current + 1, 'Next ›', 'Next page')}
        {current < totalPages && item('last', totalPages, 'Last »', 'Last page')}
      </ul>
      {showCaption && (
        <p className="fst-italic mt-4 mb-0">
          Page {current} of {totalPages}
        </p>
      )}
    </nav>
  );
}
