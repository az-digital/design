import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { defineAll, renderAzCallToActionCard, renderAzCard } from '@az-digital/components-web';

// Layout the cards' design contracts don't cover: the space under a card's last
// block, and the Call to Action Card's button covering the card. Each card's
// contract results are in the Design contracts panel. It's a test, so it stays
// out of the sidebar and the docs.

const meta = {
  title: 'Primary/Components/Containers/Cards/Web Components card layout check',
  tags: ['!dev', '!autodocs'],
  render: (_args, { parameters }) => {
    defineAll();
    return <div style={{ width: 416 }} dangerouslySetInnerHTML={{ __html: parameters.markup as string }} />;
  },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/** The card element in the story, once it and any element inside it have drawn. */
async function card(canvasElement: HTMLElement) {
  const element = canvasElement.firstElementChild?.firstElementChild as HTMLElement & { updateComplete: Promise<unknown> };
  await element.updateComplete;
  const button = element.shadowRoot?.querySelector<HTMLElement & { updateComplete: Promise<unknown> }>('az-button');
  await button?.updateComplete;
  const shadow = element.shadowRoot as ShadowRoot;
  const part = (selector: string) => {
    const found = shadow.querySelector<HTMLElement>(selector);
    if (!found) throw new Error(`${element.localName} has no ${selector}`);
    return found;
  };
  return { element, part };
}

// No space after the last block but the body's own padding.
export const AzCard: Story = {
  parameters: {
    markup: renderAzCard({
      title: 'Office Hours',
      body: '<p>Drop in, or book a time with an advisor.</p><ul><li>Monday to Thursday</li></ul>',
      header: 'Advising',
      footer: 'Closed on university holidays.',
    }),
  },
  play: async ({ canvasElement }) => {
    const { element, part } = await card(canvasElement);
    const list = element.querySelector('ul');
    await expect(part('.body').getBoundingClientRect().bottom - (list?.getBoundingClientRect().bottom ?? 0)).toBeCloseTo(24, 1);
  },
};

// The button's link covers the card, so a press anywhere on it lands on the button.
export const AzCallToActionCard: Story = {
  parameters: {
    markup: renderAzCallToActionCard({
      title: 'Bear Down Rundown',
      text: 'Close-to-home flexibility with locations across the state of Arizona.',
      button: 'Subscribe',
      buttonLink: '#subscribe',
    }),
  },
  play: async ({ canvasElement }) => {
    const { part } = await card(canvasElement);
    const { left, top } = part('.card').getBoundingClientRect();
    await expect((part('.card').getRootNode() as ShadowRoot).elementFromPoint(left + 4, top + 4)).toBe(part('.action'));
  },
};
