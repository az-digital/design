import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentStories, LibraryCanvas } from '@az-digital/storybook-addon-libraries';
import type { ButtonColor, ButtonProps, ButtonSize } from '@az-digital/components-html';

// The button in whichever component library the toolbar selects. The controls
// copy the Figma Buttons component's properties: Color, Size, Style and Label.
// Hover and focus come from the pointer and keyboard.
// Each Figma color, the background it's for, and the contract color for each style.
const colors: Record<string, { surface: string; Solid: ButtonColor; Outline: ButtonColor }> = {
  Red: { surface: 'white', Solid: 'red', Outline: 'outline-red' },
  Rain: { surface: 'blue', Solid: 'rain', Outline: 'outline-rain' },
  'White on Red': { surface: 'red', Solid: 'white-text-red', Outline: 'outline-white' },
  'White on Arroyo Blue': { surface: 'arroyo-blue', Solid: 'white-text-blue', Outline: 'outline-white' },
};

// Figma has Default and Large; Small is the contract's third size.
const sizes: Record<string, ButtonSize | undefined> = { Default: undefined, Small: 'small', Large: 'large' };

type ButtonArgs = {
  Color: keyof typeof colors;
  Size: keyof typeof sizes;
  Style: 'Solid' | 'Outline';
  Label: string;
  // Makes it a link. Not a Figma property, so it has no control.
  Href?: string;
};

// A cleared control ("Choose option…") leaves its arg undefined; fall back to the defaults.
const color = (args: ButtonArgs) => colors[args.Color] ?? colors.Red;

const meta = {
  title: 'Primary/Components/Buttons/Button',
  tags: ['lib:html', 'lib:web'],
  ...componentStories('button', {
    props: (args: ButtonArgs): ButtonProps => ({
      label: args.Label,
      color: color(args)[args.Style] ?? color(args).Solid,
      size: sizes[args.Size],
      href: args.Href,
    }),
  }),
  decorators: [
    (Story, { args }) => (
      <div style={{ backgroundColor: `var(--az-color-brand-${color(args).surface})`, padding: '2rem' }}>
        <Story />
      </div>
    ),
  ],
  args: {
    Color: 'Red',
    Size: 'Default',
    Style: 'Solid',
    Label: 'Label',
  },
  argTypes: {
    Color: { control: 'select', options: Object.keys(colors) },
    Size: { control: 'inline-radio', options: Object.keys(sizes) },
    Style: { control: 'inline-radio', options: ['Solid', 'Outline'] },
    Label: { control: 'text' },
    Href: { table: { disable: true } },
  },
} satisfies Meta<ButtonArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

// Shown on the Button docs page, not as its own page in the sidebar.
export const Default: Story = { tags: ['!dev'] };

// A link that looks like the button, on the docs page too.
export const Link: Story = { tags: ['!dev'], args: { Label: 'Apply now', Href: '#' } };

// The accessibility checks (see Primary/Components/Accessibility testing). Each
// draws every color, style and size on the surface it's for, once with each
// library, since `globals.library` pins the library: the Library toolbar's
// choice doesn't apply to them, and the Library addon fails a story whose
// library didn't draw the button. They're tests, so they stay out of the
// sidebar and the docs.
function AllButtons({ library, tags }: { library: unknown; tags: string[] }) {
  return (
    <>
      {Object.entries({
        ...colors,
        Blue: { surface: 'white', Solid: 'blue', Outline: 'outline-blue' },
      }).map(([name, { surface, Solid, Outline }]) => (
        <div key={name} style={{ backgroundColor: `var(--az-color-brand-${surface})`, padding: '1rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
          {([Solid, Outline] as ButtonColor[]).flatMap((color) =>
            Object.values(sizes).map((size) => (
              <LibraryCanvas key={`${color}-${size}`} component="button" library={library} tags={tags} props={{ label: `${name}`, color, size } satisfies ButtonProps} />
            )),
          )}
          {([Solid, Outline] as ButtonColor[]).map((color) => (
            <LibraryCanvas key={`${color}-link`} component="button" library={library} tags={tags} props={{ label: `${name} link`, color, href: '#' } satisfies ButtonProps} />
          ))}
        </div>
      ))}
    </>
  );
}

const renderAllButtons: Story['render'] = (_args, { globals, tags }) => <AllButtons library={globals.library} tags={tags} />;

// Write each story's tags and globals out in full: Storybook's indexer reads them
// from the file without running it, so it can't see them through a shared object,
// and the stories would then show in the sidebar.
export const AllColorsAndSizes: Story = { tags: ['!dev', '!autodocs'], render: renderAllButtons };
export const WebComponentsAllColorsAndSizes: Story = { tags: ['!dev', '!autodocs'], globals: { library: 'web' }, render: renderAllButtons };
