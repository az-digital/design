'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import Collapse from 'react-bootstrap/Collapse';
import Modal from 'react-bootstrap/Modal';
import { synchronizeNavColumnHeights } from './columnHeights';
import type {
  FullscreenNavigationLink,
  FullscreenNavigationProps,
  FullscreenNavigationUtilityGroup,
  FullscreenNavigationUtilityLink,
} from './types';

const LABEL_ID = 'navbar-az-fullscreen-menu-label';
// Arizona Bootstrap styles the mobile menu by this id, so a page has one fullscreen navigation.
const MOBILE_COL_ID = 'navbar-az-fullscreen-nav-mobile-col';
const FOOTER_IDS = ['navbar-az-fullscreen-modal-footer-top', 'navbar-az-fullscreen-modal-footer-bottom'] as const;
const RESIZE_DEBOUNCE_MS = 100;

/** Add this class to the element that holds the page content, to reserve space for the fixed bar. */
export const fullscreenNavigationOffsetClassName = 'navbar-az-fullscreen-fixed-top-offset';

const primaryId = (p: number) => `az-navbar-az-fullscreen-primary-${p + 1}-content`;
const secondaryId = (p: number, s: number) => `az-navbar-az-fullscreen-${p + 1}-secondary-${s + 1}-content`;

const inTrail = (link: FullscreenNavigationLink): boolean => Boolean(link.current || link.children?.some(inTrail));
const hasChildren = (link: FullscreenNavigationLink) => Boolean(link.children?.length);

/** The small-screen menu page: a level of the main menu, by the path to it, or a utility group. */
type MobileView = { menu: number[] } | { utility: number };

type DesktopState = { primary: number | null; secondary: Record<number, number | null> };

function initialDesktopState(links: FullscreenNavigationLink[]): DesktopState {
  const primary = links.findIndex((link) => hasChildren(link) && inTrail(link));
  const secondary: Record<number, number | null> = {};
  links.forEach((link, p) => {
    const s = link.children?.findIndex((child) => hasChildren(child) && inTrail(child)) ?? -1;
    secondary[p] = s >= 0 ? s : null;
  });
  return { primary: primary >= 0 ? primary : null, secondary };
}

/** Opens the small-screen menu at the level holding the current page. */
function initialMobileView(links: FullscreenNavigationLink[], utilityGroups: readonly FullscreenNavigationUtilityGroup[]): MobileView {
  for (const [p, link] of links.entries()) {
    for (const [s, child] of (link.children ?? []).entries()) {
      if (child.current) return { menu: [p] };
      if (child.children?.some((grandchild) => grandchild.current)) return { menu: [p, s] };
    }
  }
  if (links.some((link) => link.current)) return { menu: [] };
  const group = utilityGroups.findIndex((g) => g.links.some((link) => link.current));
  return group >= 0 ? { utility: group } : { menu: [] };
}

function NavLink({ link }: { link: FullscreenNavigationUtilityLink }) {
  return (
    <a className={`nav-link${link.current ? ' active' : ''}`} href={link.href} aria-current={link.current ? 'page' : undefined}>
      <span className="nav-link-text">{link.label}</span>
    </a>
  );
}

function Actions({ actions, className }: { actions: FullscreenNavigationUtilityLink[]; className: string }) {
  return (
    <ul className={`navbar-nav navbar-az-fullscreen-actions ${className}`.trim()}>
      {actions.map((action) => (
        <li className="nav-item" key={action.href + action.label}>
          <NavLink link={action} />
        </li>
      ))}
    </ul>
  );
}

function Wordmark({ src }: { src: string }) {
  return (
    <a className="navbar-brand" href="https://www.arizona.edu" title="The University of Arizona homepage">
      <img alt="The University of Arizona Wordmark Logo White" src={src} fetchPriority="high" />
    </a>
  );
}

/**
 * The fixed site bar and fullscreen site menu that replace a site's standard
 * header and main navigation, drawn with Arizona Bootstrap's fullscreen navbar styles.
 */
