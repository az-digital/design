import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import {
  defineAll,
  renderAzCallToActionCard,
  renderAzCard,
  renderAzIconCard,
  renderAzImageCard,
  renderAzLinkCard,
  renderAzQuickLinksCard,
  renderAzTitleOnImageCard,
} from '@az-digital/components-web';
import { checkContract, type ContractTarget } from '../../contractCheck';
import { squarePhoto, widePhoto } from './cards';

// Checks each Web Components card against its contract: the card, its parts, and
// for the cards that are links, their hover and keyboard focus colors. It's a
// test, so it stays out of the sidebar and the docs.

const meta = {
  title: 'Primary/Components/Containers/Cards/Web Components card contract check',
  tags: ['!dev', '!autodocs'],
  render: (_args, { parameters }) => {
    defineAll();
    return <div style={{ width: 416 }} dangerouslySetInnerHTML={{ __html: parameters.markup as string }} />;
  },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const title = 'Distance Locations';
const text = 'Close-to-home flexibility with locations across the state of Arizona.';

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

/** Checks the card against its contract, and fails with each mismatch. */
async function check(target: ContractTarget, contract: string) {
  await expect(checkContract(target, contract)).toEqual([]);
}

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
    const text = element.querySelector<HTMLElement>('p');
    if (!text) throw new Error('<az-card> has no paragraph');
    await check({ parts: { root: part('.card'), body: part('.body'), title: part('.title'), text, 'header-footer': part('.header') } }, 'card');

    // No space after the last block but the body's own padding.
    const list = element.querySelector('ul');
    await expect(part('.body').getBoundingClientRect().bottom - (list?.getBoundingClientRect().bottom ?? 0)).toBeCloseTo(24, 1);
  },
};

export const AzLinkCard: Story = {
  parameters: { markup: renderAzLinkCard({ title, text, link: '#link' }) },
  play: async ({ canvasElement }) => {
    const { part } = await card(canvasElement);
    await check(
      { parts: { root: part('.card'), body: part('.body'), title: part('.title'), text: part('.text') }, focus: part('.title a'), hover: 'focus-visible' },
      'link-card',
    );
  },
};

export const AzIconCard: Story = {
  parameters: { markup: renderAzIconCard({ icon: 'map', title, text, link: '#icon' }) },
  play: async ({ canvasElement }) => {
    const { part } = await card(canvasElement);
    await check(
      {
        parts: { root: part('.card'), icon: part('.icon'), body: part('.body'), title: part('.title'), text: part('.text') },
        focus: part('.title a'),
        hover: 'focus-visible',
      },
      'icon-card',
    );
  },
};

export const AzImageCard: Story = {
  parameters: { markup: renderAzImageCard({ image: widePhoto, title, text, link: '#image' }) },
  play: async ({ canvasElement }) => {
    const { part } = await card(canvasElement);
    await check(
      {
        parts: { root: part('.card'), image: part('.image'), body: part('.body'), title: part('.title'), text: part('.text') },
        focus: part('.title a'),
        hover: 'focus-visible',
      },
      'image-card',
    );
  },
};

export const AzTitleOnImageCard: Story = {
  parameters: { markup: renderAzTitleOnImageCard({ image: squarePhoto, title: 'Tucson', link: '#title-on-image' }) },
  play: async ({ canvasElement }) => {
    const { part } = await card(canvasElement);
    await check(
      { parts: { root: part('.card'), image: part('.image'), title: part('.title') }, focus: part('.title a'), hover: 'focus-visible' },
      'title-on-image-card',
    );
  },
};

export const AzQuickLinksCard: Story = {
  parameters: {
    markup: renderAzQuickLinksCard({
      title: 'Resources',
      text: 'Help with classes, money and more.',
      links: [
        { label: 'Advising', link: '#advising' },
        { label: 'Financial aid', link: '#aid' },
      ],
    }),
  },
  play: async ({ canvasElement }) => {
    const { part } = await card(canvasElement);
    await check(
      { parts: { root: part('.card'), body: part('.body'), title: part('.title'), text: part('.text'), link: part('.link') } },
      'quick-links-card',
    );
  },
};

export const AzCallToActionCard: Story = {
  parameters: {
    markup: renderAzCallToActionCard({ title: 'Bear Down Rundown', text, button: 'Subscribe', buttonLink: '#subscribe' }),
  },
  play: async ({ canvasElement }) => {
    const { part } = await card(canvasElement);
    await check(
      { parts: { root: part('.card'), body: part('.body'), title: part('.title'), text: part('.text'), action: part('.action') } },
      'call-to-action-card',
    );

    // The button's link covers the card, so a press anywhere on it lands on the button.
    const { left, top } = part('.card').getBoundingClientRect();
    await expect(part('.card').getRootNode() instanceof ShadowRoot && (part('.card').getRootNode() as ShadowRoot).elementFromPoint(left + 4, top + 4)).toBe(part('.action'));
  },
};
