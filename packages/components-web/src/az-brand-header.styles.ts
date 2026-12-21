import { az } from '@az-digital/tokens/dist/tokens.vars.js';
import tokens from '@az-digital/tokens/tokens.json';
import { unsafeCSS } from 'lit';

// `<az-brand-header>`'s and `<az-brand-header-button>`'s shadow styles, from the
// brand header contract (`packages/contracts/contracts/brand-header.contract.json`).
// Design tokens come from @az-digital/tokens' CSS variables, so the page has to load
// tokens.css; the header's own values are written as the contract writes them.

// CSS variables can't be used in media queries, so the breakpoints are read from
// tokens.json's values.
const { sm, md, lg, xl, xxl } = Object.fromEntries(Object.entries(tokens.az.breakpoint).map(([name, token]) => [name, token.$value]));
const belowLg = `(width < ${lg})`;

/** From the lg breakpoint up, where header buttons and the panel don't show. */
export const fromLg = `(width >= ${lg})`;

// The header's height, the contract's root height row: its minimum height, its
// fixed height below 992px, the space the page reserves for it while it's fixed,
// and the header buttons' height.
const headerHeight = '50px';

// The focus ring the logo and header buttons draw inside their edges.
const focusRing = `
    outline: ${az.focusRing.width.md} solid ${az.color.fg.white};
    outline-offset: calc(-1 * ${az.focusRing.width.md});
    border-radius: 2px;`;

// Built as strings from design token variables, which Lit's `css` tag can't
// interpolate; nothing in them comes from a caller.
export const brandHeaderStyles = unsafeCSS(`
  :host {
    display: block;
  }

  :host([hidden]) {
    display: none;
  }

  .header {
    box-sizing: border-box;
    min-height: ${headerHeight};
    background-color: ${az.color.brand.blue};
  }

  :host([color="red"]) .header {
    background-color: ${az.color.brand.red};
  }

  /* The contents, in the page's content width: half the grid gutter before them,
     and the header buttons at the right edge. */
  .content {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    width: 100%;
    min-height: ${headerHeight};
    margin-inline: auto;
    padding-left: calc(${az.grid.gutter} / 2);
    padding-right: 0;
  }

  @media (min-width: ${sm}) { .content { max-width: ${az.container.maxWidth.sm}; } }
  @media (min-width: ${md}) { .content { max-width: ${az.container.maxWidth.md}; } }
  @media (min-width: ${lg}) { .content { max-width: ${az.container.maxWidth.lg}; } }
  @media (min-width: ${xl}) { .content { max-width: ${az.container.maxWidth.xl}; } }
  @media (min-width: ${xxl}) { .content { max-width: ${az.container.maxWidth.xxl}; } }

  .logo {
    display: flex;
    flex: 0 1 auto;
    align-items: center;
    min-width: 0;
    min-height: ${headerHeight};
    margin-right: auto;
    color: ${az.color.fg.white};
  }

  .logo:focus-visible {${focusRing}
  }

  /* The official white wordmark, unaltered: it keeps its proportions inside this box. */
  .logo img {
    display: block;
    width: 211px;
    max-width: calc(100% - 10px);
    height: 16px;
    /* 10px inside the contents' left padding. */
    margin: 0 0 0 10px;
    object-fit: contain;
  }

  @media (min-width: ${sm}) {
    .logo img {
      width: 266.41px;
      height: 19.8px;
    }
  }

  .buttons {
    display: flex;
  }

  /* Header buttons, and the panel they open, only show below 992px. */
  @media (min-width: ${lg}) {
    .buttons {
      display: none;
    }
  }

  /*
   * The off-canvas panel: a modal dialog the full size of the screen, holding the
   * backdrop and the sheet that slides in from the right edge, the full width of
   * the screen. The contract records the backdrop's fade but not its color, and
   * the full-width sheet covers it, so it has no fill.
   */
  .panel {
    position: fixed;
    inset: 0;
    width: 100%;
    max-width: none;
    height: 100%;
    max-height: none;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    overflow: hidden;
  }

  .panel::backdrop {
    background: transparent;
  }

  .backdrop {
    position: absolute;
    inset: 0;
    opacity: 0;
    transition: opacity 150ms cubic-bezier(0, 0, 1, 1);
  }

  .sheet {
    position: absolute;
    inset: 0;
    overflow-y: auto;
    background-color: ${az.color.brand.white};
    transform: translateX(100%);
    transition: transform 300ms cubic-bezier(0.42, 0, 0.58, 1);
  }

  .panel.shown .backdrop {
    opacity: 1;
  }

  .panel.shown .sheet {
    transform: none;
  }

  /* The panel's bar, in the header's color: Home and Close, kept in view as the panel scrolls. */
  .sheet-header {
    position: sticky;
    top: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: ${az.spacing['100']};
    background-color: ${az.color.brand.blue};
  }

  :host([color="red"]) .sheet-header {
    background-color: ${az.color.brand.red};
  }

  @media (prefers-reduced-motion: reduce) {
    .backdrop,
    .sheet {
      transition: none;
    }
  }

  @media ${belowLg} {
    .header {
      height: ${headerHeight};
    }

    :host([fixed-on-mobile]) {
      position: fixed;
      top: 0;
      right: 0;
      left: 0;
      z-index: 100;
    }
  }
`);

/**
 * Page styles for a header that's fixed on mobile, which a shadow root can't
 * reach: the page's content starts below the header, reserving its height
 * (the contract's height row), and a section scrolled to stops the contract's scroll gap below it.
 */
export const fixedOnMobilePageStyles = `
  @media ${belowLg} {
    html {
      scroll-padding-top: calc(${headerHeight} + ${az.spacing['100']});
    }

    body {
      padding-top: ${headerHeight};
    }
  }
`;

export const brandHeaderButtonStyles = unsafeCSS(`
  :host {
    display: flex;
  }

  :host([hidden]) {
    display: none;
  }

  button,
  a {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: ${az.spacing['025']};
    min-width: 60px;
    min-height: ${headerHeight};
    margin: 0;
    padding: ${az.spacing['050']} 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    color: ${az.color.fg.white};
    font: inherit;
    text-decoration: none;
    cursor: pointer;
    transition-property: color, background-color, outline-color;
    transition-duration: 150ms;
    transition-timing-function: cubic-bezier(0.42, 0, 0.58, 1);
  }

  button:focus-visible,
  a:focus-visible {${focusRing}
  }

  /* An SVG with fill="currentColor", a sprite or an icon font glyph: 24px square, the label's color. */
  ::slotted([slot="icon"]) {
    display: block;
    flex: none;
    width: 24px;
    height: 24px;
    color: inherit;
  }

  .label {
    color: ${az.color.fg.white};
    font-size: 10px;
    line-height: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    button,
    a {
      transition: none;
    }
  }
`);
