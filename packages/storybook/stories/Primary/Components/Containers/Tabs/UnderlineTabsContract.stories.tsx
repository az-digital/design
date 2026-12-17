import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { page } from '@vitest/browser/context';
import { renderUnderlineTabs } from '@az-digital/components-html';
import { checkContract } from '../../contractCheck';

// Checks Arizona Bootstrap's underline tabs against the underline-tabs
// contract, in each of a tab's states, sizes and widths. It's a test, so it
// stays out of the sidebar and the docs.

const largeMarkup = renderUnderlineTabs({
  tabs: [
    { label: 'Current', current: true },
    { label: 'At rest' },
    { label: 'Disabled', disabled: true },
  ],
});

const smallMarkup = renderUnderlineTabs({
  size: 'small',
  tabs: [
    { label: 'Current', current: true },
    { label: 'At rest' },
  ],
});

// A tab row's checkable (non-disabled) tabs, against the contract's default
// anatomy plus state.current for whichever tab is marked .active, and
// whatever size options this row's size calls for at the current viewport.
//
// `root` is the wrapper div, which draws the contract's root-level rule
// (border.bottom), not the ul: the ul needs padding and a matching negative
// margin so a focused tab's ring has room on every side (the patch's
// override/_nav.scss), which would shift a border-bottom on the same
// element away from the tabs it's meant to sit under — so the rule moved
// to the wrapper, which never gets that padding. `.nav-link` elements are
// still found through it, since they're its descendants either way.
//
// `list` is deliberately left out of `parts`: the contract's list.gap row is
// a fixed 44px (the large size's value), since gap narrows at three tiers
// that aren't part of the size variant — it varies by viewport width alone,
// below 768px, independent of which size was chosen. Passing `list` would
// make checkContract compare every width against that fixed 44px. Omitting
// it skips the gap row entirely (checkContract filters rows to the parts
// it's given); gap is asserted separately in each story below, against
// whatever tier the current viewport width calls for.
async function checkTabs(root: HTMLElement, sizeOptions: string[] = []) {
  const tabs = [...root.querySelectorAll<HTMLElement>('.nav-link')];
  const checkable = tabs.filter((tab) => !tab.classList.contains('disabled'));

  // checkContract reads the resting rows, hover rows (really hovered, since
  // .nav.nav-underline .nav-link:hover sets color directly rather than a
  // resting CSS variable), and focus-visible rows, so the contract's
  // disabled state isn't one it can check. The disabled tab is checked
  // against the contract's disabled rows separately instead of being passed
  // through here, where it would be compared with the resting look it's
  // meant to differ from.
  //
  // Checked one tab at a time, not with Promise.all: real hover moves one
  // shared pointer, so two tabs hovering concurrently race each other.
  const mismatches: string[] = [];
  for (const tab of checkable) {
    // The root's rule is read from the row itself; each tab and its label
    // are read from its link, whose text is the label, and whose
    // focus-visible ring is read from itself, not the shared root.
    mismatches.push(
      ...(await checkContract(
        { parts: { root, tab, 'tab.label': tab }, focus: tab, hover: 'real' },
        'underline-tabs',
        [...sizeOptions, ...(tab.classList.contains('active') ? ['state.current'] : [])],
      )),
    );
  }

  return { tabs, checkable, mismatches };
}

// Expected tiers for list.gap, intentionally outside the contract's size
// variant (see checkTabs above): 12px below 576px; 32px from 576px up to
// 768px, or at 768px and up when the small size holds; 44px at 768px and up
// for the large size.
function expectedGap(width: number, size: 'large' | 'small') {
  if (width < 576) return '12px';
  if (width < 768 || size === 'small') return '32px';
  return '44px';
}

