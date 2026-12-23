import { escapeHtml } from './escapeHtml';
import type { BrandHeaderProps, ButtonProps } from './types';

/** The `<az-button>` markup for the button's shared props. */
export function renderAzButton({ label, color, size, href }: ButtonProps) {
  const attributes = [
    color && ` color="${escapeHtml(color)}"`,
    size && ` size="${escapeHtml(size)}"`,
    href && ` href="${escapeHtml(href)}"`,
  ].filter(Boolean).join('');
  return `<az-button${attributes}>${escapeHtml(label)}</az-button>`;
}

// Material Symbols Rounded's Search and Menu, at weight 300 and unfilled, the icon
// set the breadcrumb uses, as SVGs that take the label's color.
const icons: Record<string, string> = {
  search: 'M380.77-335.39q-102.46 0-173.54-71.07-71.07-71.08-71.07-173.54t71.07-173.54q71.08-71.07 173.54-71.07t173.54 71.07q71.07 71.08 71.07 173.54 0 42.85-14.38 81.85-14.39 39-38.39 67.84l230.16 230.16q8.31 8.3 8.5 20.88.19 12.58-8.5 21.27t-21.08 8.69q-12.38 0-21.07-8.69L530.46-388.16q-30 24.77-69 38.77-39 14-80.69 14Zm0-59.99q77.31 0 130.96-53.66 53.66-53.65 53.66-130.96t-53.66-130.96q-53.65-53.66-130.96-53.66t-130.96 53.66Q196.15-657.31 196.15-580t53.66 130.96q53.65 53.66 130.96 53.66Z',
  menu: 'M170-254.62q-12.75 0-21.37-8.63-8.63-8.62-8.63-21.38 0-12.75 8.63-21.37 8.62-8.61 21.37-8.61h620q12.75 0 21.37 8.62 8.63 8.63 8.63 21.39 0 12.75-8.63 21.37-8.62 8.61-21.37 8.61H170ZM170-450q-12.75 0-21.37-8.63-8.63-8.63-8.63-21.38 0-12.76 8.63-21.37Q157.25-510 170-510h620q12.75 0 21.37 8.63 8.63 8.63 8.63 21.38 0 12.76-8.63 21.37Q802.75-450 790-450H170Zm0-195.39q-12.75 0-21.37-8.62-8.63-8.63-8.63-21.39 0-12.75 8.63-21.37 8.62-8.61 21.37-8.61h620q12.75 0 21.37 8.63 8.63 8.62 8.63 21.38 0 12.75-8.63 21.37-8.62 8.61-21.37 8.61H170Z',
};

const headerButton = (icon: string, label: string) => `
  <az-brand-header-button label="${escapeHtml(label)}">
    <svg slot="icon" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="${icons[icon]}"/></svg>
  </az-brand-header-button>`;

/** The `<az-brand-header>` markup, with Search and Menu header buttons if asked. */
export function renderAzBrandHeader({ variant, headerButtons = false, fixedOnMobile = true, homeHref }: BrandHeaderProps = {}) {
  const attributes = [
    variant && variant !== 'blue' && ` color="${escapeHtml(variant)}"`,
    fixedOnMobile && ' fixed-on-mobile',
    headerButtons && homeHref && ` home-href="${escapeHtml(homeHref)}"`,
  ].filter(Boolean).join('');
  const buttons = headerButtons ? `${headerButton('search', 'Search')}${headerButton('menu', 'Menu')}\n` : '';
  return `<az-brand-header${attributes}>${buttons}</az-brand-header>`;
}
