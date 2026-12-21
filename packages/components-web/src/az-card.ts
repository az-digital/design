import { html, LitElement } from 'lit';
import { unsafeStatic, html as staticHtml } from 'lit/static-html.js';
import { cardStyles } from './az-card.styles';

/**
 * `<az-card heading="Office Hours"><p>Drop in, or book a time.</p></az-card>`.
 *
 * A title and any content in a Cloud box, from the card contract. It isn't a
 * link. Its `heading` attribute is the title, drawn as an `<h3>`; set
 * `heading-level` (2 to 6) to fit the page's outline. Its content is its slot:
 * rich text after the title, such as paragraphs, a list or a small table. Put a
 * label above it in the `header` slot and a note below it in the `footer` slot.
 */
export class AzCard extends LitElement {
  static styles = cardStyles;

  static properties = {
    heading: {},
    headingLevel: { type: Number, attribute: 'heading-level' },
    hasHeader: { state: true },
    hasFooter: { state: true },
  };

  declare heading?: string;
  declare headingLevel?: number;
  declare hasHeader: boolean;
  declare hasFooter: boolean;

  constructor() {
    super();
    this.hasHeader = false;
    this.hasFooter = false;
  }

  // A header or footer only draws when its slot has content.
  #onSlotChange = (event: Event) => {
    const slot = event.target as HTMLSlotElement;
    const filled = slot.assignedNodes({ flatten: true }).some((node) => node.nodeType === Node.ELEMENT_NODE || node.textContent?.trim());
    if (slot.name === 'header') this.hasHeader = filled;
    if (slot.name === 'footer') this.hasFooter = filled;
  };

  render() {
    const level = Math.min(6, Math.max(2, Math.trunc(this.headingLevel ?? 3)));
    const tag = unsafeStatic(`h${level}`);
    return html`<div class="card">
      <div class="header" ?hidden=${!this.hasHeader}><slot name="header" @slotchange=${this.#onSlotChange}></slot></div>
      <div class="body">
        ${staticHtml`<${tag} class="title">${this.heading}</${tag}>`}
        <slot></slot>
      </div>
      <div class="footer" ?hidden=${!this.hasFooter}><slot name="footer" @slotchange=${this.#onSlotChange}></slot></div>
    </div>`;
  }
}

/** Registers `<az-card>`, once. */
export function defineAzCard() {
  if (!customElements.get('az-card')) customElements.define('az-card', AzCard);
}

declare global {
  interface HTMLElementTagNameMap {
    'az-card': AzCard;
  }
}
