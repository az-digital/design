// Storybook adapter: how @az-digital/storybook-addon-libraries draws this
// library's components. The markup it shows is exactly what it renders.
import type { LibraryAdapter } from '@az-digital/storybook-addon-libraries';
import { defineAzButton } from '../src/az-button';
import { defineAzUnderlineTabs } from '../src/az-underline-tabs';
import { renderAzButton, renderAzUnderlineTabs } from '../src/markup';
import type { ButtonProps, UnderlineTabsProps } from '../src/types';

export default {
  components: {
    button: {
      render: (props: ButtonProps) => {
        defineAzButton();
        return renderAzButton(props);
      },
      source: (props: ButtonProps) => renderAzButton(props),
    },
    'underline-tabs': {
      render: (props: UnderlineTabsProps) => {
        defineAzUnderlineTabs();
        return renderAzUnderlineTabs(props);
      },
      source: (props: UnderlineTabsProps) => renderAzUnderlineTabs(props),
    },
  },
} satisfies LibraryAdapter;
