import type { StoryContext } from '@storybook/react-vite';
import type { LibrariesParameter } from '../types';
import { accessibilityViolationCount, DESIGN_CONTRACT_REPORT_TYPE, type ComponentContractRun } from './report';
import type { ComponentContractTestInput } from './types';

/**
 * `parameters.designContracts`: `test: 'off'` leaves a story's checks out;
 * `variant` tests only the contract variant the story shows.
 */
export type DesignContractsParameter = {
  test?: 'todo' | 'off';
  variant?: Record<string, string>;
  /**
   * Contract options with no story of their own, each with the reason, such as
   * `{ 'color.blue': "Not one of the Figma component's colors." }`.
   */
  noStory?: Record<string, string>;
  /** The background each variant is meant for, such as a CSS color, for its accessibility check. */
  surface?: (variant: Record<string, string>) => string | undefined;
};

type A11yParameter = { test?: 'error' | 'todo' | 'off'; disable?: boolean };
type StoryReport = { type: string; status: string; result?: unknown };

/** Whether the story checks accessibility, as Storybook's accessibility addon decides it. */
function checksAccessibility(context: StoryContext) {
  const a11y = context.parameters.a11y as A11yParameter | undefined;
  const manual = (context.globals.a11y as { manual?: boolean } | undefined)?.manual;
  return a11y?.disable !== true && a11y?.test !== 'off' && manual !== true;
}

const isStandaloneRun = () => {
  try {
    return import.meta.env.VITEST_STORYBOOK === 'false';
  } catch {
    return false;
  }
};

/**
 * Fold the cases' accessibility failures into the story's own accessibility
 * report, so its sidebar mark and the test run's counts include every variant
 * in every library. A command-line run fails the story, as the addon does.
 */
function reportAccessibility(context: StoryContext, report: ComponentContractRun['report']) {
  const count = accessibilityViolationCount(report);
  if (!count) return;
  const mode = (context.parameters.a11y as A11yParameter | undefined)?.test === 'todo' ? 'warning' : 'failed';
  const upgrade = (item: StoryReport) => {
    if (item.type === 'a11y' && item.status !== 'failed') item.status = mode;
  };
  const reporting = context.reporting as unknown as { reports: StoryReport[]; addReport: (item: StoryReport) => unknown };
  const existing = reporting.reports.find((item) => item.type === 'a11y');
  if (existing) {
    upgrade(existing);
  } else {
    // The accessibility addon's own check usually runs after this hook: raise
    // its report's status as it's added.
    const addReport = reporting.addReport.bind(reporting);
    reporting.addReport = (item) => {
      upgrade(item);
      return addReport(item);
    };
  }
  if (mode === 'failed' && isStandaloneRun()) {
    const lines = report.libraries.flatMap((library) => library.kind !== 'tested' ? [] : library.cases.flatMap((item) =>
      (item.accessibility ?? []).map((violation) =>
        `${library.title} / ${item.fixture} (${item.options.join(', ') || 'defaults'}): ${violation.id}: ${violation.help} (${violation.targets.join(', ')})`)));
    throw new Error(`The design contract fixtures break ${count} accessibility rules:\n${lines.join('\n')}`);
  }
}

/**
 * A variant story names its variant and sets the args that show it; check
 * they agree, so its panel never shows one variant's results beside another.
 * Only the props named like a contract axis, such as `color`, are compared.
 */
export function checkVariantArgs(context: Pick<StoryContext, 'id' | 'args' | 'parameters'>, variant: Record<string, string> | undefined) {
  const props = (context.parameters.azLibraries as LibrariesParameter | undefined)?.props;
  if (!variant || !props) return;
  const drawn = props(context.args) as Record<string, unknown> | undefined;
  for (const [axis, option] of Object.entries(variant)) {
    if (drawn && Object.hasOwn(drawn, axis) && drawn[axis] !== option) {
      throw new Error(`${context.id}: its variant has ${axis} "${option}", but its args draw ${axis} "${String(drawn[axis])}". Set args that show the variant.`);
    }
  }
}

export type ComponentContractTestRunner = (
  input: ComponentContractTestInput,
) => Promise<ComponentContractRun | undefined>;

function describeError(error: unknown) {
  const messages: string[] = [];
  for (let current = error; current && messages.length < 5; current = current instanceof Error ? current.cause : undefined) {
    messages.push(current instanceof Error ? current.message : String(current));
  }
  return messages.join('\n');
}

/**
 * Run contract measurements before Storybook pauses transitions, then attach
 * their report in `afterEach`, alongside other Storybook test reports.
 * Supply the repository's contract data and browser-checking engine through
 * `runComponentContractTests`; browsing Storybook never runs the checks.
 */
export function createDesignContractHooks(
  runComponentContractTests: ComponentContractTestRunner,
  reportRun: (run: ComponentContractRun, storyId: string) => Promise<void>,
) {
  type PendingResult = { run: ComponentContractRun } | { error: string; cause: unknown };
  const pending = new Map<string, PendingResult>();

  const beforeEach = async (context: StoryContext) => {
    if (import.meta.env.MODE !== 'test') return;
    const component = (context.parameters.azLibraries as LibrariesParameter | undefined)?.component;
    const parameter = context.parameters.designContracts as DesignContractsParameter | undefined;
    if (!component || parameter?.test === 'off') return;
    pending.delete(context.id);
    try {
      checkVariantArgs(context, parameter?.variant);
      const run = await runComponentContractTests({
        component,
        tags: context.tags,
        container: context.canvasElement,
        library: context.globals.library,
        variant: parameter?.variant,
        accessibility: checksAccessibility(context)
          ? { a11y: context.parameters.a11y, surface: parameter?.surface }
          : undefined,
      });
      if (run) pending.set(context.id, { run });
    } catch (error) {
      pending.set(context.id, { error: describeError(error), cause: error });
    }
  };

  const afterEach = async (context: StoryContext) => {
    const result = pending.get(context.id);
    pending.delete(context.id);
    if (!result) return;
    if ('error' in result) {
      context.reporting.addReport({
        type: DESIGN_CONTRACT_REPORT_TYPE,
        status: 'failed',
        result: { error: result.error },
      });
      throw result.cause;
    }
    context.reporting.addReport({
      type: DESIGN_CONTRACT_REPORT_TYPE,
      status: result.run.report.needsAttention ? 'warning' : 'passed',
      result: result.run.report,
    });
    await reportRun(result.run, context.id);
    reportAccessibility(context, result.run.report);
  };

  return { beforeEach, afterEach };
}
