// Storybook adapter: how @az-digital/storybook-addon-libraries draws this
// library's components. The markup it shows is exactly what it renders.
import type { LibraryAdapter } from '@az-digital/storybook-addon-libraries';
import { defineAzBrandHeader } from '../src/az-brand-header';
import { defineAzButton } from '../src/az-button';
import { renderAzBrandHeader, renderAzButton } from '../src/markup';
import type { BrandHeaderProps, ButtonProps } from '../src/types';

export default {
  components: {
    'brand-header': {
      render: (props: BrandHeaderProps) => {
        defineAzBrandHeader();
        return renderAzBrandHeader(props);
      },
      source: (props: BrandHeaderProps) => renderAzBrandHeader(props),
    },
    button: {
      render: (props: ButtonProps) => {
        defineAzButton();
        return renderAzButton(props);
      },
      source: (props: ButtonProps) => renderAzButton(props),
    },
  },
} satisfies LibraryAdapter;
