import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { defineAzCard, renderAzCard } from '@az-digital/components-web';
import { checkContract } from '../../contractCheck';

// Checks the Web Components library's <az-card> against the card contract: the
// card, its body, title, text, and header and footer. It's a test, so it stays out
// of the sidebar and the docs.

const meta = {
  title: 'Primary/Components/Containers/Cards/Web Components card contract check',
  tags: ['!dev', '!autodocs'],
  render: () => {
    defineAzCard();
    const markup = renderAzCard({
      title: 'Office Hours',
      body: '<p>Drop in, or book a time with an advisor.</p><ul><li>Monday to Thursday</li></ul>',
      header: 'Advising',
      footer: 'Closed on university holidays.',
    });
    return <div style={{ width: 416 }} dangerouslySetInnerHTML={{ __html: markup }} />;
  },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const AzCard: Story = {
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector('az-card');
    await card?.updateComplete;
    const shadow = card?.shadowRoot;
    const part = (selector: string) => shadow?.querySelector<HTMLElement>(selector);
    const root = part('.card');
    const body = part('.body');
    const title = part('.title');
    const text = card?.querySelector<HTMLElement>('p');
    const header = part('.header');
    if (!root || !body || !title || !text || !header) throw new Error('<az-card> is missing a part');
    await expect(checkContract({ parts: { root, body, title, text, 'header-footer': header } }, 'card')).toEqual([]);

    // No space after the last block but the body's own padding.
    const list = card?.querySelector('ul');
    await expect(body.getBoundingClientRect().bottom - (list?.getBoundingClientRect().bottom ?? 0)).toBeCloseTo(24, 1);
  },
};
