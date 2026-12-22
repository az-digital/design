import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentStories } from '@az-digital/storybook-addon-libraries';
import type { UnderlineTab, UnderlineTabsProps } from '@az-digital/components-html';

// The tabs in whichever component library the toolbar selects: the Web
// Components library's <az-underline-tabs>, the contract-matched reference,
// or Arizona Bootstrap's markup, drawn as v5.3.1 releases it. The Tabs
// control is the component's own data shape — a tab per row, each with its
// label and current/disabled state — so it doubles as a model for a caller's
// own data. Hover and keyboard focus come from the pointer and keyboard.
// Size is only a real choice at az.breakpoint.md (768px) and up; resize the
// preview below 768px to see every row render small regardless of this
// control.

type UnderlineTabsArgs = {
  Tabs: UnderlineTab[];
  Size: 'Large' | 'Small';
};

const sizeOf: Record<UnderlineTabsArgs['Size'], UnderlineTabsProps['size']> = {
  Large: 'large',
  Small: 'small',
};

const meta = {
  title: 'Primary/Components/Containers/Tabs/Underline Tabs',
  tags: ['lib:html', 'lib:web'],
  ...componentStories('underline-tabs', {
    props: (args: UnderlineTabsArgs): UnderlineTabsProps => ({
      tabs: args.Tabs,
      size: sizeOf[args.Size] ?? 'large',
    }),
  }),
  decorators: [
    // Tabs sit on White in the Figma design, and the row's labels are dark,
    // so a dark Storybook background hides them without this.
    (Story) => (
      <div style={{ backgroundColor: 'var(--az-color-brand-white)', padding: '2rem' }}>
        <Story />
      </div>
    ),
  ],
  args: {
    Tabs: [
      { label: 'Active', current: true },
      { label: 'Link' },
      { label: 'Link' },
      { label: 'Link' },
      { label: 'Disabled Link', disabled: true },
    ],
    Size: 'Large',
  },
  argTypes: {
    Tabs: {
      control: 'object',
      description: 'The row, in order. One tab is current; a disabled tab stays in the row but can\'t be chosen.',
      type: {
        name: 'array',
        value: { name: 'object', value: { label: { name: 'string' }, current: { name: 'boolean' }, disabled: { name: 'boolean' } } },
        required: true,
      },
    },
    Size: { control: 'select', options: ['Large', 'Small'], description: "The row's size at 768px and up. Below 768px every row is small regardless." },
  },
} satisfies Meta<UnderlineTabsArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

// Shown on the Underline Tabs docs page, not as its own page in the sidebar.
export const Default: Story = { tags: ['!dev'] };

/**
 * Use this story for a tab row that should stay compact at desktop widths too,
 * such as inside a narrower column. Below 768px this looks the same as Default.
 */
export const Small: Story = {
  tags: ['!dev'],
  args: { Size: 'Small' },
};
