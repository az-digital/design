import { escapeHtml } from './escapeHtml';
import type { ButtonProps } from './types';

/** The `<az-button>` markup for the button's shared props. */
export function renderAzButton({ label, color, size, href }: ButtonProps) {
  const attributes = [
    color && ` color="${escapeHtml(color)}"`,
    size && ` size="${escapeHtml(size)}"`,
    href && ` href="${escapeHtml(href)}"`,
  ].filter(Boolean).join('');
  return `<az-button${attributes}>${escapeHtml(label)}</az-button>`;
}
