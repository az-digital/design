import { az } from '@az-digital/tokens/dist/tokens.vars.js';
import { unsafeStatic } from 'lit/static-html.js';

// What the card elements share, from the card contracts
// (`packages/contracts/contracts/*card.contract.json`). Their design tokens come from
// @az-digital/tokens' CSS variables, so the page has to load tokens.css; their own
// values, such as the title and text sizes, are written here.

/** The title's heading element: h3 by default, or the level a card's `heading-level` asks for, 2 to 6. */
export function headingTag(level?: number) {
  return unsafeStatic(`h${Math.min(6, Math.max(2, Math.trunc(level ?? 3)))}`);
}

// The colors fade over 300ms, ease-out.
export const fade = `300ms cubic-bezier(0, 0, 0.58, 1)`;

/** The host, and a Cloud card's box, body, title and text. */
export const cardBase = `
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
    background-color: ${az.color.bg.card.cloud};
    color: ${az.color.brand.tinta};
  }

  .body {
    padding: ${az.spacing['300']} ${az.spacing['300']};
  }

  .title {
    margin: 0 0 ${az.spacing['100']};
    color: ${az.color.brand.azurite};
    font-size: 22px;
    font-weight: ${az.fontWeight.bold};
    line-height: ${az.lineHeight['133']};
  }

  .text {
    margin: 0 0 ${az.spacing['200']};
    color: ${az.color.brand.tinta};
    font-size: 18px;
    font-weight: ${az.fontWeight.normal};
    line-height: ${az.lineHeight['150']};
  }

  .body > .text:last-child {
    margin-bottom: 0;
  }

  /* Forced colors (high contrast) modes remove the fill, so draw a 1px border to
     keep the card's edge. */
  @media (forced-colors: active) {
    .card {
      border-width: 1px;
      border-color: CanvasText;
    }
  }
`;

/**
 * A card that's one link: its title link covers it, and on hover, or while
 * keyboard focus is on the link, the card shows its hover colors. The Link, Icon
 * and Image Cards.
 */
export const linkCardStyles = `
  .card {
    transition: background-color ${fade};
  }

  .title,
  .text,
  .icon {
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

  .card:hover,
  .card:has(.title a:focus-visible) {
    background-color: ${az.color.bg.card.cloudHover};
  }

  .card:hover .title,
  .card:has(.title a:focus-visible) .title,
  .card:hover .icon,
  .card:has(.title a:focus-visible) .icon {
    color: ${az.color.brand.rain};
  }

  .card:hover .title a,
  .card:has(.title a:focus-visible) .title a {
    text-decoration: underline;
  }

  .card:hover .text,
  .card:has(.title a:focus-visible) .text {
    color: ${az.color.brand.white};
  }

  /* On a device that can't hover, such as a phone, the title is always underlined. */
  @media (hover: none) {
    .title a {
      text-decoration: underline;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .card,
    .title,
    .text,
    .icon {
      transition: none;
    }
  }
`;

/** A photo that zooms in 8% over 250ms, ease, on hover and with keyboard focus, inside the card's corners. */
export const zoomStyles = `
  .photo {
    overflow: hidden;
  }

  .image {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 250ms cubic-bezier(0.25, 0.1, 0.25, 1);
  }

  .card:hover .image,
  .card:has(.title a:focus-visible) .image {
    transform: scale(1.08);
  }

  @media (prefers-reduced-motion: reduce) {
    .image {
      transition: none;
    }
  }
`;
