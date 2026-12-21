import { LitElement, unsafeCSS } from 'lit';
import { html } from 'lit/static-html.js';
import { az } from '@az-digital/tokens/dist/tokens.vars.js';
import { cardBase, headingTag } from './card-shared';

/** One of a Quick Links Card's links. */
export type QuickLink = { label: string; href: string };

const styles = `
  .links {
    display: flex;
    flex-direction: column;
    gap: ${az.spacing['150']};
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .link {
    color: ${az.color.brand.azurite};
    font-family: proxima-nova-condensed, "Proxima Nova Condensed", proxima-nova, calibri, sans-serif;
    font-size: 18px;
    font-weight: ${az.fontWeight.semibold};
    line-height: ${az.lineHeight['150']};
    text-decoration: underline;
  }
`;

/**
 * `<az-quick-links-card heading="Resources" text="…" links='[{"label":"Advising","href":"/advising"}]'>`.
 *
 * A title, text and a list of links, from the Quick Links Card contract. The card
 * isn't a link itself, so it has no hover colors: each link is its own. `links` is
 * a JSON list of `{ "label", "href" }`, or set the `links` property from script.
 * The title is an `<h3>`; set `heading-level` (2 to 6) to fit the page's outline.
 */
export class AzQuickLinksCard extends LitElement {
  static styles = unsafeCSS(cardBase + styles);

  static properties = {
    heading: {},
    text: {},
    links: { type: Array },
    headingLevel: { type: Number, attribute: 'heading-level' },
  };

  declare heading?: string;
  declare text?: string;
  declare links?: QuickLink[];
  declare headingLevel?: number;

  render() {
    const tag = headingTag(this.headingLevel);
    return html`<div class="card">
      <div class="body">
        <${tag} class="title">${this.heading}</${tag}>
        <p class="text">${this.text}</p>
        <ul class="links">
          ${(this.links ?? []).map(({ label, href }) => html`<li><a class="link" href=${href}>${label}</a></li>`)}
        </ul>
      </div>
    </div>`;
  }
}

/** Registers `<az-quick-links-card>`, once. */
export function defineAzQuickLinksCard() {
  if (!customElements.get('az-quick-links-card')) customElements.define('az-quick-links-card', AzQuickLinksCard);
}

declare global {
  interface HTMLElementTagNameMap {
    'az-quick-links-card': AzQuickLinksCard;
  }
}
