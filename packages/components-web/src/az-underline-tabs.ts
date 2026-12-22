import { html, LitElement, type PropertyValues } from 'lit';
import { tabStyles, underlineTabsStyles } from './az-underline-tabs.styles';
import type { UnderlineTabsSize } from './types';

/**
 * `<az-tab current>Biography</az-tab>`, one tab in an `<az-underline-tabs>` row.
 *
 * The element is the tab itself (role `tab`), and its content is its label.
 * `current` marks the tab whose panel is showing, `disabled` one that can't be
 * chosen, and `panel` names the id of the element it shows. The row keeps
 * `current` up to date as tabs are chosen.
 */
export class AzTab extends LitElement {
  static styles = tabStyles;

  // Reflected, so setting a property sets the attribute the styles select on.
  static properties = {
    current: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    panel: { reflect: true },
    label: { state: true },
  };

  declare current: boolean;
  declare disabled: boolean;
  declare panel?: string;
  /** The label's text, for the hidden bold copy that sets the tab's width. */
  declare label: string;

  // Slot changes don't report a label whose text is edited in place.
  #observer = new MutationObserver(() => this.#readLabel());

  constructor() {
    super();
    this.current = false;
    this.disabled = false;
    this.label = '';
  }

  connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'tab');
    this.#readLabel();
    this.#observer.observe(this, { childList: true, characterData: true, subtree: true });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#observer.disconnect();
  }

  #readLabel() {
    this.label = this.textContent?.trim() ?? '';
  }

  willUpdate(changed: PropertyValues<this>) {
    if (changed.has('current')) this.setAttribute('aria-selected', String(this.current));
    if (changed.has('disabled')) this.toggleAttribute('aria-disabled', this.disabled);
    if (changed.has('panel')) {
      if (this.panel) this.setAttribute('aria-controls', this.panel);
      else this.removeAttribute('aria-controls');
    }
  }

  updated(changed: PropertyValues<this>) {
    // Tells the row when a page changes which tab is current or disabled. Not on
    // the first update, which only sets the defaults.
    if (changed.get('current') !== undefined || changed.get('disabled') !== undefined) {
      this.dispatchEvent(new Event('az-tab-change', { bubbles: true }));
    }
  }

  render() {
    // The second copy is bold, hidden and has no height, so it widens the tab to
    // its bold width without being drawn or read.
    return html`<span class="label"><slot></slot></span><span class="reserve" aria-hidden="true">${this.label}</span>`;
  }
}

/**
 * `<az-underline-tabs aria-label="Sections"><az-tab current>Biography</az-tab>…</az-underline-tabs>`.
 *
 * A row of `<az-tab>`s (role `tablist`), drawn in its shadow root with its own
 * styles, from the underline-tabs contract, so it doesn't need Arizona Bootstrap.
 * Its `size` attribute takes the contract's option names; with none, it's large.
 *
 * Only the current tab is reachable with Tab. The arrow keys, Home and End move
 * focus between the tabs that aren't disabled without choosing one; Enter, Space
 * or a click chooses it. Choosing a tab makes it current, shows its panel, hides
 * the others' and fires `change` on the row.
 */
export class AzUnderlineTabs extends LitElement {
  static styles = underlineTabsStyles;

  static properties = {
    size: { reflect: true },
  };

  declare size?: UnderlineTabsSize;

  constructor() {
    super();
    this.addEventListener('click', this.#onClick);
    this.addEventListener('keydown', this.#onKeydown);
    this.addEventListener('az-tab-change', this.#onTabChange);
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'tablist');
  }

  /** The row's tabs, in order. */
  get tabs(): AzTab[] {
    return [...this.children].filter((child): child is AzTab => child.localName === 'az-tab');
  }

  /** The tab whose panel is showing. */
  get currentTab(): AzTab | undefined {
    return this.tabs.find((tab) => tab.current && !tab.disabled);
  }

  #ownTab(target: EventTarget | null) {
    return this.tabs.find((tab) => tab === target);
  }

  // One tab is current: the first marked current that isn't disabled, or the
  // first tab that isn't disabled.
  #settle = () => {
    const enabled = this.tabs.filter((tab) => !tab.disabled);
    this.#choose(enabled.find((tab) => tab.current) ?? enabled[0], false);
  };

  #choose(chosen: AzTab | undefined, notify: boolean) {
    const previous = this.currentTab;
    const root = this.getRootNode() as Document | ShadowRoot;
    for (const tab of this.tabs) {
      tab.current = tab === chosen;
      // A roving tabindex: Tab reaches the current tab, and a disabled tab
      // can't be focused at all.
      if (tab.disabled) tab.removeAttribute('tabindex');
      else tab.tabIndex = tab === chosen ? 0 : -1;
      const panel = tab.panel ? root.getElementById(tab.panel) : null;
      if (panel) panel.hidden = tab !== chosen;
    }
    if (notify && chosen !== previous) this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #onTabChange = (event: Event) => {
    const tab = this.#ownTab(event.target);
    if (!tab) return;
    if (tab.current && !tab.disabled) this.#choose(tab, false);
    else this.#settle();
  };

  #onClick = (event: MouseEvent) => {
    const tab = event.composedPath().map((target) => this.#ownTab(target)).find(Boolean);
    if (tab && !tab.disabled) this.#choose(tab, true);
  };

  #onKeydown = (event: KeyboardEvent) => {
    const tab = this.#ownTab(event.target);
    if (!tab) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.#choose(tab, true);
      return;
    }
    const enabled = this.tabs.filter((each) => !each.disabled);
    const index = enabled.indexOf(tab);
    const next = {
      ArrowRight: enabled[(index + 1) % enabled.length],
      ArrowLeft: enabled[(index - 1 + enabled.length) % enabled.length],
      Home: enabled[0],
      End: enabled[enabled.length - 1],
    }[event.key];
    if (!next) return;
    event.preventDefault();
    next.focus();
  };

  render() {
    return html`<div class="list" part="list"><slot @slotchange=${this.#settle}></slot></div>`;
  }
}

/** Registers `<az-underline-tabs>` and `<az-tab>`, once. */
export function defineAzUnderlineTabs() {
  if (!customElements.get('az-tab')) customElements.define('az-tab', AzTab);
  if (!customElements.get('az-underline-tabs')) customElements.define('az-underline-tabs', AzUnderlineTabs);
}