export function FullscreenNavigation({ links, actions = [], utilityGroups, wordmarkSrc, renderSearch }: FullscreenNavigationProps) {
  const groups: readonly FullscreenNavigationUtilityGroup[] = utilityGroups ?? [];
  const initialDesktop = useMemo(() => initialDesktopState(links), [links]);
  const initialMobile = useMemo(() => initialMobileView(links, utilityGroups ?? []), [links, utilityGroups]);
  const [show, setShow] = useState(false);
  const [desktop, setDesktop] = useState(initialDesktop);
  const [mobile, setMobile] = useState<MobileView>(initialMobile);
  const [scrollbarWidth, setScrollbarWidth] = useState(0);
  const [shadow, setShadow] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const mobileColRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<string | null>(null);

  const refresh = useCallback(() => {
    const content = bodyRef.current?.parentElement;
    if (content) synchronizeNavColumnHeights(content);
  }, []);

  const open = () => {
    // Measured before the dialog hides the page's scrollbar, so the menu's sections line up with the bar.
    setScrollbarWidth(Math.abs(window.innerWidth - document.documentElement.clientWidth));
    setShow(true);
  };

  const reset = () => {
    setDesktop(initialDesktop);
    setMobile(initialMobile);
    setScrollbarWidth(0);
  };

  useEffect(() => {
    if (!show) return undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(refresh, RESIZE_DEBOUNCE_MS);
    };
    window.addEventListener('resize', onResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    };
  }, [show, refresh]);

  // The submenu page replaced the button that opened it, so move focus to the new page.
  useEffect(() => {
    const selector = pendingFocus.current;
    pendingFocus.current = null;
    if (!selector) return;
    mobileColRef.current?.closest('.modal-content')?.querySelector<HTMLElement>(selector)?.focus();
  }, [mobile]);

  // A shadow at the top of the small-screen menu once it's scrolled.
  useEffect(() => {
    const container = mobileColRef.current?.querySelector('.navbar-az-fullscreen-nav-mobile-menu-container');
    const top = container?.querySelector('.navbar-az-fullscreen-nav-mobile-menu-list-top');
    setShadow(false);
    if (!show || !container || !top || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => setShadow(!entry.isIntersecting), { root: container });
    observer.observe(top);
    return () => observer.disconnect();
  }, [show, mobile]);

  const drillIn = (view: MobileView) => {
    pendingFocus.current = '.navbar-az-fullscreen-nav-mobile-menu-heading';
    setMobile(view);
  };

  const back = () => {
    if ('utility' in mobile) {
      pendingFocus.current = `[data-az-menu-key="utility-${mobile.utility}"]`;
      setMobile({ menu: [] });
      return;
    }
    pendingFocus.current = `[data-az-menu-key="menu-${mobile.menu.join('-')}"]`;
    setMobile({ menu: mobile.menu.slice(0, -1) });
  };

  const sectionStyle: CSSProperties | undefined = scrollbarWidth > 0 ? { paddingRight: scrollbarWidth } : undefined;
  const collapseEvents = { onEnter: refresh, onEntering: refresh, onEntered: refresh, onExit: refresh, onExiting: refresh, onExited: refresh };

  const mobileToggle = (label: string, path: number[]) => (
    <button
      className="btn nav-toggle nav-toggle-separated collapsed"
      type="button"
      aria-controls={MOBILE_COL_ID}
      aria-label={`Toggle ${label} submenu`}
      data-az-menu-key={`menu-${path.join('-')}`}
      onClick={() => drillIn({ menu: path })}
    >
      <span className="nav-toggle-icon" aria-hidden="true" />
    </button>
  );

  const mobileContainer = (column: string, list: ReactNode) => (
    <div className={`navbar-az-fullscreen-nav-mobile-menu-container${shadow ? ' show-shadow' : ''}`}>
      <div className={`navbar-az-fullscreen-modal-menu-nav-col ${column}`}>
        <div className="navbar-az-fullscreen-nav-mobile-menu-list-top" />
        {list}
      </div>
    </div>
  );

  const mobilePage = (backLabel: string, heading: string) => (
    <>
      <div className="navbar-az-fullscreen-nav-back">
        <button type="button" className="btn navbar-az-fullscreen-nav-back-btn" aria-label={`Back to ${backLabel} Menu`} onClick={back}>
          <span>Back to {backLabel} Menu</span>
        </button>
      </div>
      <h2 className="navbar-az-fullscreen-nav-mobile-menu-heading" tabIndex={-1}>{heading}</h2>
    </>
  );

  function renderMobile() {
    if ('utility' in mobile) {
      const group = groups[mobile.utility];
      const label = group.mobileHeading ?? group.heading;
      return (
        <>
          {mobilePage('Main', label)}
          {mobileContainer(
            'col-lg-6 navbar-az-fullscreen-modal-menu-nav-col-secondary',
            <ul className="nav" aria-label={label}>
              {group.links.map((link) => (
                <li className="nav-item" key={link.href + link.label}><NavLink link={link} /></li>
              ))}
            </ul>,
          )}
        </>
      );
    }
    const [p, s] = mobile.menu;
    if (p === undefined) {
      return (
        <>
          {actions.length > 0 && <Actions actions={actions} className="" />}
          {mobileContainer(
            'navbar-az-fullscreen-modal-menu-nav-col-primary col-lg-4',
            <nav className="nav navbar-az-fullscreen-nav-primary" aria-label="Main navigation sections">
              {links.map((link, i) => (
                <div className="nav-item" key={link.href + link.label}>
                  <NavLink link={link} />
                  {hasChildren(link) && mobileToggle(link.label, [i])}
                </div>
              ))}
            </nav>,
          )}
        </>
      );
    }
    const primary = links[p];
    if (s === undefined) {
      return (
        <>
          {mobilePage('Main', `${primary.label} Menu`)}
          {mobileContainer(
            'col-lg-6 navbar-az-fullscreen-modal-menu-nav-col-secondary',
            <ul className="nav navbar-az-fullscreen-nav-secondary" aria-label={primary.label}>
              {primary.children?.map((child, i) => (
                <li className="nav-item" key={child.href + child.label}>
                  <NavLink link={child} />
                  {hasChildren(child) && mobileToggle(child.label, [p, i])}
                </li>
              ))}
            </ul>,
          )}
        </>
      );
    }
    const secondary = primary.children?.[s];
    return (
      <>
        {mobilePage(primary.label, `${secondary?.label} Menu`)}
        {mobileContainer(
          'navbar-az-fullscreen-modal-menu-nav-col-tertiary',
          <ul className="nav navbar-az-fullscreen-nav-tertiary" aria-label={`${secondary?.label} submenu`}>
            {secondary?.children?.map((grandchild) => (
              <li className="nav-item" key={grandchild.href + grandchild.label}><NavLink link={grandchild} /></li>
            ))}
          </ul>,
        )}
      </>
    );
  }

  return (
    <>
      <nav className="navbar navbar-az-fullscreen fixed-top" aria-label="Main navigation">
        <div className="container-lg">
          {wordmarkSrc && <Wordmark src={wordmarkSrc} />}
          <Actions actions={actions} className="d-none d-lg-flex ms-auto me-3" />
          <div className="az-search ms-auto ms-lg-0" role={renderSearch ? 'search' : undefined}>
            {renderSearch && (
              <>
                <div className="d-none d-lg-block w-100">{renderSearch('bar')}</div>
                <button className="btn az-search-toggle d-lg-none" type="button" aria-haspopup="dialog" aria-label="Search site" onClick={open}>
                  <span className="az-search-icon" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
          <button className="navbar-toggler" type="button" aria-haspopup="dialog" aria-label="Open site menu" onClick={open}>
            <span className="navbar-toggler-icon" />
          </button>
        </div>
      </nav>

      <Modal
        show={show}
        onHide={() => setShow(false)}
        onEntered={refresh}
        onExited={reset}
        animation={false}
        fullscreen
        className="navbar-az-fullscreen-modal"
        aria-labelledby={LABEL_ID}
      >
        <h2 id={LABEL_ID} className="visually-hidden">Site menu</h2>
        <div className="modal-header" style={sectionStyle}>
          <div className="navbar navbar-az-fullscreen">
            <div className="container-lg">
              {wordmarkSrc && <Wordmark src={wordmarkSrc} />}
              <Actions actions={actions} className="d-none d-lg-flex ms-auto me-3" />
              <div className="az-search ms-auto d-lg-none">
                <div className="btn az-search-toggle invisible">
                  <span className="az-search-icon" aria-hidden="true" />
                </div>
              </div>
              <button className="navbar-toggler" type="button" aria-label="Close site menu" onClick={() => setShow(false)}>
                <span className="navbar-toggler-icon" aria-hidden="true" />
              </button>
            </div>
          </div>
          {renderSearch && (
            <div className="container-lg">
              <div className="az-search">{renderSearch('dialog')}</div>
            </div>
          )}
        </div>

        <div className="modal-body" style={sectionStyle} ref={bodyRef}>
          <div className="navbar-az-fullscreen-modal-menu container-lg">
            <div className="row g-0">
              <div className="col d-none d-lg-flex position-relative" id="az-navbar-az-fullscreen-primary-accordion">
                <div className="navbar-az-fullscreen-modal-menu-nav-col navbar-az-fullscreen-modal-menu-nav-col-primary col-lg-4">
                  <nav className="nav navbar-az-fullscreen-nav-primary" aria-label="Main navigation sections">
                    {links.map((link, p) => {
                      const expanded = desktop.primary === p;
                      return (
                        <div className="nav-item" key={link.href + link.label}>
                          <NavLink link={link} />
                          {hasChildren(link) && (
                            <>
                              <button
                                className={`btn nav-toggle nav-toggle-separated${expanded ? '' : ' collapsed'}`}
                                type="button"
                                aria-expanded={expanded}
                                aria-controls={primaryId(p)}
                                aria-label={`Toggle ${link.label} submenu`}
                                onClick={() => setDesktop((state) => ({ ...state, primary: expanded ? null : p }))}
                              >
                                <span className="nav-toggle-icon" aria-hidden="true" />
                              </button>
                              <Collapse in={expanded} {...collapseEvents}>
                                <div className="navbar-az-fullscreen-modal-menu-submenu navbar-az-fullscreen-modal-menu-primary-submenu" id={primaryId(p)}>
                                  <div className="navbar-az-fullscreen-modal-menu-submenu-inner">
                                    <div className="col-lg-6 navbar-az-fullscreen-modal-menu-nav-col navbar-az-fullscreen-modal-menu-nav-col-secondary">
                                      <ul className="nav navbar-az-fullscreen-nav-secondary" aria-label={link.label}>
                                        {link.children?.map((child, s) => {
                                          const childExpanded = desktop.secondary[p] === s;
                                          return (
                                            <li className="nav-item" key={child.href + child.label}>
                                              <NavLink link={child} />
                                              {hasChildren(child) && (
                                                <>
                                                  <button
                                                    className={`btn nav-toggle nav-toggle-separated${childExpanded ? '' : ' collapsed'}`}
                                                    type="button"
                                                    aria-expanded={childExpanded}
                                                    aria-controls={secondaryId(p, s)}
                                                    aria-label={`Toggle ${child.label} submenu`}
                                                    onClick={() => setDesktop((state) => ({
                                                      ...state,
                                                      secondary: { ...state.secondary, [p]: childExpanded ? null : s },
                                                    }))}
                                                  >
                                                    <span className="nav-toggle-icon" aria-hidden="true" />
                                                  </button>
                                                  <Collapse in={childExpanded} {...collapseEvents}>
                                                    <div className="navbar-az-fullscreen-modal-menu-submenu navbar-az-fullscreen-modal-menu-secondary-submenu" id={secondaryId(p, s)}>
                                                      <div className="navbar-az-fullscreen-modal-menu-submenu-inner">
                                                        <div className="navbar-az-fullscreen-modal-menu-nav-col navbar-az-fullscreen-modal-menu-nav-col-tertiary">
                                                          <ul className="nav navbar-az-fullscreen-nav-tertiary" aria-label={`${child.label} submenu`}>
                                                            {child.children?.map((grandchild) => (
                                                              <li className="nav-item" key={grandchild.href + grandchild.label}>
                                                                <NavLink link={grandchild} />
                                                              </li>
                                                            ))}
                                                          </ul>
                                                        </div>
                                                      </div>
                                                    </div>
                                                  </Collapse>
                                                </>
                                              )}
                                            </li>
                                          );
                                        })}
                                      </ul>
                                    </div>
                                  </div>
                                </div>
                              </Collapse>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </nav>
                </div>
              </div>
              <div id={MOBILE_COL_ID} className="col-12 d-lg-none" ref={mobileColRef}>
                {renderMobile()}
              </div>
            </div>
          </div>
        </div>

        {groups.map((group, g) => {
          const id = FOOTER_IDS[g];
          const mobileHeading = group.mobileHeading ?? group.heading;
          const hidden = 'utility' in mobile && mobile.utility === g;
          return (
            <div className={`modal-footer d-lg-flex${hidden ? ' d-none' : ''}`} id={id} key={id} style={sectionStyle}>
              <nav className="navbar d-none d-lg-flex" aria-labelledby={`${id}-label`}>
                <div className="container-lg">
                  <ul className="navbar-nav">
                    <li className="nav-item">
                      <h2 className="navbar-brand" id={`${id}-label`}>{group.heading}:</h2>
                    </li>
                    {group.links.map((link) => (
                      <li className="nav-item" key={link.href + link.label}><NavLink link={link} /></li>
                    ))}
                  </ul>
                </div>
              </nav>
              <button
                type="button"
                className="btn navbar navbar-az-fullscreen-mobile-footer-btn d-lg-none"
                aria-controls={MOBILE_COL_ID}
                aria-label={`Toggle ${mobileHeading} submenu`}
                data-az-menu-key={`utility-${g}`}
                onClick={() => drillIn({ utility: g })}
              >
                <span className="navbar-az-fullscreen-mobile-footer-btn-text">
                  <span className="h2 navbar-brand">{mobileHeading}</span>
                </span>
                <span className="nav-toggle collapsed navbar-az-fullscreen-mobile-footer-btn-icon">
                  <span className="nav-toggle-icon" aria-hidden="true" />
                </span>
              </button>
            </div>
          );
        })}
      </Modal>
    </>
  );
}
