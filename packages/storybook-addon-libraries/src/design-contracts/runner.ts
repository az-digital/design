import type { ContractRow, DesignContractTestResult } from '@az-digital/design-contract-testing';
import type { ComponentAdapter, DesignContractFixture } from '../types';
import { planComponentTests, storyVariantCase, variantCases } from './plan';
import {
  needsAttention,
  type ComponentContractRun,
  type ContractCase,
  type LibraryContractSummary,
} from './report';
import type {
  CaseAccessibility,
  CaseAccessibilityInput,
  ComponentContractTestInput,
  DesignContractData,
  DesignContractEngine,
} from './types';

const NOT_TESTED: Record<Exclude<LibraryContractSummary['kind'], 'tested'>, string> = {
  untested: 'untested (no design contract test configured on its adapter)',
  'no-contract': 'untested (no design contract)',
  external: 'renders in its own Storybook; not tested here',
};

const label = (options: string[]) => options.join(', ') || 'defaults';

function describe(component: string, variant: string[] | undefined, summaries: LibraryContractSummary[], engine: DesignContractEngine, verbose: boolean) {
  const lines = [variant ? `\n${component} (${label(variant)}):` : `\n${component}:`];
  for (const library of summaries) {
    if (library.kind !== 'tested') {
      lines.push(`  ${library.title}: ${NOT_TESTED[library.kind]}`);
      continue;
    }
    const conforming = library.cases.filter((item) => item.ok).length;
    lines.push(`  ${library.title}: ${library.cases.length} cases, ${conforming} conform, ${library.cases.length - conforming} need attention`);
    const findings = library.cases.flatMap((item) => item.findings.map((line) => `    ${item.fixture} (${label(item.options)}): ${line}`));
    const limit = verbose ? findings.length : 6;
    lines.push(...findings.slice(0, limit));
    if (findings.length > limit) lines.push(`    ${findings.length - limit} more finding lines; see the component's docs page or run npm run test:design-contracts -- --verbose.`);
  }
  return lines.join('\n');
}

function validateFixture(component: string, fixture: DesignContractFixture<unknown>, rows: ContractRow[]) {
  if (!fixture.name.trim()) throw new Error(`${component}: each fixture needs a name.`);
  const componentRows = rows.filter((row) => row.contract === component);
  const parts = new Set(componentRows.map((row) => row.part));
  for (const part of fixture.optionalParts ?? []) {
    if (!parts.has(part)) throw new Error(`${component} / ${fixture.name}: unknown optional part "${part}".`);
  }
  for (const rule of fixture.skip ?? []) {
    if (!rule.reason.trim()) throw new Error(`${component} / ${fixture.name}: each skip needs a reason.`);
    if (!componentRows.some((row) =>
      (!rule.part || rule.part === row.part)
      && (!rule.condition || rule.condition === row.condition)
      && (!rule.property || rule.property === row.property))) {
      throw new Error(`${component} / ${fixture.name}: skip does not match a contract row.`);
    }
  }
}

type Config = NonNullable<ComponentAdapter['designContractTest']>;

/** The modules both checks draw cases with, loaded only in the preview. */
async function drawingTools() {
  const [{ libraries, taggedLibraries }, { renderComponent }, { loadLibraryStylesheets }] = await Promise.all([
    import('../registry'),
    import('../componentStories'),
    import('../preview'),
  ]);
  return { libraries, taggedLibraries, renderComponent, loadLibraryStylesheets };
}

/**
 * Draws one case in a frame of its own, waits for its images, finds its target
 * and hands both to `use`, then removes it, whatever `use` does.
 */
async function drawCase<T>(
  renderComponent: Awaited<ReturnType<typeof drawingTools>>['renderComponent'],
  { adapter, config, props, container, background }: {
    adapter: ComponentAdapter;
    config: Config;
    props: unknown;
    container: HTMLElement;
    background?: string;
  },
  use: (frame: HTMLElement, target: Awaited<ReturnType<Config['target']>>) => Promise<T>,
): Promise<T> {
  const frame = document.createElement('div');
  container.append(frame);
  let cleanup: (() => void) | undefined;
  try {
    await config.prepare?.(frame);
    if (background) frame.style.backgroundColor = background;
    cleanup = renderComponent(adapter, props, frame);
    await Promise.all([...frame.querySelectorAll('img')].map((image) => image.decode()));
    return await use(frame, await config.target(frame));
  } finally {
    try {
      cleanup?.();
    } finally {
      frame.remove();
    }
  }
}

/**
 * Create the runner that associates an implementation's adapter fixtures with
 * contract data and a browser-checking engine supplied by the Storybook project.
 */
