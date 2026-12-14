// Lets Node load story files. The library addon's entry loads Storybook's docs
// blocks, which need a browser; story files only use its componentStories, and
// reactExamples only reads the parameter that sets. Use it as a vi.mock factory:
//
//   vi.mock('@az-digital/storybook-addon-libraries', async () => (await import('./storyModulesInNode')).libraryAddon);
export const libraryAddon = {
  componentStories: (component: string, { props, parameters = {} }: { props: unknown; parameters?: object }) => ({
    parameters: { ...parameters, azLibraries: { component, props } },
  }),
};
