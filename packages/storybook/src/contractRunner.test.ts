import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { ComponentAdapter, Library } from '@az-digital/storybook-addon-libraries';
import type { DesignContractTestResult } from '@az-digital/design-contract-testing';
import { createDesignContractTestRunner } from '@az-digital/storybook-addon-libraries/design-contracts';

const adapter: ComponentAdapter = {
  render: () => '',
  source: () => '',
  designContractTest: {
    fixtures: [{ name: 'button', props: (variants) => variants }],
    target: () => ({ parts: {} }) as never,
  },
};
const library: Library = {
  key: 'example',
  title: 'Example',
  status: 'preview',
  codeLanguage: 'html',
  packageName: 'example',
  stylesheets: [],
  adapter: { components: { button: adapter } },
};

vi.mock('../../storybook-addon-libraries/src/registry.ts', () => ({
  libraries: [library],
  taggedLibraries: () => ['example'],
}));
vi.mock('../../storybook-addon-libraries/src/componentStories.tsx', () => ({ renderComponent: () => () => {} }));
vi.mock('../../storybook-addon-libraries/src/preview.ts', () => ({ loadLibraryStylesheets: async () => {} }));

// The runner draws each case in a frame of its own; the comparison is stubbed, so
// a frame only needs to be added and removed.
const element = () => ({ append: () => {}, remove: () => {}, querySelectorAll: () => [], style: {} });
beforeAll(() => {
  vi.stubGlobal('document', { fonts: { ready: Promise.resolve() }, createElement: element });
});
afterAll(() => vi.unstubAllGlobals());

const result = (options: string[], checkedOn?: string): DesignContractTestResult => ({
  contract: 'button',
  options,
  name: ['button', ...options].join(' › '),
  implementation: {},
  entries: [
    { status: 'passed', code: null, name: null, contract: 'button', options, part: 'root', condition: null, property: 'fill', message: 'fill' },
    checkedOn
      ? { status: 'skipped', code: null, name: null, contract: 'button', options, part: 'root', condition: 'hover', property: 'fill', message: 'hover', reason: `checked on ${checkedOn}`, checkedOn }
      : { status: 'passed', code: null, name: null, contract: 'button', options, part: 'root', condition: 'hover', property: 'fill', message: 'hover' },
  ],
  counts: { passed: checkedOn ? 1 : 2, failed: 0, unsupported: 0, unmapped: 0, blocked: 0, skipped: checkedOn ? 1 : 0 },
  ok: true,
} as DesignContractTestResult);

function runner() {
  // Red's states are checked on the defaults, which are Red, so its own case skips them.
  const compare = vi.fn(async (_target, _component, options: string[]) => result(options, options.includes('color.red') ? 'defaults' : undefined));
  const data = { contracts: { button: { variants: { color: ['red', 'blue'] } } }, rows: [] };
  const run = createDesignContractTestRunner(data, { compare, describeCoverage: () => '', formatResult: () => [] });
  const input = { component: 'button', tags: ['lib:example'], container: element() as unknown as HTMLElement, library: 'example' };
  return { compare, run, input };
}

describe('a variant story after its every-combination story', () => {
  it('reuses the result of the case it shows, instead of driving its input again', async () => {
    const { compare, run, input } = runner();
    await run(input);
    expect(compare).toHaveBeenCalledTimes(3);
    const story = await run({ ...input, variant: { color: 'blue' } });
    expect(compare).toHaveBeenCalledTimes(3);
    const [tested] = story?.report.libraries ?? [];
    expect(tested?.kind === 'tested' && tested.cases[0]?.entries?.map((entry) => entry.status)).toEqual(['passed', 'passed']);
  });

  it('draws a case again when its states were skipped as checked on another case', async () => {
    const { compare, run, input } = runner();
    await run(input);
    await run({ ...input, variant: { color: 'red' } });
    expect(compare).toHaveBeenCalledTimes(4);
  });

  it('draws the case when there was no earlier run', async () => {
    const { compare, run, input } = runner();
    await run({ ...input, variant: { color: 'blue' } });
    expect(compare).toHaveBeenCalledTimes(1);
  });
});
