import { escapeHtml } from './escapeHtml';

export type FullscreenNavigationLink = {
  label: string;
  href: string;
  /** Marks the link for the page being viewed. Its parent sections start expanded. */
  current?: boolean;
  /** Child links. The menu shows up to three levels. */
  children?: FullscreenNavigationLink[];
};

export type FullscreenNavigationUtilityLink = Omit<FullscreenNavigationLink, 'children'>;

export type FullscreenNavigationUtilityGroup = {
  /** Shown before the links on large screens. */
  heading: string;
  /** Names the group's submenu on small screens. Defaults to `heading`. */
  mobileHeading?: string;
  links: FullscreenNavigationUtilityLink[];
};

export type FullscreenNavigationSearchPlacement = 'bar' | 'dialog';

export type FullscreenNavigationProps = {
  /** The site's main sections, up to three levels deep. */
  links: FullscreenNavigationLink[];
  /** Calls to action, shown in the bar on large screens and at the top of the menu on small screens. */
  actions?: FullscreenNavigationUtilityLink[];
  /** Up to two groups of utility links, below the main menu. */
  utilityGroups?: [FullscreenNavigationUtilityGroup] | [FullscreenNavigationUtilityGroup, FullscreenNavigationUtilityGroup];
  /** The URL of the official white University wordmark. Leave it out to hide the wordmark. */
  wordmarkSrc?: string;
  /**
   * The site's search form markup, for the bar on large screens and for the menu.
   * Each form needs its own ids. Leave it out for a site without search.
   */
  renderSearch?: (placement: FullscreenNavigationSearchPlacement) => string;
};

const FOOTER_IDS = ['navbar-az-fullscreen-modal-footer-top', 'navbar-az-fullscreen-modal-footer-bottom'] as const;

const inTrail = (link: FullscreenNavigationLink): boolean => Boolean(link.current || link.children?.some(inTrail));
const hasChildren = (link: FullscreenNavigationLink) => Boolean(link.children?.length);
const indent = (markup: string, spaces: number) => markup.replaceAll('\n', `\n${' '.repeat(spaces)}`);

function navLink(link: FullscreenNavigationUtilityLink) {
  const current = link.current ? ' active" aria-current="page' : '';
  return `<a class="nav-link${current}" href="${escapeHtml(link.href)}">
  <span class="nav-link-text">${escapeHtml(link.label)}</span>
</a>`;
}

const listItems = (links: FullscreenNavigationUtilityLink[]) =>
  links.map((link) => `<li class="nav-item">\n  ${indent(navLink(link), 2)}\n</li>`).join('\n');

const actionsList = (actions: FullscreenNavigationUtilityLink[], className: string) =>
  `<ul class="navbar-nav navbar-az-fullscreen-actions${className ? ` ${className}` : ''}">\n  ${indent(listItems(actions), 2)}\n</ul>`;

const wordmark = (src: string) => `<a class="navbar-brand" href="https://www.arizona.edu" title="The University of Arizona homepage">
  <img alt="The University of Arizona Wordmark Logo White" src="${escapeHtml(src)}" fetchpriority="high">
</a>`;

const toggleIcon = '<span class="nav-toggle-icon" aria-hidden="true"></span>';

function collapseToggle(label: string, target: string, expanded: boolean) {
  return `<button class="btn nav-toggle nav-toggle-separated${expanded ? '' : ' collapsed'}" type="button" data-bs-toggle="collapse" data-bs-target="#${target}" aria-expanded="${expanded}" aria-controls="${target}" aria-label="Toggle ${escapeHtml(label)} submenu">
  ${toggleIcon}
</button>`;
}

function tertiarySubmenu(child: FullscreenNavigationLink, id: string, parentId: string, expanded: boolean) {
  return `<div class="navbar-az-fullscreen-modal-menu-submenu navbar-az-fullscreen-modal-menu-secondary-submenu collapse${expanded ? ' show' : ''}" id="${id}" data-bs-parent="#${parentId}">
  <div class="navbar-az-fullscreen-modal-menu-submenu-inner">
    <div class="navbar-az-fullscreen-modal-menu-nav-col navbar-az-fullscreen-modal-menu-nav-col-tertiary">
      <ul class="nav navbar-az-fullscreen-nav-tertiary" aria-label="${escapeHtml(child.label)} submenu">
        ${indent(listItems(child.children ?? []), 8)}
      </ul>
    </div>
  </div>
</div>`;
}

