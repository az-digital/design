import { az } from '@az-digital/tokens/dist/tokens.vars.js';
import { unsafeCSS } from 'lit';

// `<az-card>`'s shadow styles, from the card contract
// (`packages/contracts/contracts/card.contract.json`). Its design tokens come from
// @az-digital/tokens' CSS variables, so the page has to load tokens.css; its own
// values, the title and text sizes, are written here.
export const cardStyles = unsafeCSS(`
  :host {
    display: block;
  }

  :host([hidden]) {
    display: none;
  }

  .card {
    border: 0 solid transparent;
    border-radius: ${az.radius['4']};
    background-color: ${az.color.bg.card.cloud};
    color: ${az.color.brand.tinta};
  }

  .body {
    padding: ${az.spacing['300']} ${az.spacing['300']};
    font-size: 18px;
    font-weight: ${az.fontWeight.normal};
    line-height: ${az.lineHeight['150']};
  }

  .title {
    margin: 0 0 ${az.spacing['100']};
    color: ${az.color.brand.azurite};
    font-size: 22px;
    font-weight: ${az.fontWeight.bold};
    line-height: ${az.lineHeight['133']};
  }

  /* Each block of rich text in the slot, such as a paragraph or a list: 16px
     between blocks. A page's own rules for p or ul beat
     ::slotted ones, so the spacing is important: important rules in a shadow
     root win over the page's. */
  .body ::slotted(*) {
    margin-top: 0 !important;
    margin-bottom: ${az.spacing['200']} !important;
    color: ${az.color.brand.tinta};
    font-size: 18px;
    font-weight: ${az.fontWeight.normal};
    line-height: ${az.lineHeight['150']};
  }

  /* None after the last block: the slot's negative margin cancels its 16px. The
     last block can't be selected, since a header or footer can come after it. */
  .body slot:not([name]) {
    display: block;
    margin-bottom: calc(-1 * ${az.spacing['200']});
  }

  .header,
  .footer {
    padding: ${az.spacing['150']} ${az.spacing['300']};
  }

  .header[hidden],
  .footer[hidden] {
    display: none;
  }

  /* Forced colors (high contrast) modes remove the fill, so draw a 1px border to
     keep the card's edge. */
  @media (forced-colors: active) {
    .card {
      border-width: 1px;
      border-color: CanvasText;
    }
  }
`);
