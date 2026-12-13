import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentStories } from '@az-digital/storybook-addon-libraries';
import type { FullscreenNavigationLink, FullscreenNavigationUtilityGroup } from '@az-digital/components-react-bootstrap';
import type { FullscreenNavigationStoryProps } from '@az-digital/components-react-bootstrap/storybook';

// Fullscreen navigation in whichever library the toolbar selects. It's fixed to
// the top of the page. The menu content is an example site's.

const links: FullscreenNavigationLink[] = [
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

const utilityGroups: FullscreenNavigationUtilityGroup[] = [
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

// The page each option marks as current: a top-level section, a child, a grandchild or a utility link.
const currentPages = {
  None: undefined,
  'Campus Life': '#campus-life',
  'Graduate Students': '#graduate',
  'Tuition and Aid': '#tuition',
  Calendar: '#calendar',
} as const;

const markCurrent = <Link extends { href: string; children?: FullscreenNavigationLink[] }>(link: Link, href?: string): Link => ({
  ...link,
  current: link.href === href || undefined,
  ...(link.children && { children: link.children.map((child) => markCurrent(child, href)) }),
});

const groupCounts = { None: 0, One: 1, Two: 2 } as const;

type FullscreenNavigationArgs = {
  Wordmark: boolean;
  Search: boolean;
  'Calls to action': boolean;
  'Utility groups': keyof typeof groupCounts;
  'Current page': keyof typeof currentPages;
};

const meta = {
  title: 'Primary/Components/Navigation/Fullscreen Navigation',
  tags: ['!dev', 'lib:html', 'lib:react'],
  ...componentStories('fullscreen-navigation', {
    props: (args: FullscreenNavigationArgs): FullscreenNavigationStoryProps => {
      const href = currentPages[args['Current page']];
      const groups = utilityGroups
        .slice(0, groupCounts[args['Utility groups']])
        .map((group) => ({ ...group, links: group.links.map((link) => markCurrent(link, href)) }));
      return {
        wordmark: args.Wordmark,
        search: args.Search,
        links: links.map((link) => markCurrent(link, href)),
        actions: args['Calls to action'] ? actions : [],
        utilityGroups: groups.length ? (groups as FullscreenNavigationStoryProps['utilityGroups']) : undefined,
      };
    },
    parameters: { layout: 'fullscreen' },
  }),
  args: {
    Wordmark: true,
    Search: true,
    'Calls to action': true,
    'Utility groups': 'Two',
    'Current page': 'None',
  },
  argTypes: {
    Wordmark: { control: 'boolean' },
    Search: { control: 'boolean' },
    'Calls to action': { control: 'boolean' },
    'Utility groups': { control: 'inline-radio', options: Object.keys(groupCounts) },
    'Current page': {
      control: 'select',
      options: Object.keys(currentPages),
      description: 'The link marked as the current page: a top-level section, a second- or third-level link, or a utility link.',
    },
  },
} satisfies Meta<FullscreenNavigationArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

// Shown on the Fullscreen Navigation docs page, not as its own page in the sidebar.
export const Default: Story = { tags: ['!dev'] };
