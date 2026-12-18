import { defineAzButton } from './az-button';
import { defineAzUnderlineTabs } from './az-underline-tabs';

export { AzButton, defineAzButton } from './az-button';
export { AzTab, AzUnderlineTabs, defineAzUnderlineTabs } from './az-underline-tabs';
export { renderAzButton, renderAzUnderlineTabs } from './markup';
export type { ButtonColor, ButtonProps, ButtonSize, UnderlineTab, UnderlineTabsProps, UnderlineTabsSize } from './types';

/** Registers every element in this package. Importing the package calls it in a browser. */
export function defineAll() {
  defineAzButton();
  defineAzUnderlineTabs();
}

if (typeof customElements !== 'undefined') defineAll();
