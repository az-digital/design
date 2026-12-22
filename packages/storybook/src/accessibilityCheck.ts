import type { AccessibilityViolation } from '@az-digital/storybook-addon-libraries/design-contracts';
import type { RunOptions, Spec } from 'axe-core';

type A11yParameter = { config?: Spec; options?: RunOptions };

// Storybook's accessibility addon turns `region` off for isolated components; so do we.
const DISABLED_RULES = ['region'];

/**
 * The axe settings Storybook's accessibility addon would use for a story's
 * `a11y` parameter: its config, with `region` off, and its options, with rules
 * the config turns off kept off when the options pick rules by tag.
 */
export function axeSettings(a11y: unknown) {
  const { config = {}, options = {} } = (a11y ?? {}) as A11yParameter;
  const rules = [...DISABLED_RULES.map((id) => ({ id, enabled: false })), ...(config.rules ?? [])];
  const disabled = Object.fromEntries(rules.filter((rule) => rule.id && rule.enabled === false).map((rule) => [rule.id, { enabled: false }]));
  return {
    config: { ...config, rules },
    options: options.runOnly && Object.keys(disabled).length ? { ...options, rules: { ...disabled, ...options.rules } } : options,
  };
}

/** The rules one rendered case breaks, checked with axe-core the way the story's own check is. */
export async function checkAccessibility(element: HTMLElement, a11y: unknown): Promise<AccessibilityViolation[]> {
  const axe = (await import('axe-core')).default;
  const { config, options } = axeSettings(a11y);
  axe.reset();
  axe.configure(config);
  const result = await axe.run(element, options);
  return result.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact ?? null,
    help: violation.help,
    helpUrl: violation.helpUrl,
    targets: violation.nodes.map((node) => node.target.join(' ')),
  }));
}
