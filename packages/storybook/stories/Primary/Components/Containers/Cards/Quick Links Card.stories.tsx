import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentStories } from '@az-digital/storybook-addon-libraries';
import type { QuickLinksCardProps } from '@az-digital/components-html';
import { Frame, cardLineHeights, checkCard } from './cards';

// A title, text and a list of links. The card isn't a link itself. The controls
// are the card's props: Links is a list of links, each a label and the page it
// goes to. Arizona Bootstrap gives a Cloud card its title and text colors only
// with .hover, so utility classes set them here, and the links' color, weight and
// font. The released stylesheet has no utility for the 12px gap between links.

type QuickLink = { label: string; link: string };

type QuickLinksCardArgs = { Title: string; Text: string; Links: QuickLink[] };

const meta = {
  title: 'Primary/Components/Containers/Cards/Quick Links Card',
  tags: ['!dev', 'lib:html', 'lib:web'],
  ...componentStories('quick-links-card', {
    props: (args: QuickLinksCardArgs): QuickLinksCardProps => ({
      title: args.Title,
      text: args.Text,
      links: args.Links,
    }),
  }),
  decorators: [(Story) => <Frame><Story /></Frame>],
  args: {
    Title: 'Academic Resources',
    Text: 'Find the support and guidance you need to succeed in the classroom.',
    Links: [
      { label: 'Contact Your Advisor', link: '#advising' },
      { label: 'Course Catalog & Degree Programs', link: '#catalog' },
      { label: 'Registrar & Transcripts', link: '#registrar' },
    ],
  },
  argTypes: {
    Title: { control: 'text', description: 'What the links have in common.', type: { name: 'string', required: true } },
    Text: { control: 'text', description: 'A sentence on what the links are for.', type: { name: 'string', required: true } },
    Links: {
      control: 'object',
      description: 'Three to five links, each a label (where it goes, not "Click here") and the page it goes to.',
      type: { name: 'array', value: { name: 'object', value: { label: { name: 'string' }, link: { name: 'string' } } }, required: true },
    },
  },
} satisfies Meta<QuickLinksCardArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

// Shown on the Quick Links Card docs page, not as its own page in the sidebar.
// Shown on the Quick Links Card docs page. Its play function is the card's contract
// check for Arizona Bootstrap, with the differences its release is known to have.
export const Default: Story = {
  play: checkCard('quick-links-card', [
    ...cardLineHeights,
    { difference: 'the links have no 12px gap between them', matches: /› link › gap: expected 12px .* got 0px$/ },
  ]),
};

// The Web Components card, for the accessibility checks (see Primary/Components/
// Accessibility testing): `globals.library` pins the library, so the toolbar's
// choice doesn't apply. It's a test, so it stays out of the sidebar and the docs.
export const WebComponents: Story = { tags: ['!dev', '!autodocs'], globals: { library: 'web' } };
