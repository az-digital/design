import { describe, expect, it } from 'vitest';
import { axeSettings } from './accessibilityCheck';

describe('accessibility check settings', () => {
  it('turns region off, as Storybook\'s accessibility addon does', () => {
    const { config, options } = axeSettings(undefined);
    expect(config.rules).toEqual([{ id: 'region', enabled: false }]);
    expect(options).toEqual({});
  });

  it('keeps the story\'s rules, and keeps disabled rules off when options pick rules by tag', () => {
    const runOnly = { type: 'tag' as const, values: ['wcag2aa'] };
    const { config, options } = axeSettings({
      config: { rules: [{ id: 'color-contrast', enabled: false }] },
      options: { runOnly },
    });
    expect(config.rules).toEqual([{ id: 'region', enabled: false }, { id: 'color-contrast', enabled: false }]);
    expect(options).toEqual({ runOnly, rules: { region: { enabled: false }, 'color-contrast': { enabled: false } } });
  });
});
