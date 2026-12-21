import { html, LitElement, nothing, svg, unsafeCSS } from 'lit';
import layoutStyles from '../dist/layout.styles.js';
import { brandHeaderButtonStyles, brandHeaderStyles, fixedOnMobilePageStyles, fromLg } from './az-brand-header.styles';
import type { BrandHeaderColor } from './types';

/** The official white wordmark, used unaltered on both header colors. */
const WORDMARK = 'https://cdn.digital.arizona.edu/logos/v1.0.0/ua_wordmark_line_logo_white_rgb.min.svg';

/** How long the panel takes to slide out, from the brand header contract. */
const PANEL_DURATION_MS = 300;

// Material Symbols Rounded's Home and Close, at weight 300 and unfilled, the icon set
// the breadcrumb uses, as SVGs that take the label's color.
const homeIcon = svg`<path d="M240-200h133.85v-201.54q0-15.36 10.39-25.76 10.4-10.39 25.76-10.39h140q15.36 0 25.76 10.39 10.39 10.4 10.39 25.76V-200H720v-353.85q0-3.07-1.35-5.57-1.34-2.5-3.65-4.43L487.31-735q-3.08-2.69-7.31-2.69-4.23 0-7.31 2.69L245-563.85q-2.31 1.93-3.65 4.43-1.35 2.5-1.35 5.57V-200Zm-60 0v-353.85q0-17.17 7.68-32.53 7.69-15.37 21.24-25.31l227.7-171.54q18.95-14.46 43.32-14.46t43.44 14.46l227.7 171.54q13.55 9.94 21.24 25.31 7.68 15.36 7.68 32.53V-200q0 24.54-17.73 42.27Q744.54-140 720-140H562.31q-15.37 0-25.76-10.4-10.4-10.39-10.4-25.76v-201.53h-92.3v201.53q0 15.37-10.4 25.76-10.39 10.4-25.76 10.4H240q-24.54 0-42.27-17.73Q180-175.46 180-200Zm300-269.23Z"/>`;
const closeIcon = svg`<path d="M480-437.85 277.08-234.92q-8.31 8.3-20.89 8.5-12.57.19-21.27-8.5-8.69-8.7-8.69-21.08 0-12.38 8.69-21.08L437.85-480 234.92-682.92q-8.3-8.31-8.5-20.89-.19-12.57 8.5-21.27 8.7-8.69 21.08-8.69 12.38 0 21.08 8.69L480-522.15l202.92-202.93q8.31-8.3 20.89-8.5 12.57-.19 21.27 8.5 8.69 8.7 8.69 21.08 0 12.38-8.69 21.08L522.15-480l202.93 202.92q8.3 8.31 8.5 20.89.19 12.57-8.5 21.27-8.7 8.69-21.08 8.69-12.38 0-21.08-8.69L480-437.85Z"/>`;
const icon = (path: unknown) => html`<svg slot="icon" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true">${path}</svg>`;

// One page stylesheet, shared by every fixed header on the page while any is connected.
let pageSheet: CSSStyleSheet | undefined;
const fixedHeaders = new Set<AzBrandHeader>();

function updatePageStyles() {
  pageSheet ??= new CSSStyleSheet();
  pageSheet.replaceSync(fixedOnMobilePageStyles);
  const others = document.adoptedStyleSheets.filter((sheet) => sheet !== pageSheet);
  document.adoptedStyleSheets = fixedHeaders.size ? [...others, pageSheet] : others;
}

/**
 * `<az-brand-header color="blue" fixed-on-mobile>…header buttons…<nav slot="panel">…</nav></az-brand-header>`.
 *
 * The Arizona Header, from its contract: the university's
 * white wordmark, linking to arizona.edu, on a Blue bar (or Red, the original
 * header color, being retired). With `fixed-on-mobile`, it's fixed to the top of
 * the screen below 992px.
 *
 * Its children are its header buttons (`<az-brand-header-button>`), which show
 * below 992px and open its off-canvas panel. Put the panel's content, such as
 * search and navigation, in the `panel` slot. The panel's bar has a Home header
 * button, linking to `home-href` (the site's homepage), and a Close button.
 */
export class AzBrandHeader extends LitElement {
  // layout.css's container, which the page's stylesheets can't reach in here.
  static styles = [unsafeCSS(layoutStyles), brandHeaderStyles];

  static properties = {
    color: { reflect: true },
    fixedOnMobile: { type: Boolean, reflect: true, attribute: 'fixed-on-mobile' },
    homeHref: { attribute: 'home-href' },
    panelLabel: { attribute: 'panel-label' },
    open: { type: Boolean, reflect: true },
  };

  declare color?: BrandHeaderColor;
  declare fixedOnMobile: boolean;
  declare homeHref: string;
  declare panelLabel: string;
  /** Whether the off-canvas panel is open. */
  declare open: boolean;

  #large = typeof matchMedia === 'function' ? matchMedia(fromLg) : undefined;
  #closing?: ReturnType<typeof setTimeout>;
  // The field the header button that opened the panel names, if any.
  #focusTarget?: string;

