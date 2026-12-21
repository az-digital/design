import tokens from '@az-digital/tokens/tokens.json';
import { az } from '@az-digital/tokens/dist/tokens.vars.js';
import { unsafeCSS } from 'lit';

// `<az-underline-tabs>` and `<az-tab>`'s shadow styles, from the underline-tabs
// contract (`packages/contracts/contracts/underline-tabs.contract.json`). Its
// design tokens come from @az-digital/tokens' CSS variables, so the page has to
// load tokens.css; its own values are written here.

const brand = az.color.brand;
const spacing = az.spacing;

// A media query can't read a CSS variable, so the breakpoints' widths are read
// from the design tokens themselves.
const sm = tokens.az.breakpoint.sm.$value;
const md = tokens.az.breakpoint.md.$value;

// Room for a focused tab's ring, which sits 2px outside the tab: the list
// scrolls, and a scrolling box clips whatever reaches past its padding.
const ringClearance = `calc(${az.focusRing.width.md} + 2px)`;

// Built as a string from design token variables, which Lit's `css` tag can't
// interpolate; nothing in it comes from a caller.
export const underlineTabsStyles = unsafeCSS(`
  :host {
    /* The rule beneath the row, which each tab's underline sits on. */
    display: flow-root;
    border-bottom: ${az.border.width.md} solid ${brand.gray['400']};
    /* The tabs inherit their type from the row, so the row's size sets it. */
    font-family: ${az.fontFamily.sansSerif};
    font-size: ${az.fontSize.h6};
    line-height: ${az.lineHeight['125']};
    --gap: ${spacing['150']};
  }

  :host([hidden]) {
    display: none;
  }

  .list {
    display: flex;
    flex-wrap: nowrap;
    /* Tabs sit on the bottom of the row, so every tab's underline lands on the
       rule, whatever its height: a disabled tab has no underline, so it's
       shorter than the others. */
    align-items: flex-end;
    gap: var(--gap);
    /* A row that doesn't fit scrolls instead of wrapping, so a tab cut off at
       the edge is a cue that there's more. The padding gives a focused tab's
       ring room inside the scrolling box, and the matching negative margin
       keeps the tabs where they'd be without it, flush with the rule. */
    overflow-x: auto;
    padding: ${ringClearance};
    margin: calc(-1 * ${ringClearance});
  }

  @media (min-width: ${sm}) {
    :host {
      --gap: ${spacing['250']};
    }
  }

  /* Size is a choice from the md breakpoint up: large unless small is chosen.
     Below it, every row is small. */
  @media (min-width: ${md}) {
    :host(:not([size="small"])) {
      --gap: ${spacing['500']};
      font-size: ${az.fontSize.h4};
      line-height: ${az.lineHeight['150']};
    }
  }
`);

export const tabStyles = unsafeCSS(`
  :host {
    /* A column, so the hidden bold copy of the label below sets the tab's
       width: the tab is always as wide as its label in bold, and the tabs
       after it don't move when its label turns bold. */
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    flex-shrink: 0;
    box-sizing: border-box;
    padding: ${spacing['100']} ${spacing['150']};
    border-bottom: 4px solid transparent;
    color: ${brand.azurite};
    font-weight: ${az.fontWeight.semibold};
    white-space: nowrap;
    cursor: pointer;
  }

  :host([hidden]) {
    display: none;
  }

  /* Hovering previews what choosing the tab looks like, so a hovered tab
     looks the same as the current one. Keyboard focus changes nothing but the
     ring, so a focused tab keeps the look it has without it. */
  :host([current]),
  :host(:not([disabled]):hover) {
    border-bottom-color: ${brand.blue};
    color: ${brand.blue};
    font-weight: ${az.fontWeight.bold};
  }

  :host(:focus-visible) {
    outline: ${az.focusRing.width.md} solid ${brand.bougainvillea};
    outline-offset: 2px;
    border-radius: 2px;
  }

  :host([disabled]) {
    border-bottom-width: 0;
    color: ${brand.gray['600']};
    cursor: default;
  }

  .reserve {
    height: 0;
    overflow: hidden;
    font-weight: ${az.fontWeight.bold};
    visibility: hidden;
  }
`);
