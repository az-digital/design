import type { DesignContractFixture, DesignContractTarget, DesignContractTest } from '@az-digital/storybook-addon-libraries';
import { AzButton } from '../src/az-button';
import type { ButtonProps } from '../src/types';

type Drawn = Element & { updateComplete?: Promise<unknown> };

export const buttonTest: DesignContractTest<ButtonProps> = {
  fixtures: [
    { name: 'button', props: (variants) => ({ label: 'Label', ...variants }) },
    { name: 'link', props: (variants) => ({ label: 'Label', href: '#link', ...variants }) },
  ],
  target: async (container) => {
    const element = container.querySelector('az-button');
    if (!(element instanceof AzButton)) throw new Error('The Web Components fixture did not render an az-button.');
    await element.updateComplete;
    const button = element.shadowRoot?.querySelector('.button');
    if (!button) throw new Error('The az-button fixture has no button or link in its shadow root.');
    return { parts: { root: button, label: button }, hover: element, press: element };
  },
  implementation: { name: '<az-button>', file: 'packages/components-web/src/az-button.styles.ts' },
};

/**
 * A card element's test. `parts` are found by class in its shadow root, and
 * `slotted` among the content the page puts inside it. `focus` is the title's
 * link, for cards that are links.
 */
export function cardTest<Props>(
  fixtures: [DesignContractFixture<Props>, ...DesignContractFixture<Props>[]],
  parts: Record<string, string>,
  { focus, slotted = {} }: { focus?: string; slotted?: Record<string, string> } = {},
): DesignContractTest<Props> {
  return {
    fixtures,
    prepare: (container) => {
      Object.assign(container.style, { width: '416px', maxWidth: '100%', padding: '2rem 0' });
    },
    target: async (container) => {
      const element = container.firstElementChild as Drawn | null;
      await element?.updateComplete;
      const shadow = element?.shadowRoot;
      if (!element || !shadow) throw new Error('The Web Components fixture did not render a card element.');
      await (shadow.querySelector('az-button') as Drawn | null)?.updateComplete;
      const found: Record<string, Element> = {};
      for (const [name, selector] of Object.entries(parts)) {
        const part = shadow.querySelector(selector);
        if (part) found[name] = part;
      }
      for (const [name, selector] of Object.entries(slotted)) {
        const part = element.querySelector(selector);
        if (part) found[name] = part;
      }
      if (!found.root) throw new Error(`<${element.localName}> has no .card in its shadow root.`);
      const focusTarget = focus ? shadow.querySelector(focus) : null;
      return { parts: found as DesignContractTarget['parts'], ...(focusTarget ? { focus: focusTarget } : {}) };
    },
    implementation: { name: 'Web Components cards', file: 'packages/components-web/src/az-card.styles.ts' },
  };
}

export const photo = (width: number, height: number) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#868e96"/></svg>`)}`;
