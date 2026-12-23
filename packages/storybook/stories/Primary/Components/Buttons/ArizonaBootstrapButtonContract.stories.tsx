import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { renderButton, type ButtonColor, type ButtonSize } from '@az-digital/components-html';
import { checkContract, unexplained, type KnownDifference } from '../contractCheck';

// Checks Arizona Bootstrap's released button against the button contract, in
// every color at every size. Arizona Bootstrap is shown unpatched, so the check
// expects the differences its release is known to have, as the Button page
// documents them: it fails when a new one appears or a known one goes away
// (update the page and this list together). It's a test, so it stays out of the
// sidebar and the docs.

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
  .flatMap((color) =>
    sizes.map(
      (size) => `<span data-color="${color}"${size ? ` data-size="${size}"` : ''}>${renderButton({ label: 'Label', color, size })}</span>`,
    ),
  )
  .join(' ');

// Where Arizona Bootstrap keeps its hover colors. The label is the button itself,
// so its hover color is the button's.
const hover = {
  'root fill': 'var(--bs-btn-hover-bg)',
  'root border.color': 'var(--bs-btn-hover-border-color)',
  'root color': 'var(--bs-btn-hover-color)',
  'label color': 'var(--bs-btn-hover-color)',
};

/** Where the released Arizona Bootstrap differs from the button contract, as the Button page says. */
const released: KnownDifference[] = [
  { difference: "small buttons' padding is 4px by 14px, not 3px by 11px", matches: /size\.small › root › padding\.(y .* expected 3px .* got 4px|x .* expected 11px .* got 14px)$/ },
  { difference: "small buttons' corner radius is 48px, not 256px (both draw a pill)", matches: /size\.small › root › border\.radius .* expected 256px .* got 48px$/ },
  { difference: 'small and large labels have 23px and 27px line heights, not 19.2px and 26.4px', matches: /size\.(small › label › line-height: expected 19\.2px .* got 23px|large › label › line-height: expected 26\.4px .* got 27px)$/ },
  { difference: "there's no 4px gap for an icon beside the label", matches: /› root › gap: expected 4px .* got normal$/ },
  { difference: 'outline Red, Blue and Rain fill with their own color on hover and focus, not the darker hover color', matches: /color\.outline-(red|blue|rain) › .*root › (hover|focus-visible) › (fill|border\.color)/ },
  { difference: 'outline White fills with White on hover and focus, not Gray 200', matches: /color\.outline-white › .*root › (hover|focus-visible) › (fill|border\.color).* got rgb\(255, 255, 255\)$/ },
  { difference: 'white buttons fill with Cloud on hover and focus, not Gray 200', matches: /color\.white-text-(red|blue) › .*root › (hover|focus-visible) › (fill|border\.color).* got rgb\(229, 239, 247\)$/ },
];

const meta = {
  title: 'Primary/Components/Buttons/Arizona Bootstrap contract check',
  tags: ['!dev', '!autodocs'],
  globals: { library: 'html' },
  parameters: {
    // Accessibility checks are off for this story only, because it isn't an
    // audit of the component: it draws every color on one white page to compare
    // each with the contract, so the Rain and white buttons, which are for blue
    // and red surfaces, have no contrast to measure. Button's "All colors and
    // sizes" story draws the same markup on each color's own surface and runs
    // the accessibility checks. Remove this exception if this story ever draws
    // each color on its surface.
    a11y: { test: 'off' },
  },
  render: () => <div dangerouslySetInnerHTML={{ __html: markup }} />,
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const ArizonaBootstrapButton: Story = {
  play: async ({ canvasElement }) => {
    await document.fonts.ready;
    const mismatches = [...canvasElement.querySelectorAll<HTMLElement>('span[data-color]')].flatMap((wrapper) => {
      const button = wrapper.querySelector<HTMLElement>('.btn')!;
      const options = ['color', 'size'].flatMap((axis) => (wrapper.dataset[axis] ? [`${axis}.${wrapper.dataset[axis]}`] : []));
      return checkContract({ parts: { root: button, label: button }, hover }, 'button', options);
    });
    await expect(unexplained(mismatches, released)).toEqual([]);
  },
};
