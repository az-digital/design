import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentStories } from '@az-digital/storybook-addon-libraries';
import type { ArizonaHeaderProps } from '@az-digital/components-html';

// The header in whichever library the toolbar selects: Arizona Bootstrap's
// current release, or the Web Components library's <az-brand-header>. The controls choose the header's color and
// whether it has header buttons. Focus comes from the keyboard.

// Each displayed color's contract variant. Red is the original header, being retired.
const colors: Record<string, NonNullable<ArizonaHeaderProps['variant']>> = { Blue: 'blue', Red: 'red' };

type ArizonaHeaderArgs = {
  Color: keyof typeof colors;
  'Header buttons': boolean;
};

const meta = {
  title: 'Primary/Components/Navigation/Arizona Header',
  tags: ['!dev', 'lib:html', 'lib:web'],
  ...componentStories('brand-header', {
    props: (args: ArizonaHeaderArgs): ArizonaHeaderProps => ({
      variant: colors[args.Color] ?? colors.Blue,
      headerButtons: args['Header buttons'],
      // On a site the header is fixed to the top of the screen below 992px. Here it
      // would cover the docs page, as Arizona Bootstrap's own docs point out, so
      // it's drawn in place.
      fixedOnMobile: false,
    }),
  }),
  args: {
    Color: 'Blue',
    'Header buttons': true,
  },
  argTypes: {
    Color: { control: 'inline-radio', options: Object.keys(colors) },
    'Header buttons': { control: 'boolean' },
  },
} satisfies Meta<ArizonaHeaderArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

// Shown on the Arizona Header docs page, not as its own page in the sidebar.
export const Default: Story = { tags: ['!dev'] };

// The Web Components library's header, so a test run checks its accessibility.
// Write the tags and globals out in full: Storybook's indexer reads them statically.
export const WebComponents: Story = { tags: ['!dev', '!autodocs'], globals: { library: 'web' } };
