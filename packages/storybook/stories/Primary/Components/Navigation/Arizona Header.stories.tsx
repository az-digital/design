import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentStories } from '@az-digital/storybook-addon-libraries';
import type { ArizonaHeaderProps } from '@az-digital/components-html';
import { expect, userEvent, waitFor, within } from 'storybook/test';

// The header in whichever library the toolbar selects, drawn with Arizona
// Bootstrap's current release. The controls choose the header's color and
// whether it has header buttons. Focus comes from the keyboard.

// Each displayed color's contract variant. Red is the original header, being retired.
const colors: Record<string, NonNullable<ArizonaHeaderProps['variant']>> = { Blue: 'blue', Red: 'red' };

type ArizonaHeaderArgs = {
  Color: keyof typeof colors;
  'Header buttons': boolean;
};

const meta = {
  title: 'Primary/Components/Navigation/Arizona Header',
  tags: ['!dev', 'lib:html', 'lib:react'],
  ...componentStories('brand-header', {
    props: (args: ArizonaHeaderArgs): ArizonaHeaderProps => ({
      variant: colors[args.Color] ?? colors.Blue,
      headerButtons: args['Header buttons'],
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

async function getOpenPanel(button: HTMLElement) {
  const panelId = button.getAttribute('aria-controls');
  if (!panelId) throw new Error('The Arizona Header button must identify its mobile panel.');
  if (button.hasAttribute('data-bs-toggle')) {
    await import('arizona-bootstrap/dist/js/arizona-bootstrap.bundle.js');
  }
  return () => document.querySelector<HTMLElement>(`#${CSS.escape(panelId)}.show`);
}

// Shown on the Arizona Header docs page, not as its own page in the sidebar.
export const Default: Story = {
  tags: ['!dev'],
  globals: { viewport: { value: 'az-sm', isRotated: false } },
  play: async ({ canvas }) => {
    const searchButton = await canvas.findByRole('button', { name: 'Search' });
    const header = searchButton.closest('.arizona-header');
    if (!header) throw new Error('The Arizona Header search button must be inside the header bar.');
    await expect(searchButton.getBoundingClientRect().bottom).toBeLessThanOrEqual(header.getBoundingClientRect().bottom);
    const openPanel = await getOpenPanel(searchButton);

    await userEvent.click(searchButton);
    await waitFor(() => expect(openPanel()).toBeVisible());
    await waitFor(() => expect(openPanel()).toHaveFocus());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(openPanel()).toBeNull());

    await userEvent.click(canvas.getByRole('button', { name: 'Menu' }));
    await waitFor(() => expect(openPanel()).toBeVisible());
    const panel = openPanel();
    if (!panel) throw new Error('The Arizona Header example did not render its mobile panel.');
    await expect(panel.querySelector('.offcanvas-header')).toHaveStyle({
      backgroundColor: getComputedStyle(header).backgroundColor,
    });
    await userEvent.click(within(panel).getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(openPanel()).toBeNull());
  },
};

export const ReactInteraction: Story = {
  ...Default,
  globals: { ...Default.globals, library: 'react' },
};

export const RedInteraction: Story = {
  ...Default,
  args: { Color: 'Red' },
};

export const ReactRedInteraction: Story = {
  ...ReactInteraction,
  args: { Color: 'Red' },
};

export const MobileDrawer: Story = {
  tags: ['dev'],
  globals: Default.globals,
  parameters: {
    layout: 'fullscreen',
    controls: { exclude: ['Header buttons'] },
  },
  play: async ({ canvas }) => {
    const menuButton = await canvas.findByRole('button', { name: 'Menu' });
    const openPanel = await getOpenPanel(menuButton);
    await userEvent.click(menuButton);
    await waitFor(async () => {
      const panel = openPanel();
      if (!panel) throw new Error('The Arizona Header example did not open its mobile drawer.');
      await expect(within(panel).getByRole('button', { name: 'Close' })).toBeVisible();
      const { top, bottom } = panel.getBoundingClientRect();
      await expect(top).toBeCloseTo(0, 0);
      await expect(bottom).toBeCloseTo(document.documentElement.clientHeight, 0);
    });
  },
};
