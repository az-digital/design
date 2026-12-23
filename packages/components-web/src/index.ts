import { defineAzButton } from './az-button';

export { AzButton, defineAzButton } from './az-button';
export { renderAzButton } from './markup';
export { trackClicks } from './trackClicks';
export type { ButtonColor, ButtonProps, ButtonSize } from './types';

/** Registers every element in this package. Importing the package calls it in a browser. */
export function defineAll() {
  defineAzButton();
}

if (typeof customElements !== 'undefined') defineAll();
