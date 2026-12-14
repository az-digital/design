// The React Bootstrap library's "Show code" examples, one per story, made the way
// the Code panel makes them: the story's args, through its componentStories `props`
// mapping, into the React adapter's `source`. Read by the server component checks
// (reactServerComponents.test.ts) and by the Next.js fixture's page generator.
import type { ComponentAdapter } from '@az-digital/storybook-addon-libraries';
import reactLibrary from './reactLibrary';

type StoryModule = Record<string, unknown> & {
  default: { title?: string; tags?: string[]; args?: Record<string, unknown>; parameters?: Record<string, unknown> };
};
type StoryExport = { args?: Record<string, unknown> };

export type ReactExample = {
  /** The story file, relative to `packages/storybook/stories`. */
  file: string;
  /** The story's title and export name, such as `Primary/Components/Buttons/Button` and `Default`. */
  title: string;
  story: string;
  /** The component's contract id, such as `button`. */
  component: string;
  /** The code "Show code" displays for the story. */
  source: string;
};

const sources = import.meta.glob<string>('../stories/**/*.stories.tsx', { eager: true, query: '?raw', import: 'default' });
const loaders = import.meta.glob<StoryModule>('../stories/**/*.stories.tsx');

export async function reactExamples(): Promise<ReactExample[]> {
  const adapters = reactLibrary.components as Record<string, ComponentAdapter<unknown>>;
  // Only story files that list the React library; the others needn't load.
  const modules = await Promise.all(
    Object.keys(sources)
      .filter((path) => sources[path].includes("'lib:react'"))
      .map(async (path) => [path, await loaders[path]()] as const),
  );
  return modules.flatMap(([path, module]) => {
    const meta = module.default;
    const parameter = meta.parameters?.azLibraries as { component: string; props: (args: unknown) => unknown } | undefined;
    if (!parameter || !meta.tags?.includes('lib:react')) return [];
    const adapter = adapters[parameter.component];
    if (!adapter?.source) return [];
    // Every story, including one with its own render: the Code panel makes its
    // Show code from the args all the same.
    return Object.entries(module)
      .filter(([name, story]) => name !== 'default' && typeof story === 'object' && story !== null)
      .map(([name, story]) => {
        const args = { ...meta.args, ...(story as StoryExport).args };
        return {
          file: path.replace('../stories/', ''),
          title: meta.title ?? path,
          story: name,
          component: parameter.component,
          source: adapter.source!(parameter.props(args)),
        };
      });
  });
}
