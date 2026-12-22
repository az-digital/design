import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentStories } from '@az-digital/storybook-addon-libraries';
import type { CardProps } from '@az-digital/components-html';
import { Frame } from './cards';

// The plain card: a title and rich text in its .card-body, which is its slot, and
// an optional header and footer. It isn't a link. The controls are the card's
// props: Body is the slot's HTML after the title, such as paragraphs or a list.
// Leave the header or footer empty for none. Arizona Bootstrap gives a Cloud card
// its title and text colors only with .hover, so .text-azurite and .text-tinta set
// them there; <az-card> draws them from the contract.

type CardArgs = { Title: string; Body: string; Header: string; Footer: string };

const meta = {
  title: 'Primary/Components/Containers/Cards/Card',
  tags: ['lib:html', 'lib:web'],
  ...componentStories('card', {
    props: (args: CardArgs): CardProps => ({
      title: args.Title,
      body: args.Body,
      header: args.Header,
      footer: args.Footer,
    }),
  }),
  decorators: [(Story) => <Frame><Story /></Frame>],
  args: {
    Title: 'Office Hours',
    Body: '<p>Drop in, or book a time with an advisor.</p><ul><li>Monday to Thursday, 8 a.m. to 5 p.m.</li><li>Friday, 8 a.m. to noon</li></ul>',
    Header: '',
    Footer: '',
  },
  argTypes: {
    Title: { control: 'text', description: "The card's heading.", type: { name: 'string', required: true } },
    Body: {
      control: 'text',
      description: "The card's slot: rich text after the title, such as paragraphs, a list or a small table. Written as HTML here.",
      type: { name: 'string', required: true },
    },
    Header: { control: 'text', description: 'A label above the content. Leave it empty for none.', type: { name: 'string', required: false } },
    Footer: { control: 'text', description: 'A note below the content. Leave it empty for none.', type: { name: 'string', required: false } },
  },
} satisfies Meta<CardArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

// Shown on the Card docs page, not as its own page in the sidebar.
export const Default: Story = { tags: ['!dev'] };

// The card's two forms, as its design contract test draws them. Each tests
// only its own form; Default tests both.
export const WithoutHeaderOrFooter: Story = {
  name: 'Without header or footer',
  parameters: { designContracts: { fixture: 'without header or footer' } },
};
export const WithHeaderAndFooter: Story = {
  name: 'With header and footer',
  args: { Header: 'Advising', Footer: 'Closed on university holidays.' },
  parameters: { designContracts: { fixture: 'with header and footer' } },
};
