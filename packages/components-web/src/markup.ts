import { escapeHtml } from './escapeHtml';
import type {
  ButtonProps,
  CallToActionCardProps,
  CardProps,
  IconCardProps,
  ImageCardProps,
  LinkCardProps,
  QuickLinksCardProps,
  TitleOnImageCardProps,
} from './types';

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

// A card element's attributes, in order, leaving out empty ones and the default
// heading level.
function cardAttributes(attributes: Record<string, string | number | undefined>) {
  return Object.entries(attributes)
    .filter(([name, value]) => value !== undefined && value !== '' && !(name === 'heading-level' && value === 3))
    .map(([name, value]) => ` ${name}="${escapeHtml(String(value))}"`)
    .join('');
}

/** The `<az-link-card>` markup. */
export function renderAzLinkCard({ title, text, link, headingLevel }: LinkCardProps) {
  return `<az-link-card${cardAttributes({ heading: title, text, href: link, 'heading-level': headingLevel })}></az-link-card>`;
}

/** The `<az-icon-card>` markup. */
export function renderAzIconCard({ icon, title, text, link, headingLevel }: IconCardProps) {
  return `<az-icon-card${cardAttributes({ icon, heading: title, text, href: link, 'heading-level': headingLevel })}></az-icon-card>`;
}

/** The `<az-image-card>` markup. */
export function renderAzImageCard({ image, imageDescription = '', title, text, link, headingLevel }: ImageCardProps) {
  return `<az-image-card${cardAttributes({ image, heading: title, text, href: link, 'heading-level': headingLevel })} image-alt="${escapeHtml(imageDescription)}"></az-image-card>`;
}

/** The `<az-title-on-image-card>` markup. */
export function renderAzTitleOnImageCard({ image, imageDescription = '', title, link, headingLevel }: TitleOnImageCardProps) {
  return `<az-title-on-image-card${cardAttributes({ image, heading: title, href: link, 'heading-level': headingLevel })} image-alt="${escapeHtml(imageDescription)}"></az-title-on-image-card>`;
}

/** The `<az-quick-links-card>` markup, with its links as a JSON list. */
export function renderAzQuickLinksCard({ title, text, links, headingLevel }: QuickLinksCardProps) {
  const list = JSON.stringify((links ?? []).map(({ label, link }) => ({ label, href: link })));
  return `<az-quick-links-card${cardAttributes({ heading: title, text, 'heading-level': headingLevel })} links='${list.replaceAll('&', '&amp;').replaceAll("'", '&#39;')}'></az-quick-links-card>`;
}

/** The `<az-call-to-action-card>` markup. */
export function renderAzCallToActionCard({ title, text, button, buttonLink, headingLevel }: CallToActionCardProps) {
  return `<az-call-to-action-card${cardAttributes({ heading: title, text, button, href: buttonLink, 'heading-level': headingLevel })}></az-call-to-action-card>`;
}
