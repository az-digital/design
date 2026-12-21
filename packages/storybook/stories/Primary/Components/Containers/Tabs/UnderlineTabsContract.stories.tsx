import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { page } from '@vitest/browser/context';
import { defineAzUnderlineTabs, renderAzUnderlineTabs, type AzTab, type AzUnderlineTabs, type UnderlineTabsSize } from '@az-digital/components-web';
import { checkContract } from '../../contractCheck';

// Checks the Web Components library's <az-underline-tabs> against the
// underline-tabs contract, in each of a tab's states, sizes and widths, and its
// keyboard behavior. It's a test, so it stays out of the sidebar and the docs.

const tabs = [
  { label: 'Current', current: true },
  { label: 'At rest' },
  { label: 'Disabled', disabled: true },
];

const markup = (size?: UnderlineTabsSize) => renderAzUnderlineTabs({ tabs, size });

// The gap's tiers aren't part of the size variant (see the contract's list.gap),
// so `list` isn't passed to checkContract and the gap is checked here instead.
function expectedGap(width: number, size: UnderlineTabsSize) {
  if (width < 576) return '12px';
  if (width < 768 || size === 'small') return '20px';
  return '40px';
}

// The row against the contract at one viewport width: each tab that can be
// chosen (one at a time, since real hover moves one shared pointer), then the
// disabled tab's own rows, which checkContract doesn't cover.
async function checkRow(canvasElement: HTMLElement, width: number, size: UnderlineTabsSize) {
  await page.viewport(width, 400);
  await document.fonts.ready;
  const root = canvasElement.querySelector<AzUnderlineTabs>('az-underline-tabs');
  await expect(root).not.toBeNull();
  if (!root) return;
  await root.updateComplete;

  // Below 768px every row is small, whichever size was chosen.
  const sizeOptions = width < 768 || size === 'small' ? ['size.small'] : [];
  const all = [...root.querySelectorAll<AzTab>('az-tab')];
  const mismatches: string[] = [];
  for (const tab of all.filter((each) => !each.disabled)) {
    mismatches.push(
      ...(await checkContract(
        { parts: { root, tab, 'tab.label': tab }, focus: tab, hover: 'real' },
        'underline-tabs',
        [...sizeOptions, ...(tab.current ? ['state.current'] : [])],
      )),
    );
  }
  await expect(mismatches).toEqual([]);

  const list = root.shadowRoot?.querySelector<HTMLElement>('.list');
  await expect(list && getComputedStyle(list).columnGap).toBe(expectedGap(width, size));

  // A disabled tab: a Gray 600 label, and a transparent underline as tall as the
  // others', so it's the same height and its label lines up with theirs.
  const disabled = all.find((tab) => tab.disabled);
  await expect(disabled).toBeDefined();
  if (!disabled) return;
  await expect(getComputedStyle(disabled).color).toBe('rgb(108, 117, 125)');
  await expect(getComputedStyle(disabled).borderBottomWidth).toBe('4px');
  await expect(getComputedStyle(disabled).borderBottomColor).toBe('rgba(0, 0, 0, 0)');
  await expect(all.map((tab) => tab.getBoundingClientRect().height)).toEqual(all.map(() => all[0].getBoundingClientRect().height));

  // Every tab sits on the rule.
  const ruleTop = root.getBoundingClientRect().bottom - parseFloat(getComputedStyle(root).borderBottomWidth);
  await expect(all.map((tab) => tab.getBoundingClientRect().bottom)).toEqual(all.map(() => ruleTop));
}

const meta = {
  title: 'Primary/Components/Containers/Tabs/Underline Tabs contract check',
  tags: ['!dev', '!autodocs'],
  render: (_args, { parameters }) => {
    defineAzUnderlineTabs();
    return <div dangerouslySetInnerHTML={{ __html: markup(parameters.size as UnderlineTabsSize | undefined) }} />;
  },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

// Large, 768px and up: the default anatomy, 40px gap.
export const Large: Story = {
  play: ({ canvasElement }) => checkRow(canvasElement, 1024, 'large'),
};

// Large chosen, below 768px: small regardless, 20px gap.
export const LargeBelowMd: Story = {
  play: ({ canvasElement }) => checkRow(canvasElement, 700, 'large'),
};

// Small chosen, 768px and up: stays small, 20px gap.
export const Small: Story = {
  parameters: { size: 'small' },
  play: ({ canvasElement }) => checkRow(canvasElement, 1024, 'small'),
};

// Below 576px: small, with the tight 12px gap.
export const BelowSm: Story = {
  play: ({ canvasElement }) => checkRow(canvasElement, 400, 'large'),
};

// The keyboard: Tab reaches the current tab, the arrow keys move focus without
// choosing (skipping the disabled tab and wrapping), a focused tab keeps the
// look it has without focus, and Enter chooses it.
export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    await page.viewport(1024, 400);
    const root = canvasElement.querySelector<HTMLElement>('az-underline-tabs');
    await expect(root).not.toBeNull();
    if (!root) return;
    const [current, rest, disabled] = [...root.querySelectorAll<AzTab>('az-tab')];
    const look = (tab: AzTab) => {
      const style = getComputedStyle(tab);
      return [style.color, style.fontWeight, style.borderBottomColor, style.borderBottomWidth].join(' ');
    };
    const restLook = look(rest);
    const currentLook = look(current);

    await userEvent.tab();
    await expect(document.activeElement).toBe(current);
    await expect(look(current)).toBe(currentLook);

    await userEvent.keyboard('{ArrowRight}');
    await expect(document.activeElement).toBe(rest);
    await expect(rest.matches(':focus-visible')).toBe(true);
    await expect(look(rest)).toBe(restLook);
    await expect(current.current).toBe(true);
    await expect(rest.getAttribute('aria-selected')).toBe('false');

    await userEvent.keyboard('{ArrowRight}');
    await expect(document.activeElement).toBe(current);
    await expect(disabled.matches(':focus')).toBe(false);

    await userEvent.keyboard('{ArrowLeft}{Enter}');
    await expect(rest.current).toBe(true);
    await expect(rest.getAttribute('aria-selected')).toBe('true');
    await expect(rest.tabIndex).toBe(0);
    await expect(current.current).toBe(false);
    await expect(current.tabIndex).toBe(-1);
    rest.blur();
  },
};
