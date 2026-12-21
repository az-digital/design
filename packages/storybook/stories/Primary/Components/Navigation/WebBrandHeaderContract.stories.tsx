import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { defineAzBrandHeader, renderAzBrandHeader } from '@az-digital/components-web';
import { checkContract } from '../contractCheck';

// Checks the Web Components library's <az-brand-header> against the brand header
// contract, on a wide screen and at 576px (the sm viewport, where the header buttons
// show and the header is fixed): the bar, the logo, a header
// button, the off-canvas panel and its bar, at rest and with keyboard focus, and
// the gap the fixed header leaves above a section scrolled to. Then opens and
// closes the panel. It's a test, so it stays out of the sidebar and the docs.

const meta = {
  title: 'Primary/Components/Navigation/Web Components contract check',
  tags: ['!dev', '!autodocs'],
  render: () => {
    defineAzBrandHeader();
    return <div dangerouslySetInnerHTML={{ __html: renderAzBrandHeader({ headerButtons: true }) }} />;
  },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/** The header's parts, once it and its buttons have drawn. */
async function headerParts(canvasElement: HTMLElement) {
  const header = canvasElement.querySelector('az-brand-header');
  const buttonElement = header?.querySelector('az-brand-header-button');
  await header?.updateComplete;
  await buttonElement?.updateComplete;
  const shadow = header?.shadowRoot;
  const parts = {
    header,
    buttonElement,
    root: shadow?.querySelector<HTMLElement>('.header'),
    content: shadow?.querySelector<HTMLElement>('.content'),
    logo: shadow?.querySelector<HTMLElement>('.logo'),
    image: shadow?.querySelector<HTMLElement>('.logo img'),
    button: buttonElement?.shadowRoot?.querySelector<HTMLElement>('button'),
    icon: buttonElement?.querySelector<HTMLElement>('[slot="icon"]'),
    label: buttonElement?.shadowRoot?.querySelector<HTMLElement>('.label'),
    dialog: shadow?.querySelector<HTMLDialogElement>('dialog'),
    sheet: shadow?.querySelector<HTMLElement>('.sheet'),
    sheetHeader: shadow?.querySelector<HTMLElement>('.sheet-header'),
    backdrop: shadow?.querySelector<HTMLElement>('.backdrop'),
  };
  for (const [name, part] of Object.entries(parts)) if (!part) throw new Error(`<az-brand-header> has no ${name}`);
  return parts as { [K in keyof typeof parts]: NonNullable<(typeof parts)[K]> };
}

const below992 = (): boolean => matchMedia('(max-width: 991.98px)').matches;

const checkHeader: Story['play'] = async ({ canvasElement }) => {
    const { root, content, logo, image, button, icon, label, sheet, sheetHeader, backdrop } = await headerParts(canvasElement);

    // The header is only fixed below 992px, where a section scrolled to stops this
    // far below it. It's read once, in the first check.
    const scrollGap = () =>
      below992() ? `${parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) - root.getBoundingClientRect().height}px` : null;
    const panel = { offcanvas: sheet, 'offcanvas.header': sheetHeader, 'offcanvas.backdrop': backdrop };

    const mismatches = [
      ...checkContract({ parts: { root, content, logo: image, ...panel }, focus: logo, read: { 'root fixed-on-mobile.scroll-gap': scrollGap } }, 'brand-header'),
      // Header buttons only show below 992px.
      ...(below992()
        ? checkContract(
            { parts: { root, button, 'button.icon': icon, 'button.label': label }, focus: button, read: { 'root fixed-on-mobile.scroll-gap': () => null } },
            'brand-header',
          )
        : []),
    ];
    await expect(mismatches).toEqual([]);

    // While the header is fixed, the page reserves its height above the content: the
    // contract's height row, checked on the bar above.
    if (below992()) await expect(getComputedStyle(document.body).paddingTop).toBe(`${root.getBoundingClientRect().height}px`);
};

// Write each story's tags and globals out in full: Storybook's indexer reads them statically.
export const AzBrandHeader: Story = { play: checkHeader };

// At the sm viewport (576px, from the az.breakpoint tokens), below 992px.
export const AzBrandHeaderSmall: Story = { globals: { viewport: { value: 'az-sm', isRotated: false } }, play: checkHeader };

// From 992px up, header buttons don't show.
export const NoHeaderButtonsFrom992: Story = {
  play: async ({ canvasElement }) => {
    const { buttonElement } = await headerParts(canvasElement);
    await expect(below992()).toBe(false);
    await expect(buttonElement.getBoundingClientRect().width).toBe(0);
  },
};

export const PanelOpensAndCloses: Story = {
  globals: { viewport: { value: 'az-sm', isRotated: false } },
  play: async ({ canvasElement }) => {
    const { header, button, dialog, sheet } = await headerParts(canvasElement);
    await expect(below992()).toBe(true);
    await expect(button).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(button);
    await waitFor(() => expect(dialog.open).toBe(true));
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(getComputedStyle(sheet).transform).toBe('none'));

    // Its Close button closes it, after the panel slides out. (Escape closes it too,
    // but only a real key press makes the browser close a dialog.)
    const close = [...sheet.querySelectorAll('az-brand-header-button')].find((element) => element.label === 'Close');
    const closeButton = close?.shadowRoot?.querySelector('button');
    if (!closeButton) throw new Error("The panel has no Close button");
    await userEvent.click(closeButton);
    await expect(header.open).toBe(false);
    await waitFor(() => expect(dialog.open).toBe(false));
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  },
};

// Opening the panel focuses its Home button, or the field a header button's
// focus-target names, and the panel still slides in from the edge.
export const PanelFocusesItsTarget: Story = {
  globals: { viewport: { value: 'az-sm', isRotated: false } },
  play: async ({ canvasElement }) => {
    const { header, dialog, sheet } = await headerParts(canvasElement);
    const [search, menu] = [...header.querySelectorAll('az-brand-header-button')];
    search.setAttribute('focus-target', 'site-search');
    header.insertAdjacentHTML('beforeend', '<form slot="panel" role="search"><input id="site-search" type="search" aria-label="Search this site"></form>');
    const field = header.querySelector('#site-search');
    const buttonOf = (element: Element) => element.shadowRoot?.querySelector('button') as HTMLElement;

    await userEvent.click(buttonOf(menu));
    await waitFor(() => expect(dialog.open).toBe(true));
    await expect(header.shadowRoot?.activeElement).toHaveAttribute('label', 'Home');
    header.hidePanel();
    await waitFor(() => expect(dialog.open).toBe(false));

    await userEvent.click(buttonOf(search));
    await waitFor(() => expect(dialog.open).toBe(true));
    await expect(document.activeElement).toBe(field);
    await expect(dialog.scrollLeft).toBe(0);
    await waitFor(() => expect(getComputedStyle(sheet).transform).toBe('none'));
    await expect(sheet.getBoundingClientRect().x).toBe(0);
    header.hidePanel();
    await waitFor(() => expect(dialog.open).toBe(false));
  },
};
