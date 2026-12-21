import { LitElement } from 'lit';
import type { BrandHeaderColor } from './types';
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
export declare class AzBrandHeader extends LitElement {
    #private;
    static styles: import("lit").CSSResult[];
    static properties: {
        color: {
            reflect: boolean;
        };
        fixedOnMobile: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        homeHref: {
            attribute: string;
        };
        panelLabel: {
            attribute: string;
        };
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    color?: BrandHeaderColor;
    fixedOnMobile: boolean;
    homeHref: string;
    panelLabel: string;
    /** Whether the off-canvas panel is open. */
    open: boolean;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** Opens the off-canvas panel. */
    showPanel(): void;
    /** Closes the off-canvas panel. */
    hidePanel(): void;
    updated(changed: Map<string, unknown>): void;
    render(): import("lit-html").TemplateResult<1>;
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
export declare class AzBrandHeaderButton extends LitElement {
    static styles: import("lit").CSSResult;
    static shadowRootOptions: {
        delegatesFocus: boolean;
        clonable?: boolean;
        customElementRegistry?: CustomElementRegistry | null;
        mode: ShadowRootMode;
        serializable?: boolean;
        slotAssignment?: SlotAssignmentMode;
    };
    static properties: {
        label: {};
        href: {};
        focusTarget: {
            attribute: string;
        };
        expanded: {
            attribute: boolean;
        };
    };
    label?: string;
    href?: string;
    /** The id of a field in the panel to focus when this button opens it, such as a search field. */
    focusTarget?: string;
    /** Whether the panel this button opens is open. Set by its header. */
    expanded?: boolean;
    render(): import("lit-html").TemplateResult<1>;
}
/** Registers `<az-brand-header>` and `<az-brand-header-button>`, once. */
export declare function defineAzBrandHeader(): void;
declare global {
    interface HTMLElementTagNameMap {
        'az-brand-header': AzBrandHeader;
        'az-brand-header-button': AzBrandHeaderButton;
    }
}
