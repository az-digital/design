import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { testDesignContract as compare, type ContractRow } from '@az-digital/design-contract-testing';
import { storyReporting } from '@az-digital/storybook-addon-libraries/design-contracts';
import { createDriver } from './designContractTest';

const meta = {
  title: 'Primary/Components/Design contract driver',
  tags: ['!dev', '!autodocs'],
  parameters: { interactions: { disable: false } },
  render: () => <button type="button">Driver test</button>,
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const PressedState: Story = {
  play: async ({ canvasElement }) => {
    if (import.meta.env.MODE !== 'test') return;
    const button = canvasElement.querySelector('button');
    const driver = await createDriver(button ?? undefined);
    if (!button || !driver?.press || !driver.release || !driver.unhover) throw new Error('The contract driver is unavailable.');
    await driver.unhover();
    await driver.press(button);
    try {
      await expect(button.matches(':active')).toBe(true);
    } finally {
      await driver.release();
    }
  },
};

export const KeyboardFocus: Story = {
  play: async ({ canvasElement }) => {
    if (import.meta.env.MODE !== 'test') return;
    const button = canvasElement.querySelector('button');
    const driver = await createDriver(button ?? undefined);
    if (!button || !driver?.press || !driver.release || !driver.keyboardFocus) throw new Error('The contract driver is unavailable.');
    await driver.press(button);
    await driver.release();
    await driver.keyboardFocus(button);
    await expect(button.matches(':focus-visible')).toBe(true);
  },
};

// A small contract with resting, hover, pressed and focus rows, and a link drawn to it.
const row = (condition: string | null, property: string, token: string, variant: string | null = null): ContractRow =>
  ({ contract: 'demo', variant, part: 'root', kind: condition ? 'state' : 'default', condition, property, token });
const demo = {
  rows: [
    row(null, 'fill', 'az.demo.fill'),
    row('hover', 'fill', 'az.demo.fill-hover'),
    row('active', 'fill', 'az.demo.fill-active'),
    row('focus-visible', 'ring.color', 'az.demo.ring'),
    row(null, 'padding.x', 'az.demo.pad-wide', 'size.large'),
  ],
  variants: { demo: { size: ['large'] } },
};
const demoTokens = {
  '--az-demo-fill': '#ab0520',
  '--az-demo-fill-hover': '#8b0015',
  '--az-demo-fill-active': '#001c48',
  '--az-demo-ring': '#378dbd',
  '--az-demo-pad-wide': '24px',
};
const demoStyles = `
  a.demo { display: inline-block; padding: 4px 8px; background: #ab0520; color: #fff; outline: none; }
  a.demo.large { padding-left: 24px; padding-right: 24px; }
  a.demo:hover { background: #8b0015; }
  a.demo:active { background: #001c48; }
  a.demo:focus-visible { outline: 3px solid #378dbd; }`;

async function checkDemo(canvasElement: HTMLElement, options: string[], extra: { statesCheckedOn?: Map<string, string>; skip?: { condition: string; reason: string }[] } = {}) {
  const link = canvasElement.querySelector<HTMLAnchorElement>('a.demo');
  if (!link) throw new Error('The demo link did not render.');
  link.classList.toggle('large', options.includes('size.large'));
  return compare({
    data: demo,
    contract: 'demo',
    options,
    target: { parts: { root: link } },
    driver: await createDriver(link),
    tokens: demoTokens,
    ...extra,
  });
}

const demoRender = () => (
  <>
    <style>{demoStyles}</style>
    <a className="demo" href="#demo">Demo</a>
  </>
);

// Cases with the same hover, press and focus rows drive that input once; the
// others skip those rows and say where they were checked.
export const StatesCheckedOnce: Story = {
  render: demoRender,
  play: async ({ canvasElement }) => {
    if (import.meta.env.MODE !== 'test') return;
    const statesCheckedOn = new Map<string, string>();
    const first = await checkDemo(canvasElement, [], { statesCheckedOn });
    await expect(first.ok).toBe(true);
    await expect(first.entries.filter((entry) => entry.condition && entry.status === 'passed').map((entry) => entry.condition).sort())
      .toEqual(['active', 'focus-visible', 'hover']);
    const second = await checkDemo(canvasElement, ['size.large'], { statesCheckedOn });
    await expect(second.ok).toBe(true);
    const skipped = second.entries.filter((entry) => entry.status === 'skipped');
    await expect(skipped.map((entry) => entry.condition).sort()).toEqual(['active', 'focus-visible', 'hover']);
    await expect(skipped.every((entry) => entry.message.includes('checked on defaults'))).toBe(true);
    await expect(second.entries.some((entry) => entry.property === 'padding.x' && entry.status === 'passed')).toBe(true);
  },
};

// A case with the same state rows but a different resting value for a property
// they change is driven again: its states start somewhere else.
export const StatesCheckedFromEachRest: Story = {
  render: demoRender,
  play: async ({ canvasElement }) => {
    if (import.meta.env.MODE !== 'test') return;
    const statesCheckedOn = new Map<string, string>();
    await checkDemo(canvasElement, [], { statesCheckedOn });
    const outline = { ...demo, rows: [...demo.rows, row(null, 'fill', 'az.demo.fill-outline', 'style.outline')], variants: { demo: { size: ['large'], style: ['outline'] } } };
    const link = canvasElement.querySelector<HTMLAnchorElement>('a.demo');
    if (!link) throw new Error('The demo link did not render.');
    link.style.background = 'transparent';
    try {
      const result = await compare({
        data: outline, contract: 'demo', options: ['style.outline'], target: { parts: { root: link } },
        driver: await createDriver(link), tokens: { ...demoTokens, '--az-demo-fill-outline': 'transparent' }, statesCheckedOn,
      });
      await expect(result.entries.filter((entry) => entry.condition === 'hover').map((entry) => entry.status)).not.toContain('skipped');
    } finally {
      link.style.background = '';
    }
  },
};

// Hover leads straight into press, and the pointer still ends off the component,
// including when the pressed rows are skipped and press never happens.
export const PointerLeftAfterStates: Story = {
  render: demoRender,
  play: async ({ canvasElement }) => {
    if (import.meta.env.MODE !== 'test') return;
    const link = canvasElement.querySelector('a.demo');
    const both = await checkDemo(canvasElement, []);
    await expect(both.ok).toBe(true);
    await expect(link?.matches(':hover'), 'hovered after hover and press').toBe(false);
    await expect(link?.matches(':active'), 'pressed after hover and press').toBe(false);
    const hoverOnly = await checkDemo(canvasElement, [], { skip: [{ condition: 'active', reason: 'not checked in this test' }] });
    await expect(hoverOnly.entries.some((entry) => entry.condition === 'hover' && entry.status === 'passed')).toBe(true);
    await expect(link?.matches(':hover'), 'hovered after hover alone').toBe(false);
  },
};

// The case accessibility results reach the Accessibility panel through Storybook's
// story reporting, which isn't a public API; this fails if a release changes it.
export const StoryReportingShape: Story = {
  play: async (context) => {
    if (import.meta.env.MODE !== 'test') return;
    const reporting = storyReporting(context);
    await expect(Array.isArray(reporting.reports)).toBe(true);
    await expect(typeof reporting.addReport).toBe('function');
  },
};
