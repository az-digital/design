import { defineAzBrandHeader } from './az-brand-header';
import { defineAzButton } from './az-button';

export { AzBrandHeader, AzBrandHeaderButton, defineAzBrandHeader } from './az-brand-header';
export { AzButton, defineAzButton } from './az-button';
export { renderAzBrandHeader, renderAzButton } from './markup';
export type { BrandHeaderColor, BrandHeaderProps, ButtonColor, ButtonProps, ButtonSize } from './types';

/** Registers every element in this package. Importing the package calls it in a browser. */
export function defineAll() {
  defineAzBrandHeader();
  defineAzButton();
}

if (typeof customElements !== 'undefined') defineAll();
