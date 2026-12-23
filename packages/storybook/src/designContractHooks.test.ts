import type { StoryContext } from '@storybook/react-vite';
import { describe, expect, it, vi } from 'vitest';
import {
  createDesignContractHooks,
  mergeCaseViolations,
  type CaseAccessibility,
  type ComponentContractRun,
} from '@az-digital/storybook-addon-libraries/design-contracts';

const run: ComponentContractRun = {
  report: { component: 'button', needsAttention: false, libraries: [] },
  summary: 'button: conforming',
  details: 'button: conforming',
  cases: [],
};

function context(addReport: (report: unknown) => void): StoryContext {
  return {
    id: 'button--default',
    parameters: { azLibraries: { component: 'button' } },
    globals: { library: 'html' },
    tags: ['lib:html'],
    canvasElement: {},
    reporting: { reports: [], addReport },
  } as unknown as StoryContext;
}

type Report = { type: string; status: string };

/** A story whose reports are kept, like Storybook's reporter. */
function reportingContext() {
  const reports: Report[] = [];
  const story = context((report) => { reports.push(report as Report); });
  (story.reporting as unknown as { reports: Report[] }).reports = reports;
  return { story, reports };
}

const violation = {
  id: 'color-contrast',
  impact: 'serious',
  help: 'Elements must meet minimum color contrast ratio thresholds',
  helpUrl: 'https://dequeuniversity.com/rules/axe/4.14/color-contrast',
  nodes: [{ html: '<button class="btn">Label</button>', target: ['button'], failureSummary: 'Fix: contrast is 2.1:1' }],
};
const inaccessible: CaseAccessibility[] = [{ library: 'Web Components', fixture: 'button', options: ['color.outline-white'], violations: [violation] }];
const accessible: CaseAccessibility[] = [{ library: 'Web Components', fixture: 'button', options: ['color.red'], violations: [] }];
const a11yReport = () => ({ type: 'a11y', version: 1, status: 'passed' as const, result: { violations: [] as unknown[] } });

