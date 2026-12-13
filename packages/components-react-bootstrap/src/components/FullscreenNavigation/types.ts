import type { ReactNode } from 'react';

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
  /**
   * The URL of the official white University wordmark, shown unaltered and
   * linked to the University homepage. Leave it out to hide the wordmark.
   */
  wordmarkSrc?: string;
  /**
   * Renders the site's search form. It's called once for the bar, shown on
   * large screens, and once for the menu, so each form needs its own ids.
   * Leave it out for a site without search.
   */
  renderSearch?: (placement: FullscreenNavigationSearchPlacement) => ReactNode;
};
