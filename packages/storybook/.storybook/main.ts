import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import type { StorybookConfig } from '@storybook/react-vite';
import { defaultClientConditions } from 'vite';
import { readBuildInfo } from '@az-digital/storybook-addon-build-info/node';

const buildInfo = readBuildInfo(fileURLToPath(new URL('../../../', import.meta.url)));

const config: StorybookConfig = {
  stories: ['../stories/**/*.@(mdx|stories.@(ts|tsx|js|jsx|mjs))'],
  staticDirs: [{ from: '../../tokens/dist', to: '/tokens' }],

  addons: [
    getAbsolutePath("@storybook/addon-docs"),
    getAbsolutePath("@storybook/addon-mcp"),
    // Accessibility panel and axe checks. Register it before the Library addon:
    // Storybook runs `afterEach` hooks in reverse order, so the Library addon's
    // check that the component has finished drawing then runs before axe does.
    getAbsolutePath("@storybook/addon-a11y"),
    {
      name: getAbsolutePath("@az-digital/storybook-addon-build-info"),
      options: { buildInfo },
    },
    {
      // Token doc blocks and the Tokens tab, driven by our Style Dictionary config.
      name: getAbsolutePath("@az-digital/storybook-addon-tokens"),
      options: {
        styleDictionary: "../../tokens/style-dictionary.config.mjs",
        repositoryUrl: buildInfo.sourceRef
          ? `${buildInfo.repositoryUrl}/blob/${encodeURIComponent(buildInfo.sourceRef)}/`
          : undefined,
      },
    },
    {
      // The Library toolbar: switches which component library the stories render
      // with. Libraries register themselves with an azDesign.library manifest in
      // their package.json; these options are only this Storybook's choices.
      name: getAbsolutePath("@az-digital/storybook-addon-libraries"),
      options: {
        order: ["html", "web"],
        default: "html",
      },
    },
    getAbsolutePath("@storybook/addon-vitest")
  ],

  framework: {
    name: getAbsolutePath("@storybook/react-vite"),
    options: {},
  },

  viteFinal: async (viteConfig) => ({
    ...viteConfig,
    resolve: {
      ...viteConfig.resolve,
      // Read @az-digital/components-web's TypeScript source rather than its
      // build, so stories and tests follow the source without rebuilding.
      conditions: ['az-source', ...(viteConfig.resolve?.conditions ?? defaultClientConditions)],
      alias: {
        ...viteConfig.resolve?.alias,
        // stable path to packages/tokens, independent of story folder depth
        '@tokens': fileURLToPath(new URL('../../tokens', import.meta.url)),
        // stable path to packages/contracts, for docs pages that read a component's contract
        '@contracts': fileURLToPath(new URL('../../contracts', import.meta.url)),
      },
    },
    build: {
      ...viteConfig.build,
      assetsInlineLimit: 0,
    },
    // Arizona Bootstrap's Sass is loaded only when its library is selected.
    css: {
      ...viteConfig.css,
      preprocessorOptions: {
        scss: {
          // Resolve Arizona Bootstrap's bare `bootstrap/scss/...` imports.
          loadPaths: [fileURLToPath(new URL('../../../node_modules', import.meta.url))],
          // Arizona Bootstrap's own deprecation warnings, such as @import.
          // Its background images (url("img/...")) stay unresolved: the
          // package ships them only beside its released CSS, not its Sass.
          quietDeps: true,
          silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'if-function'],
        },
      },
    },
  })
};

export default config;

function getAbsolutePath(value: string): string {
  return dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));
}
