// Ported from Arizona Bootstrap's navbar-az-fullscreen.js: on large screens,
// the open menu columns share the height of the tallest one, so their dividers
// line up, while each column can still scroll when the screen is short.

const DESKTOP_MEDIA_QUERY = '(min-width: 992px)';
const NAV_COL_SELECTOR = '.navbar-az-fullscreen-modal-menu-nav-col';
const PRIMARY_NAV = '.navbar-az-fullscreen-modal-menu-nav-col-primary > .navbar-az-fullscreen-nav-primary';
const SECONDARY_NAV = '.navbar-az-fullscreen-modal-menu-primary-submenu.collapse.show .navbar-az-fullscreen-modal-menu-nav-col-secondary > .navbar-az-fullscreen-nav-secondary';
const TERTIARY_NAV = '.navbar-az-fullscreen-modal-menu-secondary-submenu.collapse.show .navbar-az-fullscreen-modal-menu-nav-col-tertiary > .navbar-az-fullscreen-nav-tertiary';
const COLLAPSING_SUBMENU = '.navbar-az-fullscreen-modal-menu-submenu.collapsing';

type Target = { nav: HTMLElement; column: HTMLElement };

function isVisible(element: Element | null): element is HTMLElement {
  if (!(element instanceof HTMLElement) || element.getClientRects().length === 0) return false;
  const style = window.getComputedStyle(element);
  return style.display !== 'none' && style.visibility !== 'hidden';
}

const visibleColumns = (root: HTMLElement) => [...root.querySelectorAll(NAV_COL_SELECTOR)].filter(isVisible);

function visibleTargets(root: HTMLElement): Target[] {
  return visibleColumns(root).flatMap((column) => {
    const nav = column.querySelector(':scope > .nav');
    return isVisible(nav) ? [{ nav, column }] : [];
  });
}

function activeTargets(root: HTMLElement): Target[] {
  const seen = new Set<HTMLElement>();
  const targets: Target[] = [];
  for (const nav of root.querySelectorAll(`${PRIMARY_NAV}, ${SECONDARY_NAV}, ${TERTIARY_NAV}`)) {
    const column = nav.closest(NAV_COL_SELECTOR);
    if (isVisible(nav) && isVisible(column) && !seen.has(column)) {
      seen.add(column);
      targets.push({ nav, column });
    }
  }
  return targets.length > 0 ? targets : visibleTargets(root);
}

const px = (value: string) => {
  const number = Number.parseFloat(value);
  return Number.isFinite(number) ? number : 0;
};

function contentHeight(nav: HTMLElement) {
  const items = [...nav.querySelectorAll(':scope > .nav-item')];
  if (items.length === 0) return Math.ceil(nav.getBoundingClientRect().height);
  const style = window.getComputedStyle(nav);
  const itemsHeight = items.filter(isVisible).reduce((total, item) => total + item.getBoundingClientRect().height, 0);
  return Math.ceil(itemsHeight + px(style.paddingTop) + px(style.paddingBottom) + px(style.borderTopWidth) + px(style.borderBottomWidth));
}

function clearHeights(root: HTMLElement) {
  for (const column of root.querySelectorAll<HTMLElement>(NAV_COL_SELECTOR)) {
    column.style.height = '';
    column.style.maxHeight = '';
  }
}

/** Sizes the visible menu columns inside `root`, the dialog's content. */
export function synchronizeNavColumnHeights(root: HTMLElement) {
  if (!window.matchMedia?.(DESKTOP_MEDIA_QUERY).matches) {
    clearHeights(root);
    return;
  }
  const body = root.querySelector('.modal-body');
  if (!(body instanceof HTMLElement)) return;

  const transitioning = root.querySelector(COLLAPSING_SUBMENU) !== null;
  const targets = transitioning ? visibleTargets(root) : activeTargets(root);
  if (targets.length === 0) return;

  clearHeights(root);
  const tallest = Math.max(...targets.map(({ nav }) => contentHeight(nav)));
  const height = `${Math.min(tallest, body.clientHeight)}px`;
  const columns = transitioning ? visibleColumns(root) : [...new Set(targets.map(({ column }) => column))];
  for (const column of columns) {
    column.style.height = height;
    column.style.maxHeight = height;
  }
}
