import { escapeHtml } from './escapeHtml';

/** One tab in the row. The current tab is the one whose panel is showing. */
export type UnderlineTab = {
  label: string;
  /** The tab whose panel is showing. One tab in a row is current. */
  current?: boolean;
  /** A tab that can't be chosen. It stays in the row so a screen reader reaches it. */
  disabled?: boolean;
  /** Where the tab's panel is, for a tab that navigates. Defaults to `#`. */
  href?: string;
};

export type UnderlineTabsProps = {
  tabs: UnderlineTab[];
  /** Names the row for a screen reader, since a tab list has no visible label. */
  label?: string;
  /**
   * The row's size at az.breakpoint.md (768px) and up. Defaults to large.
   * Below 768px every row is small regardless of this choice.
   */
  size?: 'large' | 'small';
};

// Arizona Bootstrap's classes for one tab's link, e.g. `nav-link active`.
function tabClasses({ current, disabled }: UnderlineTab) {
  return ['nav-link', current && 'active', disabled && 'disabled'].filter(Boolean).join(' ');
}

/**
 * One tab. Only the current tab is reachable with Tab; the arrow keys move
 * between the others, which is the roving tabindex a tab list uses.
 */
function renderTab(tab: UnderlineTab) {
  const attributes = [
    `class="${tabClasses(tab)}"`,
    `href="${escapeHtml(tab.href ?? '#')}"`,
    'role="tab"',
    `aria-selected="${tab.current ? 'true' : 'false'}"`,
    tab.disabled && 'aria-disabled="true"',
    !tab.current && 'tabindex="-1"',
  ].filter(Boolean);
  return `  <li class="nav-item" role="presentation">
    <a ${attributes.join(' ')}>${escapeHtml(tab.label)}</a>
  </li>`;
}

/** The Underline Tabs style as Arizona Bootstrap markup (`underline-tabs.contract.json`). */
export function renderUnderlineTabs({ tabs, label = 'Sections', size = 'large' }: UnderlineTabsProps) {
  const requested = tabs.findIndex((tab) => tab.current && !tab.disabled);
  const current = requested >= 0 ? requested : tabs.findIndex((tab) => !tab.disabled);
  // No class for the default large, so the size choice only adds a class
  // for small. Below 768px every row renders small regardless of this
  // class — see the patch's mobile-first base rule.
  const classes = ['nav', 'nav-underline', size === 'small' && 'nav-underline--size-small'].filter(Boolean).join(' ');
  // The outer div draws the rule beneath the row, at its own untouched
  // edges; the ul is the one that scrolls and is padded for the focus
  // ring's clearance, so the two can't drift apart the way they would if
  // one element tried to do both (patch's override/_nav.scss).
  return `<div class="nav-underline-wrapper">
  <ul class="${classes}" role="tablist" aria-label="${escapeHtml(label)}">
${tabs.map((tab, index) => renderTab({ ...tab, current: index === current })).join('\n')}
  </ul>
</div>`;
}
