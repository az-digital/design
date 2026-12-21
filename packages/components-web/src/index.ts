import { defineAzButton } from './az-button';
import { defineAzCard } from './az-card';

export { AzButton, defineAzButton } from './az-button';
export { AzCard, defineAzCard } from './az-card';
export { renderAzButton, renderAzCard } from './markup';
export type { ButtonColor, ButtonProps, ButtonSize, CardProps } from './types';

/** Registers every element in this package. Importing the package calls it in a browser. */
export function defineAll() {
  defineAzButton();
  defineAzCard();
}

if (typeof customElements !== 'undefined') defineAll();
