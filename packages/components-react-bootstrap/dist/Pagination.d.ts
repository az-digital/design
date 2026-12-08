import * as react from 'react';

/**
 * Props mirror `@az-digital/components-html`'s `renderPagination` so the HTML
 * and React implementations render equivalent markup from the same args,
 * except `onPageChange`, which only exists here: the HTML implementation
 * always renders links.
 */
type PaginationProps = {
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
declare function Pagination(props: PaginationProps): react.JSX.Element | null;

export { Pagination, type PaginationProps };
