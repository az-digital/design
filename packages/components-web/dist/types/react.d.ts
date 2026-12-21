import type { DetailedHTMLProps, HTMLAttributes } from 'react';
import type { BrandHeaderColor, ButtonColor, ButtonSize } from './types';
type ElementProps<Attributes> = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & Attributes;
declare module 'react' {
    namespace JSX {
        interface IntrinsicElements {
            'az-brand-header': ElementProps<{
                color?: BrandHeaderColor;
                'fixed-on-mobile'?: boolean;
                'home-href'?: string;
                'panel-label'?: string;
                open?: boolean;
            }>;
            'az-brand-header-button': ElementProps<{
                label: string;
                href?: string;
                'focus-target'?: string;
            }>;
            'az-button': ElementProps<{
                color?: ButtonColor;
                size?: ButtonSize;
            }>;
        }
    }
}
export {};
