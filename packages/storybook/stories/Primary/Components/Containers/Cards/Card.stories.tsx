import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentStories } from '@az-digital/storybook-addon-libraries';
import type { CardProps } from '@az-digital/components-html';
import { Frame, cardLineHeights, checkCard } from './cards';

// The plain card: a title and rich text in its .card-body, which is its slot, and
// an optional header and footer. It isn't a link. The controls are the card's
// props: Body is the slot's HTML after the title, such as paragraphs or a list.
// Leave the header or footer empty for none. Arizona Bootstrap gives a Cloud card
// its title and text colors only with .hover, so .text-azurite and .text-tinta set
// them there; <az-card> draws them from the contract.

type CardArgs = { Title: string; Body: string; Header: string; Footer: string };

const meta = {
  title: 'Primary/Components/Containers/Cards/Card',
  tags: ['!dev', 'lib:html', 'lib:web'],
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

// Shown on the Card docs page. Its play function is the card's contract check
// for Arizona Bootstrap, with the differences its release is known to have.
export const Default: Story = {
  play: checkCard('card', cardLineHeights),
};

// The Web Components card, for the accessibility checks (see Primary/Components/
// Accessibility testing): `globals.library` pins the library, so the toolbar's
// choice doesn't apply. It's a test, so it stays out of the sidebar and the docs.
export const WebComponents: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { library: 'web' },
  args: { Header: 'Advising', Footer: 'Closed on university holidays.' },
};
