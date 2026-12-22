import type { StoryContext } from '@storybook/react-vite';
import { describe, expect, it, vi } from 'vitest';
import {
  createDesignContractHooks,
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

const violation = { id: 'color-contrast', impact: 'serious', help: 'Elements must meet minimum color contrast ratio thresholds', helpUrl: 'https://dequeuniversity.com/rules/axe/4.14/color-contrast', targets: ['button'] };
const inaccessibleRun: ComponentContractRun = {
  ...run,
  report: {
    component: 'button',
    needsAttention: false,
    libraries: [{
      key: 'web',
      title: 'Web Components',
      kind: 'tested',
      cases: [{ fixture: 'button', options: ['color.outline-white'], ok: true, counts: { passed: 1, failed: 0, unsupported: 0, unmapped: 0, blocked: 0, skipped: 0 }, coverage: '', findings: [], accessibility: [violation] }],
    }],
  },
};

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

  it('passes the story\'s accessibility settings and surfaces to the runner', async () => {
    const runTests = vi.fn(async () => run);
    const hooks = createDesignContractHooks(runTests, vi.fn(async () => {}));
    const surface = () => 'white';
    const story = context(vi.fn());
    story.parameters.a11y = { test: 'error', options: { runOnly: ['wcag2aa'] } };
    story.parameters.designContracts = { surface };
    await hooks.beforeEach(story);
    expect(runTests).toHaveBeenCalledWith(expect.objectContaining({
      accessibility: { a11y: story.parameters.a11y, surface },
    }));
  });

  it('leaves accessibility out when the story turns its check off', async () => {
    const runTests = vi.fn(async () => run);
    const hooks = createDesignContractHooks(runTests, vi.fn(async () => {}));
    const story = context(vi.fn());
    story.parameters.a11y = { test: 'off' };
    await hooks.beforeEach(story);
    expect(runTests).toHaveBeenCalledWith(expect.objectContaining({ accessibility: undefined }));
  });

  it('fails the story\'s accessibility report, added after it, when a case breaks a rule', async () => {
    const hooks = createDesignContractHooks(vi.fn(async () => inaccessibleRun), vi.fn(async () => {}));
    const { story, reports } = reportingContext();
    await hooks.beforeEach(story);
    await hooks.afterEach(story);
    story.reporting.addReport({ type: 'a11y', version: 1, status: 'passed', result: { violations: [] } });
    expect(reports.find(({ type }) => type === 'a11y')?.status).toBe('failed');
  });

  it('raises an accessibility report that\'s already there, to a warning for a todo story', async () => {
    const hooks = createDesignContractHooks(vi.fn(async () => inaccessibleRun), vi.fn(async () => {}));
    const { story, reports } = reportingContext();
    story.parameters.a11y = { test: 'todo' };
    story.reporting.addReport({ type: 'a11y', version: 1, status: 'passed', result: { violations: [] } });
    await hooks.beforeEach(story);
    await hooks.afterEach(story);
    expect(reports.find(({ type }) => type === 'a11y')?.status).toBe('warning');
  });

  it('leaves the accessibility report alone when every case passes', async () => {
    const hooks = createDesignContractHooks(vi.fn(async () => run), vi.fn(async () => {}));
    const { story, reports } = reportingContext();
    await hooks.beforeEach(story);
    await hooks.afterEach(story);
    story.reporting.addReport({ type: 'a11y', version: 1, status: 'passed', result: { violations: [] } });
    expect(reports.find(({ type }) => type === 'a11y')?.status).toBe('passed');
  });
});
