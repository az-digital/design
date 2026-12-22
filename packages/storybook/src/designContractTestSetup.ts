import type { StoryContext } from '@storybook/react-vite';

// The contract tests run only in a test run; each case's accessibility check
// also runs while browsing, alongside the story's own (see the hooks).
export async function designContractBeforeEach(context: StoryContext) {
  const { runDesignContractBeforeEach } = await import('./designContractTestRunner');
  await runDesignContractBeforeEach(context);
}

export async function designContractAfterEach(context: StoryContext) {
  const { runDesignContractAfterEach } = await import('./designContractTestRunner');
  await runDesignContractAfterEach(context);
}
