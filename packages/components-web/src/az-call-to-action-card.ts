import { LitElement, unsafeCSS } from 'lit';
import { html } from 'lit/static-html.js';
import { az } from '@az-digital/tokens/dist/tokens.vars.js';
import { defineAzButton } from './az-button';
import { cardBase, headingTag } from './card-shared';

const styles = `
  /* The button, 16px below the text's own 16px. It's inline, so the two don't
     collapse into one. */
  .action {
    margin-top: ${az.spacing['200']};
  }

  /* The button's link covers the card, so pressing anywhere on it does what the
     button does. */
  .action::part(button)::after {
    content: "";
    position: absolute;
    inset: 0;
  }
`;

/**
 * `<az-call-to-action-card heading="Stay in touch" text="…" button="Subscribe" href="/subscribe">`.
 *
 * A title, text and one button, for one action, from the Call to Action Card
 * contract. The button is a default size Red `<az-button>` link, and its link
 * covers the card, so the whole card is clickable. Keyboard focus lands on the
 * button. The title is an `<h3>`; set `heading-level` (2 to 6) to fit the page's
 * outline.
 */
export class AzCallToActionCard extends LitElement {
  static styles = unsafeCSS(cardBase + styles);

  static properties = {
    heading: {},
    text: {},
    button: {},
    href: {},
    headingLevel: { type: Number, attribute: 'heading-level' },
  };

  declare heading?: string;
  declare text?: string;
  declare button?: string;
  declare href?: string;
  declare headingLevel?: number;

  connectedCallback() {
    super.connectedCallback();
    defineAzButton();
  }

  render() {
    const tag = headingTag(this.headingLevel);
    return html`<div class="card">
      <div class="body">
        <${tag} class="title">${this.heading}</${tag}>
        <p class="text">${this.text}</p>
        <az-button class="action" href=${this.href ?? ''}>${this.button}</az-button>
      </div>
    </div>`;
  }
}

/** Registers `<az-call-to-action-card>`, and the `<az-button>` it uses, once. */
export function defineAzCallToActionCard() {
  defineAzButton();
  if (!customElements.get('az-call-to-action-card')) customElements.define('az-call-to-action-card', AzCallToActionCard);
}

declare global {
  interface HTMLElementTagNameMap {
    'az-call-to-action-card': AzCallToActionCard;
  }
}
