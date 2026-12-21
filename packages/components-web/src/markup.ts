import { escapeHtml } from './escapeHtml';
import type { ButtonProps, CardProps } from './types';

/** The `<az-button>` markup for the button's shared props. */
export function renderAzButton({ label, color, size, href }: ButtonProps) {
  const attributes = [
    color && ` color="${escapeHtml(color)}"`,
    size && ` size="${escapeHtml(size)}"`,
    href && ` href="${escapeHtml(href)}"`,
  ].filter(Boolean).join('');
  return `<az-button${attributes}>${escapeHtml(label)}</az-button>`;
}

/** The `<az-card>` markup: its title, body and optional header and footer. */
export function renderAzCard({ title, body, header, footer, headingLevel }: CardProps) {
  const level = headingLevel && headingLevel !== 3 ? ` heading-level="${escapeHtml(String(headingLevel))}"` : '';
  return [
    `<az-card heading="${escapeHtml(title)}"${level}>`,
    header && `  <span slot="header">${escapeHtml(header)}</span>`,
    `  ${body}`,
    footer && `  <span slot="footer">${escapeHtml(footer)}</span>`,
    '</az-card>',
  ].filter(Boolean).join('\n');
}
