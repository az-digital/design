import { LitElement, nothing, unsafeCSS } from 'lit';
import { html } from 'lit/static-html.js';
import { az } from '@az-digital/tokens/dist/tokens.vars.js';
import { cardBase, headingTag, linkCardStyles, zoomStyles } from './card-shared';

/**
 * `<az-link-card heading="Distance Locations" text="…" href="/locations">`.
 *
 * A title and text that go to one page, from the Link Card contract. The whole
 * card is one link: its title link covers it, and on hover, or while keyboard
 * focus is on it, the card shows its hover colors. The title is an `<h3>`; set
 * `heading-level` (2 to 6) to fit the page's outline.
 */
export class AzLinkCard extends LitElement {
  static styles = unsafeCSS(cardBase + linkCardStyles);

  static properties = {
    heading: {},
    text: {},
    href: {},
    headingLevel: { type: Number, attribute: 'heading-level' },
  };

  declare heading?: string;
  declare text?: string;
  declare href?: string;
  declare headingLevel?: number;

  /** What goes above the body, such as the Image Card's photo. */
  protected renderTop(): unknown {
    return nothing;
  }

  /** What goes above the title, such as the Icon Card's icon. */
  protected renderLead(): unknown {
    return nothing;
  }

  render() {
    const tag = headingTag(this.headingLevel);
    return html`<div class="card">
      ${this.renderTop()}
      <div class="body">
        ${this.renderLead()}
        <${tag} class="title"><a href=${this.href ?? ''}>${this.heading}</a></${tag}>
        <p class="text">${this.text}</p>
      </div>
    </div>`;
  }
}

/**
 * `<az-icon-card icon="map" heading="…" text="…" href="…">`.
 *
 * A Link Card with an icon above the title, from the Icon Card contract. `icon` is
 * a Material Symbols Rounded name, drawn with that icon font, which the page loads.
 * Or put an SVG with `fill="currentColor"` in the `icon` slot instead. The icon is
 * decorative, so it's hidden from screen readers.
 */
export class AzIconCard extends AzLinkCard {
  static styles = unsafeCSS(
    cardBase +
      linkCardStyles +
      `
  .icon {
    display: block;
    width: 60px;
    height: 60px;
    margin-bottom: ${az.spacing['200']};
    color: ${az.color.brand.azurite};
    font-family: "Material Symbols Rounded";
    font-size: 60px;
    font-weight: 300;
    font-variation-settings: "FILL" 0;
    line-height: 1;
    overflow: hidden;
  }

  .icon ::slotted(svg) {
    display: block;
    width: 60px;
    height: 60px;
  }
`,
  );

  static properties = { ...AzLinkCard.properties, icon: {} };

  declare icon?: string;

  protected renderLead() {
    return html`<span class="icon" aria-hidden="true"><slot name="icon">${this.icon}</slot></span>`;
  }
}

/**
 * `<az-image-card image="photo.jpg" image-alt="" heading="…" text="…" href="…">`.
 *
 * A Link Card with a 5:3 photo above the title, from the Image Card contract. The
 * photo is cropped to that shape, and zooms in on hover and with keyboard focus.
 * `image-alt` describes the photo; leave it empty when the title says it all.
 */
export class AzImageCard extends AzLinkCard {
  static styles = unsafeCSS(
    cardBase +
      linkCardStyles +
      zoomStyles +
      `
  .photo {
    aspect-ratio: 5 / 3;
  }
`,
  );

  static properties = { ...AzLinkCard.properties, image: {}, imageAlt: { attribute: 'image-alt' } };

  declare image?: string;
  declare imageAlt?: string;

  protected renderTop() {
    return html`<div class="photo"><img class="image" src=${this.image ?? ''} alt=${this.imageAlt ?? ''}></div>`;
  }
}

/** Registers `<az-link-card>`, `<az-icon-card>` and `<az-image-card>`, once each. */
export function defineAzLinkCards() {
  if (!customElements.get('az-link-card')) customElements.define('az-link-card', AzLinkCard);
  if (!customElements.get('az-icon-card')) customElements.define('az-icon-card', AzIconCard);
  if (!customElements.get('az-image-card')) customElements.define('az-image-card', AzImageCard);
}

declare global {
  interface HTMLElementTagNameMap {
    'az-link-card': AzLinkCard;
    'az-icon-card': AzIconCard;
    'az-image-card': AzImageCard;
  }
}
