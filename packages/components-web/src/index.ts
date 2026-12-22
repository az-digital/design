import { defineAzButton } from './az-button';
import { defineAzCallToActionCard } from './az-call-to-action-card';
import { defineAzCard } from './az-card';
import { defineAzLinkCards } from './az-link-card';
import { defineAzQuickLinksCard } from './az-quick-links-card';
import { defineAzTitleOnImageCard } from './az-title-on-image-card';

export { AzButton, defineAzButton } from './az-button';
export { AzCallToActionCard, defineAzCallToActionCard } from './az-call-to-action-card';
export { AzCard, defineAzCard } from './az-card';
export { AzIconCard, AzImageCard, AzLinkCard, defineAzLinkCards } from './az-link-card';
export { AzQuickLinksCard, defineAzQuickLinksCard, type QuickLink } from './az-quick-links-card';
export { AzTitleOnImageCard, defineAzTitleOnImageCard } from './az-title-on-image-card';
export {
  renderAzButton,
  renderAzCallToActionCard,
  renderAzCard,
  renderAzIconCard,
  renderAzImageCard,
  renderAzLinkCard,
  renderAzQuickLinksCard,
  renderAzTitleOnImageCard,
} from './markup';
export type {
  ButtonColor,
  ButtonProps,
  ButtonSize,
  CallToActionCardProps,
  CardProps,
  IconCardProps,
  ImageCardProps,
  LinkCardProps,
  QuickLinksCardProps,
  TitleOnImageCardProps,
} from './types';

/** Registers every element in this package. Importing the package calls it in a browser. */
export function defineAll() {
  defineAzButton();
  defineAzCard();
  defineAzLinkCards();
  defineAzTitleOnImageCard();
  defineAzQuickLinksCard();
  defineAzCallToActionCard();
}

if (typeof customElements !== 'undefined') defineAll();
