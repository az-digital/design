import { LitElement } from 'lit';
import type { ButtonColor, ButtonSize } from './types';
/**
 * `<az-button color="outline-red" size="large">Apply</az-button>`.
 *
 * The element draws a `<button>` in its shadow root with its own styles, from
 * the button contract, so it doesn't need Arizona Bootstrap. Its `color` and
 * `size` attributes (and properties) take the contract's option names; with
 * none, it's a default-size red button. The element's content is the label.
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
    };
    color?: ButtonColor;
    size?: ButtonSize;
    render(): import("lit-html").TemplateResult<1>;
}
/** Registers `<az-button>`, once. */
export declare function defineAzButton(): void;
