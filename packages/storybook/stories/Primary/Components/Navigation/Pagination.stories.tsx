import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentStories } from '@az-digital/storybook-addon-libraries';
import type { PaginationProps } from '@az-digital/components-html';

// The shared props are the HTML implementation's: React's only extra prop,
// `onPageChange`, is a function with no HTML equivalent, so it isn't a story arg.
const meta = {
  title: 'Primary/Components/Navigation/Pagination',
  tags: ['lib:html', 'lib:react'],
  ...componentStories('pagination', { props: (args: PaginationProps): PaginationProps => args }),
  argTypes: {
    currentPage: { control: { type: 'number', min: 1 } },
    totalPages: { control: { type: 'number', min: 0 } },
    label: { control: 'text' },
    showCaption: { control: 'boolean' },
    hrefTemplate: { control: 'text' },
  },
  args: {
    currentPage: 1,
    totalPages: 2,
    // A fragment link, so clicking an item in the canvas doesn't navigate the
    // Storybook iframe away from the story.
    hrefTemplate: '#page-{page}',
  },
} satisfies Meta<PaginationProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Page 1 of 2, as in the Figma "Pager (Bootstrap)" component. Shown on the docs page, not as its own page in the sidebar. */
export const Default: Story = { tags: ['!dev'] };