function secondaryItem(child: FullscreenNavigationLink, p: number, s: number) {
  const parts = [navLink(child)];
  if (hasChildren(child)) {
    const id = `az-navbar-az-fullscreen-${p}-secondary-${s}-content`;
    const expanded = inTrail(child);
    parts.push(collapseToggle(child.label, id, expanded), tertiarySubmenu(child, id, `az-navbar-az-fullscreen-${p}-secondary-nav`, expanded));
  }
  return `<li class="nav-item">\n  ${indent(parts.join('\n'), 2)}\n</li>`;
}

function primaryItem(link: FullscreenNavigationLink, p: number) {
  const parts = [navLink(link)];
  if (hasChildren(link)) {
    const id = `az-navbar-az-fullscreen-primary-${p}-content`;
    const expanded = inTrail(link);
    const children = (link.children ?? []).map((child, i) => secondaryItem(child, p, i + 1)).join('\n');
    parts.push(
      collapseToggle(link.label, id, expanded),
      `<div class="navbar-az-fullscreen-modal-menu-submenu navbar-az-fullscreen-modal-menu-primary-submenu collapse${expanded ? ' show' : ''}" id="${id}" data-bs-parent="#az-navbar-az-fullscreen-primary-accordion">
  <div class="navbar-az-fullscreen-modal-menu-submenu-inner">
    <div class="col-lg-6 navbar-az-fullscreen-modal-menu-nav-col navbar-az-fullscreen-modal-menu-nav-col-secondary">
      <ul class="nav navbar-az-fullscreen-nav-secondary" id="az-navbar-az-fullscreen-${p}-secondary-nav" aria-label="${escapeHtml(link.label)}">
        ${indent(children, 8)}
      </ul>
    </div>
  </div>
</div>`,
    );
  }
  return `<div class="nav-item">\n  ${indent(parts.join('\n'), 2)}\n</div>`;
}

function mobilePrimaryItem(link: FullscreenNavigationLink, p: number) {
  const parts = [navLink(link)];
  if (hasChildren(link)) {
    parts.push(`<button class="btn nav-toggle nav-toggle-separated collapsed" type="button" data-az-menu-element="#az-navbar-az-fullscreen-primary-${p}-content" aria-controls="navbar-az-fullscreen-nav-mobile-col" aria-label="Toggle ${escapeHtml(link.label)} submenu">
  ${toggleIcon}
</button>`);
  }
  return `<div class="nav-item">\n  ${indent(parts.join('\n'), 2)}\n</div>`;
}

function footer(group: FullscreenNavigationUtilityGroup, id: string) {
  const mobileHeading = escapeHtml(group.mobileHeading ?? group.heading);
  return `<div class="modal-footer d-lg-flex" id="${id}">
  <nav class="navbar d-none d-lg-flex" aria-labelledby="${id}-label">
    <div class="container-lg">
      <ul class="navbar-nav">
        <li class="nav-item">
          <h2 class="navbar-brand" id="${id}-label">${escapeHtml(group.heading)}:</h2>
        </li>
        ${indent(listItems(group.links), 8)}
      </ul>
    </div>
  </nav>
  <button type="button" class="btn navbar navbar-az-fullscreen-mobile-footer-btn d-lg-none" aria-controls="navbar-az-fullscreen-nav-mobile-col" aria-label="Toggle ${mobileHeading} submenu" data-az-menu-element="#${id}">
    <span class="navbar-az-fullscreen-mobile-footer-btn-text">
      <span class="h2 navbar-brand">${mobileHeading}</span>
    </span>
    <span class="nav-toggle collapsed navbar-az-fullscreen-mobile-footer-btn-icon">
      ${toggleIcon}
    </span>
  </button>
</div>`;
}

const lines = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join('\n');

/**
 * The fixed site bar and fullscreen site menu, in Arizona Bootstrap's markup. It needs
 * Arizona Bootstrap's JavaScript bundle, which opens the menu and runs its mobile pages.
 */