const meta = {
  title: 'Primary/Components/Containers/Tabs/Underline Tabs contract check',
  tags: ['!dev', '!autodocs'],
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

// Large chosen, 768px and up: the default anatomy, 44px gap.
export const UnderlineTabsLarge: Story = {
  render: () => <div dangerouslySetInnerHTML={{ __html: largeMarkup }} />,
  play: async ({ canvasElement }) => {
    await page.viewport(1024, 400);
    await document.fonts.ready;
    const root = canvasElement.querySelector<HTMLElement>('.nav-underline-wrapper');
    const list = canvasElement.querySelector<HTMLElement>('ul.nav-underline');
    await expect(root).not.toBeNull();
    await expect(list).not.toBeNull();
    if (!root || !list) return;

    const { tabs, checkable, mismatches } = await checkTabs(root);
    await expect(tabs).toHaveLength(3);
    await expect(checkable).toHaveLength(2);
    await expect(mismatches).toEqual([]);
    await expect(getComputedStyle(list).columnGap).toBe(expectedGap(1024, 'large'));

    // The disabled state, which checkContract doesn't cover: a Gray 600 label
    // and no underline of its own.
    const disabled = tabs.find((tab) => tab.classList.contains('disabled'));
    await expect(disabled).toBeDefined();
    if (!disabled) return;
    const style = getComputedStyle(disabled);
    await expect(style.color).toBe('rgb(108, 117, 125)');
    await expect(style.borderBottomWidth).toBe('0px');
  },
};

// Large chosen, below 768px: every row is small regardless of that choice —
// the one behavior that isn't a plain two-tier responsive scale.
export const UnderlineTabsLargeBelowMd: Story = {
  render: () => <div dangerouslySetInnerHTML={{ __html: largeMarkup }} />,
  play: async ({ canvasElement }) => {
    await page.viewport(700, 400);
    await document.fonts.ready;
    const root = canvasElement.querySelector<HTMLElement>('.nav-underline-wrapper');
    const list = canvasElement.querySelector<HTMLElement>('ul.nav-underline');
    await expect(root).not.toBeNull();
    await expect(list).not.toBeNull();
    if (!root || !list) return;

    const { mismatches } = await checkTabs(root, ['size.small']);
    await expect(mismatches).toEqual([]);
    await expect(getComputedStyle(list).columnGap).toBe(expectedGap(700, 'small'));
  },
};

// Small chosen, 768px and up: stays small rather than upgrading to large —
// the case that would silently regress without --size-small's own
// media-breakpoint-up(md) block.
export const UnderlineTabsSmall: Story = {
  render: () => <div dangerouslySetInnerHTML={{ __html: smallMarkup }} />,
  play: async ({ canvasElement }) => {
    await page.viewport(1024, 400);
    await document.fonts.ready;
    const root = canvasElement.querySelector<HTMLElement>('.nav-underline-wrapper');
    const list = canvasElement.querySelector<HTMLElement>('ul.nav-underline');
    await expect(root).not.toBeNull();
    await expect(list).not.toBeNull();
    if (!root || !list) return;

    const { tabs, mismatches } = await checkTabs(root, ['size.small']);
    await expect(tabs).toHaveLength(2);
    await expect(mismatches).toEqual([]);
    await expect(getComputedStyle(list).columnGap).toBe(expectedGap(1024, 'small'));
  },
};

// Below 576px: the gap narrows further, regardless of size, tight enough
// that the next tab is deliberately left partly visible as a scroll cue.
export const UnderlineTabsBelowSm: Story = {
  render: () => <div dangerouslySetInnerHTML={{ __html: largeMarkup }} />,
  play: async ({ canvasElement }) => {
    await page.viewport(400, 400);
    await document.fonts.ready;
    const list = canvasElement.querySelector<HTMLElement>('ul.nav-underline');
    await expect(list).not.toBeNull();
    if (!list) return;

    await expect(getComputedStyle(list).columnGap).toBe(expectedGap(400, 'small'));
    await expect(getComputedStyle(list).flexWrap).toBe('nowrap');
    await expect(getComputedStyle(list).overflowX).toBe('auto');
  },
};
