import { escapeHtml } from './escapeHtml';

/**
 * Props mirror `@az-digital/components-react-bootstrap`'s `Pagination` so the two
 * implementations can be shown side by side from the same story args, except
 * that this one always renders links: React's `onPageChange` (button mode)
 * has no HTML-string equivalent.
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
   * Each link's `href`, with every `{page}` replaced by that item's page
   * number. Defaults to `?page={page}`.
   */
  hrefTemplate?: string;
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
 * Renders the Pagination as an HTML string: Arizona Bootstrap's `.pagination`,
 * arranged like Drupal's pager. `« First` and `‹ Prev` appear only after page
 * 1, and `Next ›` and `Last »` only before the last page. Returns an empty
 * string when `totalPages` is 1 or less.
 */
export function renderPagination(props: PaginationProps): string {
  const { label = 'Pagination', showCaption = true, hrefTemplate = '?page={page}' } = props;
  const totalPages = wholePages(props.totalPages);

  if (totalPages <= 1) {
    return '';
  }

  const current = clampPage(props.currentPage, totalPages);

  const item = (page: number, text: string, ariaLabel: string) => {
    const isCurrent = page === current;
    const href = escapeHtml(hrefTemplate.split('{page}').join(String(page)));

    return `<li class="${isCurrent ? 'page-item active' : 'page-item'}"><a class="page-link" href="${href}" aria-label="${escapeHtml(ariaLabel)}"${isCurrent ? ' aria-current="page"' : ''}>${escapeHtml(text)}</a></li>`;
  };

  const items: string[] = [];
  if (current > 1) {
    items.push(item(1, '« First', 'First page'), item(current - 1, '‹ Prev', 'Previous page'));
  }
  for (const entry of pageWindow(current, totalPages)) {
    items.push(
      typeof entry === 'number'
        ? item(entry, String(entry), `Page ${entry}`)
        : '<li class="page-item disabled" aria-hidden="true"><span class="page-link">…</span></li>',
    );
  }
  if (current < totalPages) {
    items.push(item(current + 1, 'Next ›', 'Next page'), item(totalPages, 'Last »', 'Last page'));
  }

  const caption = showCaption ? `\n  <p class="fst-italic mt-4 mb-0">Page ${current} of ${totalPages}</p>` : '';

  return `<nav aria-label="${escapeHtml(label)}">
  <ul class="pagination mb-0">
    ${items.join('\n    ')}
  </ul>${caption}
</nav>`;
}