export function renderFullscreenNavigation({ links, actions = [], utilityGroups, wordmarkSrc, renderSearch }: FullscreenNavigationProps): string {
  const mark = wordmarkSrc && wordmark(wordmarkSrc);
  const search = renderSearch && `<div class="d-none d-lg-block w-100">
  ${indent(renderSearch('bar'), 2)}
</div>
<button class="btn az-search-toggle d-lg-none" type="button" data-bs-toggle="modal" data-bs-target="#navbar-az-fullscreen-menu" aria-controls="navbar-az-fullscreen-menu" aria-label="Search site">
  <span class="az-search-icon" aria-hidden="true"></span>
</button>`;

  const bar = `<nav class="navbar navbar-az-fullscreen fixed-top" aria-label="Main navigation">
  <div class="container-lg">
    ${indent(lines(
      mark,
      actionsList(actions, 'd-none d-lg-flex ms-auto me-3'),
      `<div class="az-search ms-auto ms-lg-0"${search ? ' role="search"' : ''}>${search ? `\n  ${indent(search, 2)}\n` : ''}</div>`,
      `<button class="navbar-toggler" type="button" data-bs-toggle="modal" data-bs-target="#navbar-az-fullscreen-menu" aria-controls="navbar-az-fullscreen-menu" aria-label="Open site menu">
  <span class="navbar-toggler-icon"></span>
</button>`,
    ), 4)}
  </div>
</nav>`;

  const header = `<div class="modal-header">
  <div class="navbar navbar-az-fullscreen">
    <div class="container-lg">
      ${indent(lines(
        mark,
        actionsList(actions, 'd-none d-lg-flex ms-auto me-3'),
        `<div class="az-search ms-auto d-lg-none">
  <div class="btn az-search-toggle invisible">
    <span class="az-search-icon" aria-hidden="true"></span>
  </div>
</div>`,
        `<button class="navbar-toggler" type="button" data-bs-dismiss="modal" aria-label="Close site menu">
  <span class="navbar-toggler-icon" aria-hidden="true"></span>
</button>`,
      ), 6)}
    </div>
  </div>${renderSearch ? `
  <div class="container-lg">
    <div class="az-search">
      ${indent(renderSearch('dialog'), 6)}
    </div>
  </div>` : ''}
</div>`;

  const body = `<div class="modal-body">
  <div class="navbar-az-fullscreen-modal-menu container-lg">
    <div class="row g-0">
      <div class="col d-none d-lg-flex position-relative" id="az-navbar-az-fullscreen-primary-accordion">
        <div class="navbar-az-fullscreen-modal-menu-nav-col navbar-az-fullscreen-modal-menu-nav-col-primary col-lg-4">
          <nav class="nav navbar-az-fullscreen-nav-primary" aria-label="Main navigation sections">
            ${indent(links.map((link, i) => primaryItem(link, i + 1)).join('\n'), 12)}
          </nav>
        </div>
      </div>
      <div id="navbar-az-fullscreen-nav-mobile-col" class="col-12 d-lg-none">
        ${indent(lines(
          actions.length > 0 && actionsList(actions, ''),
          `<div class="navbar-az-fullscreen-nav-mobile-menu-container">
  <div class="navbar-az-fullscreen-modal-menu-nav-col navbar-az-fullscreen-modal-menu-nav-col-primary col-lg-4">
    <div class="navbar-az-fullscreen-nav-mobile-menu-list-top"></div>
    <nav class="nav navbar-az-fullscreen-nav-primary" aria-label="Main navigation sections">
      ${indent(links.map((link, i) => mobilePrimaryItem(link, i + 1)).join('\n'), 6)}
    </nav>
  </div>
</div>`,
        ), 8)}
      </div>
    </div>
  </div>
</div>`;

  const footers = (utilityGroups ?? []).map((group, g) => footer(group, FOOTER_IDS[g]));

  const modal = `<div class="modal navbar-az-fullscreen-modal" id="navbar-az-fullscreen-menu" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="navbar-az-fullscreen-menu-label" aria-hidden="true">
  <h2 id="navbar-az-fullscreen-menu-label" class="visually-hidden">Site menu</h2>
  <div class="modal-dialog modal-fullscreen">
    <div class="modal-content">
      ${indent(lines(header, body, ...footers), 6)}
    </div>
  </div>
</div>`;

  return `${bar}\n${modal}`;
}