  constructor() {
    super();
    this.fixedOnMobile = false;
    this.homeHref = '/';
    this.panelLabel = 'Menu';
    this.open = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('click', this.#onClick);
    this.#large?.addEventListener('change', this.#onResize);
    this.#updateFixed();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('click', this.#onClick);
    this.#large?.removeEventListener('change', this.#onResize);
    if (fixedHeaders.delete(this)) updatePageStyles();
    this.#unlockScroll();
  }

  /** Opens the off-canvas panel. */
  showPanel() {
    this.open = true;
  }

  /** Closes the off-canvas panel. */
  hidePanel() {
    this.open = false;
    this.#focusTarget = undefined;
  }

  updated(changed: Map<string, unknown>) {
    if (changed.has('fixedOnMobile')) this.#updateFixed();
    if (changed.has('open')) this.#updatePanel(changed.get('open') === undefined);
  }

  #updateFixed() {
    const had = fixedHeaders.has(this);
    if (this.fixedOnMobile && this.isConnected) fixedHeaders.add(this);
    else fixedHeaders.delete(this);
    if (had !== fixedHeaders.has(this)) updatePageStyles();
  }

  get #dialog() {
    return this.renderRoot.querySelector<HTMLDialogElement>('dialog');
  }

  get #headerButtons() {
    return [...this.children].filter((child): child is AzBrandHeaderButton => child instanceof AzBrandHeaderButton);
  }

  #updatePanel(first: boolean) {
    const dialog = this.#dialog;
    for (const button of this.#headerButtons) button.expanded = this.open;
    if (!dialog || first) return;
    clearTimeout(this.#closing);
    if (this.open) {
      if (!dialog.open) dialog.showModal();
      this.#focusField();
      document.documentElement.style.overflow = 'hidden';
      // Lay the panel out off screen first, so adding .shown slides it in
      // instead of drawing it in place.
      dialog.getBoundingClientRect();
      dialog.classList.add('shown');
    } else {
      dialog.classList.remove('shown');
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.#closing = setTimeout(() => {
        dialog.close();
        this.#unlockScroll();
      }, reduced ? 0 : PANEL_DURATION_MS);
    }
  }

  // Opening focuses the Home button; a header button's focus-target names a
  // field in the panel, such as a search field, to focus instead.
  #focusField() {
    const id = this.#focusTarget;
    const field = id ? this.querySelector<HTMLElement>(`[slot="panel"] #${CSS.escape(id)}, #${CSS.escape(id)}[slot="panel"]`) : null;
    field?.focus();
  }

  #unlockScroll() {
    document.documentElement.style.removeProperty('overflow');
  }

  // A header button opens the panel.
  #onClick = (event: Event) => {
    const button = event.composedPath().find((target) => target instanceof AzBrandHeaderButton);
    if (button && this.#headerButtons.includes(button)) {
      this.#focusTarget = button.focusTarget;
      this.showPanel();
    }
  };

  // The panel only shows below 992px.
  #onResize = () => {
    if (this.#large?.matches) this.hidePanel();
  };

  #onCancel = (event: Event) => {
    event.preventDefault();
    this.hidePanel();
  };

  #onSlotChange = () => {
    for (const button of this.#headerButtons) button.expanded = this.open;
  };

  render() {
    return html`<div class="header">
      <div class="az-container content">
        <a class="logo" href="https://www.arizona.edu" title="The University of Arizona homepage">
          <img alt="The University of Arizona Wordmark Line Logo White" src=${WORDMARK} fetchpriority="high">
        </a>
        <div class="buttons"><slot @slotchange=${this.#onSlotChange}></slot></div>
      </div>
      <dialog class="panel" aria-label=${this.panelLabel} @cancel=${this.#onCancel}>
        <div class="backdrop" @click=${() => this.hidePanel()}></div>
        <div class="sheet">
          <div class="sheet-header">
            <az-brand-header-button href=${this.homeHref} label="Home">${icon(homeIcon)}</az-brand-header-button>
            <az-brand-header-button label="Close" @click=${() => this.hidePanel()}>${icon(closeIcon)}</az-brand-header-button>
          </div>
          <slot name="panel"></slot>
        </div>
      </dialog>
    </div>`;
  }
}

/**
 * `<az-brand-header-button label="Search"><svg slot="icon" …></svg></az-brand-header-button>`.
 *
 * A header button, such as Search or Menu: its icon above its label. Put the
 * icon in the `icon` slot, as an SVG with `fill="currentColor"` and
 * `aria-hidden="true"`. In an `<az-brand-header>`, it opens the header's
 * off-canvas panel, and `focus-target` names the id of a field in the panel to
 * focus, such as a search field. With `href`, it's a link instead, like the
 * panel's Home button.
 */
export class AzBrandHeaderButton extends LitElement {
  static styles = brandHeaderButtonStyles;

  // Focusing the element focuses its button.
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    label: {},
    href: {},
    focusTarget: { attribute: 'focus-target' },
    expanded: { attribute: false },
  };

  declare label?: string;
  declare href?: string;
  /** The id of a field in the panel to focus when this button opens it, such as a search field. */
  declare focusTarget?: string;
  /** Whether the panel this button opens is open. Set by its header. */
  declare expanded?: boolean;

  render() {
    const content = html`<slot name="icon"></slot><span class="label">${this.label}</span>`;
    if (this.href) return html`<a href=${this.href}>${content}</a>`;
    return html`<button
      type="button"
      aria-haspopup=${this.expanded === undefined ? nothing : 'dialog'}
      aria-expanded=${this.expanded === undefined ? nothing : String(this.expanded)}
    >${content}</button>`;
  }
}

/** Registers `<az-brand-header>` and `<az-brand-header-button>`, once. */
export function defineAzBrandHeader() {
  if (!customElements.get('az-brand-header-button')) customElements.define('az-brand-header-button', AzBrandHeaderButton);
  if (!customElements.get('az-brand-header')) customElements.define('az-brand-header', AzBrandHeader);
}

declare global {
  interface HTMLElementTagNameMap {
    'az-brand-header': AzBrandHeader;
    'az-brand-header-button': AzBrandHeaderButton;
  }
}
