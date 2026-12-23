// The elements' JSX types for React 19, so TSX can use them with their
// attributes checked. Types only: import it with
// `import type {} from '@az-digital/components-web/react';`.
import type { DetailedHTMLProps, HTMLAttributes } from 'react';
import type { BrandHeaderColor, ButtonColor, ButtonSize } from './types';

type ElementProps<Attributes> = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & Attributes;

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'az-brand-header': ElementProps<{
        color?: BrandHeaderColor;
        'fixed-on-mobile'?: boolean;
        'home-href'?: string;
        'panel-label'?: string;
        open?: boolean;
      }>;
      'az-brand-header-button': ElementProps<{ label: string; href?: string; 'focus-target'?: string }>;
      'az-button': ElementProps<{ color?: ButtonColor; size?: ButtonSize }>;
    }
  }
}