describe('design contract lifecycle hooks', () => {
  it('runs measurements beforeEach and attaches the report afterEach', async () => {
    const calls: string[] = [];
    const addReport = vi.fn(() => {
      calls.push('attach');
    });
    const runTests = vi.fn(async () => {
      calls.push('measure');
      return run;
    });
    const reportRun = vi.fn(async () => {
      calls.push('report');
    });
    const hooks = createDesignContractHooks(runTests, reportRun);
    const story = context(addReport);

    await hooks.beforeEach(story);
    expect(calls).toEqual(['measure']);

    await hooks.afterEach(story);
    expect(calls).toEqual(['measure', 'attach', 'report']);
    expect(addReport).toHaveBeenCalledWith(expect.objectContaining({
      status: 'passed',
      result: run.report,
    }));
    expect(reportRun).toHaveBeenCalledWith(run, 'button--default');
  });

  it('passes a story\'s variant to the runner', async () => {
    const runTests = vi.fn(async () => run);
    const hooks = createDesignContractHooks(runTests, vi.fn(async () => {}));
    const story = context(vi.fn());
    story.parameters.designContracts = { variant: { color: 'outline-white' } };
    await hooks.beforeEach(story);
    expect(runTests).toHaveBeenCalledWith(expect.objectContaining({ variant: { color: 'outline-white' } }));
  });

  it('checks each case for accessibility after the story draws, with its settings and surfaces', async () => {
    const check = vi.fn(async () => accessible);
    const hooks = createDesignContractHooks(vi.fn(async () => run), vi.fn(async () => {}), check);
    const surface = () => 'white';
    const story = context(vi.fn());
    story.parameters.a11y = { test: 'error', options: { runOnly: ['wcag2aa'] } };
    story.parameters.designContracts = { surface };
    await hooks.beforeEach(story);
    expect(check).not.toHaveBeenCalled();
    await hooks.afterEach(story);
    expect(check).toHaveBeenCalledWith(expect.objectContaining({ a11y: story.parameters.a11y, surface }));
  });

  it('leaves a variant or form story to its own canvas check', async () => {
    const check = vi.fn(async () => accessible);
    const hooks = createDesignContractHooks(vi.fn(async () => run), vi.fn(async () => {}), check);
    const variant = context(vi.fn());
    variant.parameters.designContracts = { variant: { color: 'red' } };
    await hooks.afterEach(variant);
    const form = context(vi.fn());
    form.parameters.designContracts = { fixture: 'with header and footer' };
    await hooks.afterEach(form);
    expect(check).not.toHaveBeenCalled();
  });

  it('passes a form story\'s fixture to the contract tests', async () => {
    const runTests = vi.fn(async () => run);
    const hooks = createDesignContractHooks(runTests, vi.fn(async () => {}));
    const story = context(vi.fn());
    story.parameters.designContracts = { fixture: 'with header and footer' };
    await hooks.beforeEach(story);
    expect(runTests).toHaveBeenCalledWith(expect.objectContaining({ fixture: 'with header and footer' }));
  });

  it('skips the cases when the story turns its accessibility check off', async () => {
    const check = vi.fn(async () => accessible);
    const hooks = createDesignContractHooks(vi.fn(async () => run), vi.fn(async () => {}), check);
    const off = context(vi.fn());
    off.parameters.a11y = { test: 'off' };
    await hooks.afterEach(off);
    expect(check).not.toHaveBeenCalled();
  });

  it('adds the cases\' violations to the story\'s accessibility report, added after it, and fails it', async () => {
    const hooks = createDesignContractHooks(vi.fn(async () => run), vi.fn(async () => {}), vi.fn(async () => inaccessible));
    const { story, reports } = reportingContext();
    await hooks.beforeEach(story);
    await hooks.afterEach(story);
    story.reporting.addReport(a11yReport());
    const report = reports.find(({ type }) => type === 'a11y') as unknown as ReturnType<typeof a11yReport>;
    expect(report.status).toBe('failed');
    expect(report.result.violations).toEqual([expect.objectContaining({
      id: 'color-contrast',
      nodes: [expect.objectContaining({
        html: '<!-- Web Components, button (color.outline-white) -->\n<button class="btn">Label</button>',
        failureSummary: 'Web Components, button (color.outline-white): Fix: contrast is 2.1:1',
      })],
    })]);
  });

  it('adds to an accessibility report that\'s already there, as a warning for a todo story', async () => {
    const hooks = createDesignContractHooks(vi.fn(async () => run), vi.fn(async () => {}), vi.fn(async () => inaccessible));
    const { story, reports } = reportingContext();
    story.parameters.a11y = { test: 'todo' };
    story.reporting.addReport(a11yReport());
    await hooks.beforeEach(story);
    await hooks.afterEach(story);
    expect(reports.find(({ type }) => type === 'a11y')?.status).toBe('warning');
  });

  it('leaves the accessibility report alone when every case passes', async () => {
    const hooks = createDesignContractHooks(vi.fn(async () => run), vi.fn(async () => {}), vi.fn(async () => accessible));
    const { story, reports } = reportingContext();
    await hooks.beforeEach(story);
    await hooks.afterEach(story);
    story.reporting.addReport(a11yReport());
    expect(reports.find(({ type }) => type === 'a11y')?.status).toBe('passed');
  });

  it('fails clearly if Storybook\'s story reporting changes, even when every case passes', async () => {
    const hooks = createDesignContractHooks(vi.fn(async () => run), vi.fn(async () => {}), vi.fn(async () => accessible));
    const story = { ...context(() => {}), reporting: { addReport: () => {} } } as unknown as StoryContext;
    await hooks.beforeEach(story);
    await expect(hooks.afterEach(story)).rejects.toThrow("Storybook's story reporting has changed");
  });
});

describe('merging case violations', () => {
  it('adds a case\'s elements to a rule the story already breaks', () => {
    const result = { violations: [{ ...violation, nodes: [{ html: '<a>', target: ['a'] }] }] };
    mergeCaseViolations(result, inaccessible);
    expect(result.violations).toHaveLength(1);
    expect(result.violations[0].nodes).toHaveLength(2);
  });

  it('leaves an errored result alone', () => {
    const result = { error: 'axe failed' } as unknown as { violations?: [] };
    mergeCaseViolations(result, inaccessible);
    expect(result).toEqual({ error: 'axe failed' });
  });
});
