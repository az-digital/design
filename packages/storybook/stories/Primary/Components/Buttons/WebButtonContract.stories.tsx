import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { defineAzButton, renderAzButton, type ButtonColor, type ButtonSize } from '@az-digital/components-web';
import { checkContract } from '../contractCheck';

// Checks the Web Components library's <az-button> against the button contract,
// in every color at every size. It's a test, so it stays out of the sidebar
// and the docs.

const colors: ButtonColor[] = [
  'red',
  'outline-red',
  'blue',
  'outline-blue',
  'rain',
  'outline-rain',
  'white-text-red',
  'white-text-blue',
  'outline-white',
];
const sizes: (ButtonSize | undefined)[] = [undefined, 'small', 'large'];

const markup = colors
  .flatMap((color) => sizes.map((size) => renderAzButton({ label: 'Label', color, size })))
  .join(' ');

// Where <az-button> keeps its hover colors (src/az-button.styles.ts).
const hover = {
  'root fill': 'var(--hover-fill)',
  'root border.color': 'var(--hover-fill)',
  'root color': 'var(--hover-label)',
};

const meta = {
  title: 'Primary/Components/Buttons/Web Components contract check',
  tags: ['!dev', '!autodocs'],
  parameters: {
    // Accessibility checks are off for this story only, because it isn't an
    // audit of the component: it draws every color on one white page to compare
    // each with the contract, so the Rain and white buttons, which are for blue
    // and red surfaces, have no contrast to measure. Button's "Web Components
    // all colors and sizes" story draws the same <az-button> markup on each
    // color's own surface and runs the accessibility checks. Remove this
    // exception if this story ever draws each color on its surface.
    a11y: { test: 'off' },
  },
  render: () => {
    defineAzButton();
    return <div dangerouslySetInnerHTML={{ __html: markup }} />;
  },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const AzButton: Story = {
  play: async ({ canvasElement }) => {
    const mismatches = (
      await Promise.all(
        [...canvasElement.querySelectorAll('az-button')].map((element) => {
          const button = element.shadowRoot?.querySelector('button');
          if (!button) return [`${element.outerHTML}: no button in its shadow root`];
          const options = ['color', 'size'].flatMap((axis) =>
            element.hasAttribute(axis) ? [`${axis}.${element.getAttribute(axis)}`] : [],
          );
          return checkContract(
            { parts: { root: button, label: button }, hover: { ...hover, 'label color': 'var(--hover-label)' } },
            'button',
            options,
          );
        }),
      )
    ).flat();
    await expect(mismatches).toEqual([]);
  },
};