export function createDesignContractTestRunner(data: DesignContractData, engine: DesignContractEngine) {
  // A test run draws a component's every-combination story before its variant
  // stories, in the same page, so a variant story reuses the result of the case
  // it shows instead of driving its input again. A result whose states were
  // skipped, because another case checked them, isn't reused: the story shows
  // its own states.
  const earlier = new Map<string, DesignContractTestResult>();
  return async function runComponentContractTests({
    component,
    tags,
    container,
    library: selected,
    variant,
    fixture: onlyFixture,
  }: ComponentContractTestInput): Promise<ComponentContractRun | undefined> {
    const { libraries, taggedLibraries, renderComponent, loadLibraryStylesheets } = await drawingTools();
    const plan = planComponentTests(libraries, data.contracts, component, taggedLibraries(tags));
    if (!plan.length) return undefined;
    const contract = Object.hasOwn(data.contracts, component) ? data.contracts[component] : undefined;
    const scoped = variant && contract ? storyVariantCase(component, contract.variants, variant) : undefined;
    const scopedOptions = scoped && Object.entries(scoped).map(([axis, option]) => `${axis}.${option}`);
    const summaries: LibraryContractSummary[] = [];
    const cases: ContractCase[] = [];
    try {
      await document.fonts.ready;
      for (const item of plan) {
        const { library } = item;
        if (item.kind !== 'test') {
          summaries.push({ key: library.key, title: library.title, kind: item.kind });
          continue;
        }
        const { adapter, contract } = item;
        const config = adapter.designContractTest;
        if (!config?.fixtures?.length) throw new Error(`${library.key} / ${component}: no contract fixtures configured.`);
        await loadLibraryStylesheets(library.key);
        const names = new Set<string>();
        const tested: Extract<LibraryContractSummary, { kind: 'tested' }> = { key: library.key, title: library.title, kind: 'tested', cases: [] };
        const fixtures = onlyFixture ? config.fixtures.filter(({ name }) => name === onlyFixture) : config.fixtures;
        if (!fixtures.length) throw new Error(`${library.key} / ${component}: no fixture named "${onlyFixture}".`);
        for (const fixture of fixtures) {
          validateFixture(component, fixture, data.rows);
          if (names.has(fixture.name)) throw new Error(`${library.key} / ${component}: duplicate fixture "${fixture.name}".`);
          names.add(fixture.name);
          // The fixture's cases in this library share it: each set of state rows is driven once.
          const statesCheckedOn = new Map<string, string>();
          for (const variants of scoped ? [scoped] : variantCases(contract.variants)) {
            const options = Object.entries(variants).map(([axis, option]) => `${axis}.${option}`);
            try {
              const key = JSON.stringify([library.key, component, fixture.name, options]);
              const reusable = scoped ? earlier.get(key) : undefined;
              const result = reusable ?? await drawCase(renderComponent, { adapter, config, props: fixture.props(variants), container }, (_, target) => engine.compare(target, component, options, {
                optionalParts: fixture.optionalParts,
                skip: fixture.skip,
                implementation: { name: library.title, ...config.implementation },
                statesCheckedOn,
              }));
              if (!scoped && !result.entries.some((entry) => entry.checkedOn)) earlier.set(key, result);
              const dataErrors = result.entries.filter((entry) => entry.code === 'AZC008');
              if (dataErrors.length) throw new Error(engine.formatResult({ ...result, entries: dataErrors }).join('\n'));
              tested.cases.push({
                fixture: fixture.name,
                options,
                ok: result.ok,
                counts: result.counts,
                coverage: engine.describeCoverage(result),
                findings: result.ok ? [] : engine.formatResult(result),
                // A story scoped to one variant keeps every row, to show the contract with its results.
                entries: scoped || onlyFixture ? result.entries : result.entries.filter((entry) => entry.status !== 'passed' && entry.status !== 'skipped'),
              });
              cases.push({ library: library.key, component, fixture: fixture.name, options, result });
            } catch (error) {
              throw new Error(`Could not test ${library.title} / ${component} / ${fixture.name} (${label(options)}).`, { cause: error });
            }
          }
        }
        summaries.push(tested);
      }
    } finally {
      await loadLibraryStylesheets(selected);
    }
    return {
      report: {
        component,
        ...(scopedOptions ? { variant: scopedOptions } : {}),
        ...(onlyFixture ? { fixture: onlyFixture } : {}),
        needsAttention: needsAttention(summaries),
        libraries: summaries,
      },
      summary: describe(component, scopedOptions, summaries, engine, false),
      details: describe(component, scopedOptions, summaries, engine, true),
      cases,
    };
  };
}

/**
 * Create the check that draws each design contract case, in each library the
 * story lists, on the background its variant is for, and checks its default
 * state for accessibility. It's separate from the contract tests, so a story's
 * own accessibility result can include every case wherever it's viewed.
 */
export function createCaseAccessibilityCheck(data: DesignContractData, engine: DesignContractEngine) {
  return async function checkCaseAccessibility({
    component,
    tags,
    container,
    library: selected,
    a11y,
    surface,
  }: CaseAccessibilityInput): Promise<CaseAccessibility[]> {
    const check = engine.checkAccessibility;
    if (!check) return [];
    const { libraries, taggedLibraries, renderComponent, loadLibraryStylesheets } = await drawingTools();
    const plan = planComponentTests(libraries, data.contracts, component, taggedLibraries(tags));
    const results: CaseAccessibility[] = [];
    try {
      await document.fonts.ready;
      for (const item of plan) {
        if (item.kind !== 'test') continue;
        const { library, adapter, contract } = item;
        const config = adapter.designContractTest;
        if (!config?.fixtures?.length) continue;
        await loadLibraryStylesheets(library.key);
        for (const fixture of config.fixtures) {
          for (const variants of variantCases(contract.variants)) {
            const options = Object.entries(variants).map(([axis, option]) => `${axis}.${option}`);
            try {
              const violations = await drawCase(renderComponent, { adapter, config, props: fixture.props(variants), container, background: surface?.(variants) }, (frame) => check(frame, a11y));
              results.push({ library: library.title, fixture: fixture.name, options, violations });
            } catch (error) {
              throw new Error(`Could not check ${library.title} / ${component} / ${fixture.name} (${label(options)}) for accessibility.`, { cause: error });
            }
          }
        }
      }
    } finally {
      await loadLibraryStylesheets(selected);
    }
    return results;
  };
}
