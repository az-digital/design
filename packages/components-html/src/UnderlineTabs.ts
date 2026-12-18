import { escapeHtml } from './escapeHtml';

/** One tab in the row. The current tab is the one whose panel is showing. */
export type UnderlineTab = {
  label: string;
  /** The tab whose panel is showing. One tab in a row is current. */
  current?: boolean;
  /** A tab that can't be chosen. It stays in the row so a screen reader reaches it. */
  disabled?: boolean;
  /** The tab's panel, as `#` and its id, such as `#biography`. Defaults to `#`. */
  href?: string;
};

export type UnderlineTabsProps = {
  tabs: UnderlineTab[];
  /** Names the row for a screen reader, since a tab list has no visible label. */
  label?: string;
  /**
   * The contract's size option. Arizona Bootstrap v5.3.1 has no size for
   * underline tabs, so this markup is the same at either size.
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
 * data-bs-toggle="tab" hands both, and choosing a tab, to Arizona
 * Bootstrap's tab plugin, which needs its JavaScript bundle on the page.
 */
function renderTab(tab: UnderlineTab) {
  const attributes = [
    `class="${tabClasses(tab)}"`,
    `href="${escapeHtml(tab.href ?? '#')}"`,
    'data-bs-toggle="tab"',
    'role="tab"',
    `aria-selected="${tab.current ? 'true' : 'false'}"`,
    tab.disabled && 'aria-disabled="true"',
    !tab.current && 'tabindex="-1"',
  ].filter(Boolean);
  return `  <li class="nav-item" role="presentation">
    <a ${attributes.join(' ')}>${escapeHtml(tab.label)}</a>
  </li>`;
}

/**
 * Underline tabs as Arizona Bootstrap v5.3.1 marks them up, its `.nav-underline`
 * style. It doesn't match the underline-tabs contract in every way; the
 * Underline Tabs docs page lists where it differs.
 */
export function renderUnderlineTabs({ tabs, label = 'Sections' }: UnderlineTabsProps) {
  const requested = tabs.findIndex((tab) => tab.current && !tab.disabled);
  const current = requested >= 0 ? requested : tabs.findIndex((tab) => !tab.disabled);
  return `<ul class="nav nav-underline" role="tablist" aria-label="${escapeHtml(label)}">
${tabs.map((tab, index) => renderTab({ ...tab, current: index === current })).join('\n')}
</ul>`;
}
