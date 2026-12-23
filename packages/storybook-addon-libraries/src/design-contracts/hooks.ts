import type { StoryContext } from '@storybook/react-vite';
import type { LibrariesParameter } from '../types';
import { DESIGN_CONTRACT_REPORT_TYPE, type ComponentContractRun } from './report';
import type { AccessibilityViolation, CaseAccessibility, CaseAccessibilityInput, ComponentContractTestInput } from './types';

/**
 * `parameters.designContracts`: `test: 'off'` leaves a story's checks out;
 * `variant` tests only the contract variant the story shows.
 */
export type DesignContractsParameter = {
  test?: 'todo' | 'off';
  variant?: Record<string, string>;
  /** Test only this fixture, the form of the component the story shows, such as `with header and footer`. */
  fixture?: string;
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

const caseLabel = (item: CaseAccessibility) => `${item.library}, ${item.fixture} (${item.options.join(', ') || 'defaults'})`;

/**
 * Merge the cases' violations into an accessibility report's axe results, one
 * entry per rule, each element labeled with its library and case.
 */
export function mergeCaseViolations(result: { violations?: AccessibilityViolation[] } | undefined, cases: CaseAccessibility[]) {
  if (!result || typeof result !== 'object' || 'error' in result) return;
  const violations = (result.violations ??= []);
  for (const item of cases) {
    for (const violation of item.violations) {
      // The Accessibility panel shows each element's HTML, so name the case there too.
      const nodes = violation.nodes.map((node) => ({
        ...node,
        html: `<!-- ${caseLabel(item)} -->\n${node.html}`,
        failureSummary: `${caseLabel(item)}: ${node.failureSummary ?? violation.help}`,
      }));
      const existing = violations.find(({ id }) => id === violation.id);
      if (existing) existing.nodes.push(...nodes);
      else violations.push({ ...violation, nodes });
    }
  }
}

/**
 * Put the cases' violations in the story's own accessibility report, which the
 * Accessibility panel shows and the sidebar mark comes from. The accessibility
 * addon adds that report after this hook, so merge as it's added. A
 * command-line run fails the story, as the addon does.
 */
type StoryReporting = { reports: StoryReport[]; addReport: (item: StoryReport) => unknown };

/**
 * Storybook's story reporting, which isn't a public API: the Accessibility panel
 * shows the case results only by adding them to the story's a11y report there.
 * Fail clearly if a Storybook release changes it, rather than dropping them.
 */
export function storyReporting(context: Pick<StoryContext, 'reporting'>): StoryReporting {
  const reporting = context.reporting as unknown as Partial<StoryReporting> | undefined;
  if (!Array.isArray(reporting?.reports) || typeof reporting.addReport !== 'function') {
    throw new Error("Storybook's story reporting has changed: the design contract cases' accessibility results can't be added to the Accessibility panel. Update reportAccessibility in @az-digital/storybook-addon-libraries for this Storybook release.");
  }
  return reporting as StoryReporting;
}

function reportAccessibility(context: StoryContext, cases: CaseAccessibility[]) {
  // Checked on every run, not only when a case fails, so a change shows at once.
  const reporting = storyReporting(context);
  const failing = cases.filter((item) => item.violations.length);
  if (!failing.length) return;
  const mode = (context.parameters.a11y as A11yParameter | undefined)?.test === 'todo' ? 'warning' : 'failed';
  const merge = (item: StoryReport) => {
    if (item.type !== 'a11y') return;
    mergeCaseViolations(item.result as { violations?: AccessibilityViolation[] }, failing);
    if (item.status !== 'failed') item.status = mode;
  };
  const existing = reporting.reports.find((item) => item.type === 'a11y');
  if (existing) {
    merge(existing);
  } else {
    const addReport = reporting.addReport.bind(reporting);
    reporting.addReport = (item) => {
      merge(item);
      return addReport(item);
    };
  }
  if (mode === 'failed' && isStandaloneRun()) {
    const lines = failing.flatMap((item) => item.violations.map((violation) =>
      `${caseLabel(item)}: ${violation.id}: ${violation.help}`));
    throw new Error(`The design contract cases break accessibility rules:\n${lines.join('\n')}`);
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

export type CaseAccessibilityCheck = (input: CaseAccessibilityInput) => Promise<CaseAccessibility[]>;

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
 * `runComponentContractTests`; browsing Storybook never runs the contract
 * tests. In a test run of a story that tests every combination,
 * `checkCaseAccessibility` checks each case for accessibility and adds its
 * results to the story's own accessibility check.
 */
export function createDesignContractHooks(
  runComponentContractTests: ComponentContractTestRunner,
  reportRun: (run: ComponentContractRun, storyId: string) => Promise<void>,
  checkCaseAccessibility?: CaseAccessibilityCheck,
) {
  type PendingResult = { run: ComponentContractRun } | { error: string; cause: unknown };
  const pending = new Map<string, PendingResult>();

  const beforeEach = async (context: StoryContext) => {
    const component = (context.parameters.azLibraries as LibrariesParameter | undefined)?.component;
    const parameter = context.parameters.designContracts as DesignContractsParameter | undefined;
    if (!component || import.meta.env.MODE !== 'test' || parameter?.test === 'off') return;
    pending.delete(context.id);
    try {
      checkVariantArgs(context, parameter?.variant);
      const run = await runComponentContractTests({
        component,
        tags: context.tags,
        container: context.canvasElement,
        library: context.globals.library,
        variant: parameter?.variant,
        fixture: parameter?.fixture,
      });
      if (run) pending.set(context.id, { run });
    } catch (error) {
      pending.set(context.id, { error: describeError(error), cause: error });
    }
  };

  /** Attach the contract tests' report, from a test run's beforeEach. */
  const reportContractTests = async (context: StoryContext) => {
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
  };

  const afterEach = async (context: StoryContext) => {
    await reportContractTests(context);
    // Every case's accessibility is checked only in a test run of the story
    // that tests every combination (one without a `variant` or `fixture`, such as Default),
    // after it has drawn: axe skips a canvas that isn't shown yet. A story
    // you browse, or a variant story, has only its own canvas checked.
    const component = (context.parameters.azLibraries as LibrariesParameter | undefined)?.component;
    const parameter = context.parameters.designContracts as DesignContractsParameter | undefined;
    if (
      component && checkCaseAccessibility && checksAccessibility(context)
      && import.meta.env.MODE === 'test' && !parameter?.variant && !parameter?.fixture && parameter?.test !== 'off'
    ) {
      reportAccessibility(context, await checkCaseAccessibility({
        component,
        tags: context.tags,
        container: context.canvasElement,
        library: context.globals.library,
        a11y: context.parameters.a11y,
        surface: parameter?.surface,
      }));
    }
  };

  return { beforeEach, afterEach };
}
