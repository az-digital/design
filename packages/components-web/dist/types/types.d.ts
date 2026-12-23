/** The button contract's colors (`packages/contracts/contracts/button.contract.json`). */
export type ButtonColor = 'red' | 'outline-red' | 'blue' | 'outline-blue' | 'rain' | 'outline-rain' | 'white-text-red' | 'white-text-blue' | 'outline-white';
/** The button contract's sizes. With none, it's the default size. */
export type ButtonSize = 'small' | 'large';
export type ButtonProps = {
    label: string;
    color?: ButtonColor;
    size?: ButtonSize;
    href?: string;
};
/** The Arizona Header's colors: Blue (the default) and Red, the original header color, being retired. */
export type BrandHeaderColor = 'blue' | 'red';
export type BrandHeaderProps = {
    /** The header's color. With none, it's Blue. */
    variant?: BrandHeaderColor;
    /** Whether to show the Search and Menu header buttons, which open the off-canvas panel. */
    headerButtons?: boolean;
    /** Fixed to the top of the screen below 992px. On by default, as Arizona Bootstrap's docs show it. */
    fixedOnMobile?: boolean;
    /** Where the panel's Home header button links: the site's homepage. */
    homeHref?: string;
};
