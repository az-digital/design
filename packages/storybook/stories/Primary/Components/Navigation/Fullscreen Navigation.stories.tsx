import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentStories } from '@az-digital/storybook-addon-libraries';
import type { FullscreenNavigationStoryProps } from '@az-digital/components-react-bootstrap/storybook';

// Fullscreen navigation in whichever library the toolbar selects. It's fixed to
// the top of the page. The menu content is an example site's.

const links: FullscreenNavigationStoryProps['links'] = [
  {
    label: 'Admissions',
    href: '#admissions',
    children: [
      { label: 'Undergraduate Students', href: '#undergraduate', children: [
        { label: 'Apply', href: '#apply' },
        { label: 'Tuition and Aid', href: '#tuition' },
        { label: 'Visit Campus', href: '#visit' },
      ] },
      { label: 'Graduate Students', href: '#graduate' },
      { label: 'Online Students', href: '#online' },
    ],
  },
  {
    label: 'Academics',
    href: '#academics',
    children: [
      { label: 'Majors & Degrees', href: '#majors' },
      { label: 'Colleges & Schools', href: '#colleges' },
      { label: 'Libraries', href: '#libraries' },
    ],
  },
  {
    label: 'Research',
    href: '#research',
    children: [
      { label: 'Research & Partnerships', href: '#partnerships' },
      { label: 'Centers & Institutes', href: '#centers' },
    ],
  },
  { label: 'Campus Life', href: '#campus-life' },
  { label: 'About', href: '#about' },
];

const actions = [
  { label: 'Apply', href: '#apply' },
  { label: 'Visit', href: '#visit' },
  { label: 'Give', href: '#give' },
];

const utilityGroups: FullscreenNavigationStoryProps['utilityGroups'] = [
  {
    heading: 'Resources For',
    mobileHeading: 'Resources by Audience',
    links: [
      { label: 'Future Students', href: '#future-students' },
      { label: 'Current Students', href: '#current-students' },
      { label: 'Faculty & Staff', href: '#faculty-staff' },
      { label: 'Alumni & Donors', href: '#alumni' },
    ],
  },
  {
    heading: 'Helpful Links',
    links: [
      { label: 'Calendar', href: '#calendar' },
      { label: 'Phonebook', href: '#phonebook' },
      { label: 'Campus Map', href: '#map' },
    ],
  },
];

const meta = {
  title: 'Primary/Components/Navigation/Fullscreen Navigation',
  tags: ['!dev', 'lib:html', 'lib:react'],
  ...componentStories('fullscreen-navigation', {
    props: (args: FullscreenNavigationStoryProps) => args,
    parameters: { layout: 'fullscreen' },
  }),
  args: {
    wordmarkSrc: 'https://cdn.digital.arizona.edu/lib/arizona-bootstrap/5.3.0/css/img/arizona-bootstrap-logo-webheader-white.svg',
    links,
    actions,
    utilityGroups,
    search: true,
  },
  argTypes: {
    wordmarkSrc: {
      control: 'text',
      description: 'URL of the official white University wordmark, used unaltered. Clear it to hide the wordmark.',
    },
    links: {
      control: 'object',
      description: 'Main menu links with a label and href. Use children to nest links up to three levels deep and current: true to mark the current page.',
    },
    actions: {
      control: 'object',
      description: 'Call-to-action links, each with a label and href.',
    },
    utilityGroups: {
      control: 'object',
      description: 'Up to two groups of utility links, each with a heading, optional mobileHeading, and links.',
    },
    search: {
      control: 'boolean',
      description: 'Show the demo search form. In an implementation, supply your site’s search form.',
    },
  },
} satisfies Meta<FullscreenNavigationStoryProps>;

export default meta;

type Story = StoryObj<typeof meta>;

// Shown on the Fullscreen Navigation docs page, not as its own page in the sidebar.
export const Default: Story = { tags: ['!dev'] };
