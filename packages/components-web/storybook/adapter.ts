// Storybook adapter: how @az-digital/storybook-addon-libraries draws this
// library's components. The markup it shows is exactly what it renders.
import type { LibraryAdapter } from '@az-digital/storybook-addon-libraries';
import { defineAzButton } from '../src/az-button';
import { defineAzCard } from '../src/az-card';
import { renderAzButton, renderAzCard } from '../src/markup';
import type { ButtonProps, CardProps } from '../src/types';

export default {
  components: {
    button: {
      render: (props: ButtonProps) => {
        defineAzButton();
        return renderAzButton(props);
      },
      source: (props: ButtonProps) => renderAzButton(props),
    },
    card: {
      render: (props: CardProps) => {
        defineAzCard();
        return renderAzCard(props);
      },
      source: (props: CardProps) => renderAzCard(props),
    },
  },
} satisfies LibraryAdapter;
