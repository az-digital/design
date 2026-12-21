import { az } from '@az-digital/tokens/dist/tokens.vars.js';
import { unsafeCSS } from 'lit';

// `<az-brand-header>`'s and `<az-brand-header-button>`'s shadow styles, from the
// brand header contract (`packages/contracts/contracts/brand-header.contract.json`)
// and the Arizona Header page. Design tokens come from @az-digital/tokens' CSS
// variables, so the page has to load tokens.css; the header's own values are written
// here. Layout that the contract doesn't record (the logo and buttons sitting in a
// page-width container, with the buttons at its right edge) follows Arizona
// Bootstrap's current release.

// CSS variables can't be used in media queries. These match the breakpoint tokens.
const sm = '576px';
const md = '768px';
const lg = '992px';
const xl = '1200px';
const xxl = '1400px';
const belowLg = `(max-width: calc(${lg} - 0.02px))`;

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
    min-height: 50px;
    background-color: ${az.color.brand.blue};
  }

  :host([color="red"]) .header {
    background-color: ${az.color.brand.red};
  }

  .container {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    width: 100%;
    min-height: 50px;
    margin-inline: auto;
    padding-left: calc(${az.grid.gutter} / 2);
  }

  @media (min-width: ${sm}) { .container { max-width: ${az.container.maxWidth.sm}; } }
  @media (min-width: ${md}) { .container { max-width: ${az.container.maxWidth.md}; } }
  @media (min-width: ${lg}) { .container { max-width: ${az.container.maxWidth.lg}; } }
  @media (min-width: ${xl}) { .container { max-width: ${az.container.maxWidth.xl}; } }
  @media (min-width: ${xxl}) { .container { max-width: ${az.container.maxWidth.xxl}; } }

  .logo {
    display: flex;
    flex: 0 0 auto;
    align-items: center;
    min-width: 0;
    min-height: 50px;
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
      height: 50px;
    }

    .logo {
      flex-shrink: 1;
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
 * reach: the page starts below the header, and a section scrolled to stops the
 * contract's scroll gap below it.
 */
export const fixedOnMobilePageStyles = `
  @media ${belowLg} {
    html {
      scroll-padding-top: calc(50px + ${az.spacing['100']});
    }

    body {
      padding-top: 50px;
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
    min-height: 50px;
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
