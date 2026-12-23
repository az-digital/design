import type { BrandHeaderProps, ButtonProps } from './types';
/** The `<az-button>` markup for the button's shared props. */
export declare function renderAzButton({ label, color, size, href }: ButtonProps): string;
/** The `<az-brand-header>` markup, with Search and Menu header buttons if asked. */
export declare function renderAzBrandHeader({ variant, headerButtons, fixedOnMobile, homeHref }?: BrandHeaderProps): string;
