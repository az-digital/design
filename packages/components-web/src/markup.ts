import { escapeHtml } from './escapeHtml';
import type { ButtonProps, UnderlineTab, UnderlineTabsProps } from './types';

/** The `<az-button>` markup for the button's shared props. */
export function renderAzButton({ label, color, size }: ButtonProps) {
  const attributes = [color && ` color="${escapeHtml(color)}"`, size && ` size="${escapeHtml(size)}"`].filter(Boolean).join('');
  return `<az-button${attributes}>${escapeHtml(label)}</az-button>`;
}

function renderAzTab({ label, current, disabled, panel }: UnderlineTab) {
  const attributes = [current && ' current', disabled && ' disabled', panel && ` panel="${escapeHtml(panel)}"`].filter(Boolean).join('');
  return `  <az-tab${attributes}>${escapeHtml(label)}</az-tab>`;
}

/** The `<az-underline-tabs>` markup for the underline tabs' shared props. */
export function renderAzUnderlineTabs({ tabs, label = 'Sections', size }: UnderlineTabsProps) {
  // No attribute for the default large, the same as the contract's anatomy.
  const sizeAttribute = size && size !== 'large' ? ` size="${escapeHtml(size)}"` : '';
  return `<az-underline-tabs aria-label="${escapeHtml(label)}"${sizeAttribute}>
${tabs.map(renderAzTab).join('\n')}
</az-underline-tabs>`;
}
