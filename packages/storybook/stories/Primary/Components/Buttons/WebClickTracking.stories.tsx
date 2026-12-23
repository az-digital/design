import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { defineAzButton, trackClicks } from '@az-digital/components-web';

// Checks that trackClicks() sends the link or button inside <az-button> to the
// data layer. It's a test, so it stays out of the sidebar and the docs.

const markup = `
  <az-button href="#apply">Apply</az-button>
  <az-button><span>Open menu</span></az-button>
  <a href="#plain">Plain link</a>
`;

const meta = {
  title: 'Primary/Components/Buttons/Web Components click tracking',
  tags: ['!dev', '!autodocs'],
  render: () => {
    defineAzButton();
    return <div dangerouslySetInnerHTML={{ __html: markup }} />;
  },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const TrackClicks: Story = {
  play: async ({ canvasElement }) => {
    const page = window as Window & { dataLayer?: unknown[] };
    const before = page.dataLayer;
    const [link, button] = [...canvasElement.querySelectorAll('az-button')];
    // Keeps the clicks from navigating the story.
    const stay = (event: Event) => event.preventDefault();
    canvasElement.addEventListener('click', stay);
    delete page.dataLayer;

    const stop = trackClicks();
    trackClicks(); // A second call doesn't count clicks twice.
    try {
      link.shadowRoot!.querySelector('a')!.click();
      button.querySelector('span')!.click();
      canvasElement.querySelector<HTMLElement>(':scope a[href="#plain"]')!.click();
      stop();
      link.shadowRoot!.querySelector('a')!.click();

      const entry = (elementInnerText: string, elementUrl: string) => ({
        event: 'shadow_event_click',
        shadow_event: { component: 'az-button', elementInnerText, elementUrl, inShadowDom: true },
      });
      await expect(page.dataLayer).toEqual([
        entry('Apply', new URL('#apply', document.baseURI).href),
        entry('Open menu', ''),
      ]);
    } finally {
      stop();
      canvasElement.removeEventListener('click', stay);
      if (before) page.dataLayer = before;
      else delete page.dataLayer;
    }
  },
};
