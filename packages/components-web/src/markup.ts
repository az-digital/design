import { escapeHtml } from './escapeHtml';
import type { BrandHeaderProps, ButtonProps } from './types';

/** The `<az-button>` markup for the button's shared props. */
export function renderAzButton({ label, color, size }: ButtonProps) {
  const attributes = [color && ` color="${escapeHtml(color)}"`, size && ` size="${escapeHtml(size)}"`].filter(Boolean).join('');
  return `<az-button${attributes}>${escapeHtml(label)}</az-button>`;
}

// Material Icons' Search and Menu, as SVGs that take the label's color.
const icons: Record<string, string> = {
  search: 'M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
  menu: 'M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z',
};

const headerButton = (icon: string, label: string) => `
  <az-brand-header-button label="${escapeHtml(label)}">
    <svg slot="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${icons[icon]}"/></svg>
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
