import { LitElement } from 'lit';
import type { ButtonColor, ButtonSize } from './types';
/**
 * `<az-button color="outline-red" size="large">Apply</az-button>`, or with
 * `href`, a link: `<az-button href="/apply">Apply</az-button>`.
 *
 * `color` and `size` take the button contract's option names; with none, it's
 * a default-size red button. The element's content is the label.
 */
export declare class AzButton extends LitElement {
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
        color: {
            reflect: boolean;
        };
        size: {
            reflect: boolean;
        };
        href: {};
    };
    color?: ButtonColor;
    size?: ButtonSize;
    href?: string;
    render(): import("lit-html").TemplateResult<1>;
}
/** Registers `<az-button>`, once. */
export declare function defineAzButton(): void;
