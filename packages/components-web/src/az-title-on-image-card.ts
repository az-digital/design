import { LitElement, unsafeCSS } from 'lit';
import { html } from 'lit/static-html.js';
import { az } from '@az-digital/tokens/dist/tokens.vars.js';
import { fade, headingTag, zoomStyles } from './card-shared';

const styles = `
  :host {
    display: block;
  }

  :host([hidden]) {
    display: none;
  }

  .card {
    position: relative;
    overflow: hidden;
    border: 0 solid transparent;
    border-radius: ${az.radius['4']};
  }

  .photo {
    aspect-ratio: 1 / 1;
  }

  /* The title sits at the bottom of the photo, on a gradient over its bottom half
     that runs from transparent to Blue. */
  .title {
    position: absolute;
    inset: auto 0 0;
    display: flex;
    align-items: flex-end;
    box-sizing: border-box;
    height: 50%;
    margin: 0;
    padding: 0 ${az.spacing['300']} ${az.spacing['300']};
    background-image: linear-gradient(to bottom, transparent, ${az.color.brand.blue});
    color: ${az.color.brand.white};
    font-size: 22px;
    font-weight: ${az.fontWeight.bold};
    line-height: ${az.lineHeight['133']};
    transition: color ${fade};
  }

  .title a {
    color: inherit;
    text-decoration: none;
  }

  /* The title link covers the card. */
  .title a::after {
    content: "";
    position: absolute;
    inset: 0;
  }

  .title a:focus-visible {
    outline: ${az.focusRing.width.md} solid ${az.color.brand.rain};
  }

  .card:hover .title,
  .card:has(.title a:focus-visible) .title {
    color: ${az.color.brand.rain};
  }

  .card:hover .title a,
  .card:has(.title a:focus-visible) .title a {
    text-decoration: underline;
  }

  @media (prefers-reduced-motion: reduce) {
    .title {
      transition: none;
    }
  }
`;

/**
 * `<az-title-on-image-card image="photo.jpg" image-alt="" heading="Tucson" href="/tucson">`.
 *
 * A square photo with only a title on it, from the Title on Image Card contract.
 * The whole card is one link: its title link covers it. On hover, and while
 * keyboard focus is on it, the photo zooms and the title turns Rain and is
 * underlined. The title is an `<h3>`; set `heading-level` (2 to 6) to fit the
 * page's outline.
 */
export class AzTitleOnImageCard extends LitElement {
  static styles = unsafeCSS(styles + zoomStyles);

  static properties = {
    heading: {},
    href: {},
    image: {},
    imageAlt: { attribute: 'image-alt' },
    headingLevel: { type: Number, attribute: 'heading-level' },
  };

  declare heading?: string;
  declare href?: string;
  declare image?: string;
  declare imageAlt?: string;
  declare headingLevel?: number;

  render() {
    const tag = headingTag(this.headingLevel);
    return html`<div class="card">
      <div class="photo"><img class="image" src=${this.image ?? ''} alt=${this.imageAlt ?? ''}></div>
      <${tag} class="title"><a href=${this.href ?? ''}>${this.heading}</a></${tag}>
    </div>`;
  }
}

/** Registers `<az-title-on-image-card>`, once. */
export function defineAzTitleOnImageCard() {
  if (!customElements.get('az-title-on-image-card')) customElements.define('az-title-on-image-card', AzTitleOnImageCard);
}

declare global {
  interface HTMLElementTagNameMap {
    'az-title-on-image-card': AzTitleOnImageCard;
  }
}
