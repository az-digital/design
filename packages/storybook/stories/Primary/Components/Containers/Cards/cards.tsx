import type { ReactNode } from 'react';
import { expect } from 'storybook/test';
import { checkContract, unexplained, type KnownDifference } from '../../contractCheck';

// What the Arizona Bootstrap card stories share. They show the released styles,
// unpatched, and each one's contract check lists where that release differs.

// A 5:3 placeholder photo, the Image Card's shape. Arizona Bootstrap draws the
// photo at its own shape, so the site's photo sets it.
export const widePhoto = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360" viewBox="0 0 600 360"><rect width="600" height="360" fill="#868e96"/><circle cx="430" cy="110" r="50" fill="#adb5bd"/><path d="M0 360 L190 190 L330 280 L440 215 L600 325 L600 360 Z" fill="#6c757d"/></svg>')}`;

// A square placeholder photo, for the Title on Image Card.
export const squarePhoto = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><rect width="600" height="600" fill="#868e96"/><circle cx="430" cy="170" r="70" fill="#adb5bd"/><path d="M0 600 L190 320 L330 470 L440 360 L600 540 L600 600 Z" fill="#6c757d"/></svg>')}`;

// One card, at the Figma Card component's width: 416px, three across the 1296px
// container. A card has no width of its own; in a site, the grid column sets it.
export function Frame({ children }: { children: ReactNode }) {
  return <div style={{ width: '416px', maxWidth: '100%', padding: '2rem 0' }}>{children}</div>;
}

// A card's contract check for Arizona Bootstrap: compares the card with its
// contract, at rest, and with keyboard focus on its title link if the whole card
// is a link. `released` is how the released Arizona Bootstrap is known to differ,
// as the card's page says, so the check fails when a difference appears or goes
// away (update the page and the list together). Each
// part is found by its Arizona Bootstrap class; the plain Card's text is the first
// block in its slot, after the title. It runs only when the Arizona Bootstrap
// library draws the story.
export const checkCard =
  (contract: string, released: KnownDifference[]) =>
  async ({ canvasElement, globals }: { canvasElement: HTMLElement; globals: Record<string, unknown> }) => {
    if ((globals.library ?? 'html') !== 'html') return;
    const root = canvasElement.querySelector<HTMLElement>('.card')!;
    const part = (selector: string) => root.querySelector<HTMLElement>(selector) ?? undefined;
    const parts = Object.fromEntries(
      Object.entries({
        root,
        image: part('.card-img-top'),
        body: part('.card-body'),
        icon: part('.card-icon'),
        title: part('.card-title'),
        text: part('.card-text') ?? part('.card-body > .card-title + *'),
        action: part('.card-body > .btn'),
        link: part('.card-link'),
        'header-footer': part('.card-header, .card-footer'),
      }).filter(([, element]) => element),
    ) as { root: HTMLElement } & Record<string, HTMLElement>;
    // Wait for the icon font, so the icon is drawn at its size.
    await document.fonts.ready;
    // Arizona Bootstrap draws hover and keyboard focus with one rule, such as
    // .card.bg-cloud.hover:is(:hover, :focus-visible, :has(:focus-visible)), so
    // hover is read with keyboard focus on the title link.
    const target = { parts, focus: part('.stretched-link') ?? root, hover: 'focus-visible' as const };
    await expect(unexplained(checkContract(target, contract), released)).toEqual([]);
  };

/** Where every released Arizona Bootstrap card differs: its type's line heights. */
export const cardLineHeights: KnownDifference[] = [
  { difference: "the title's line height is 30px, not 29.3px", matches: /› title › line-height: expected 29\.3326px .* got 30px$/ },
  { difference: "the text's line height is 28px, not 27px", matches: /› (text|link) › line-height: expected 27px .* got 28\.0008px$/ },
];
