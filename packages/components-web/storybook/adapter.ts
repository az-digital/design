// Storybook adapter: how @az-digital/storybook-addon-libraries draws this
// library's components. The markup it shows is exactly what it renders.
import type { LibraryAdapter } from '@az-digital/storybook-addon-libraries';
import { defineAzButton } from '../src/az-button';
import { defineAzCallToActionCard } from '../src/az-call-to-action-card';
import { defineAzCard } from '../src/az-card';
import { defineAzLinkCards } from '../src/az-link-card';
import { defineAzQuickLinksCard } from '../src/az-quick-links-card';
import { defineAzTitleOnImageCard } from '../src/az-title-on-image-card';
import {
  renderAzButton,
  renderAzCallToActionCard,
  renderAzCard,
  renderAzIconCard,
  renderAzImageCard,
  renderAzLinkCard,
  renderAzQuickLinksCard,
  renderAzTitleOnImageCard,
} from '../src/markup';
import type {
  ButtonProps,
  CallToActionCardProps,
  CardProps,
  IconCardProps,
  ImageCardProps,
  LinkCardProps,
  QuickLinksCardProps,
  TitleOnImageCardProps,
} from '../src/types';

// A component the adapter draws: it registers its elements, then returns its markup.
function component<P>(define: () => void, markup: (props: P) => string) {
  return {
    render: (props: P) => {
      define();
      return markup(props);
    },
    source: markup,
  };
}

export default {
  components: {
    button: {
      render: (props: ButtonProps) => {
        defineAzButton();
        return renderAzButton(props);
      },
      source: (props: ButtonProps) => renderAzButton(props),
    },
    card: component<CardProps>(defineAzCard, renderAzCard),
    'link-card': component<LinkCardProps>(defineAzLinkCards, renderAzLinkCard),
    'icon-card': component<IconCardProps>(defineAzLinkCards, renderAzIconCard),
    'image-card': component<ImageCardProps>(defineAzLinkCards, renderAzImageCard),
    'title-on-image-card': component<TitleOnImageCardProps>(defineAzTitleOnImageCard, renderAzTitleOnImageCard),
    'quick-links-card': component<QuickLinksCardProps>(defineAzQuickLinksCard, renderAzQuickLinksCard),
    'call-to-action-card': component<CallToActionCardProps>(defineAzCallToActionCard, renderAzCallToActionCard),
  },
} satisfies LibraryAdapter;
