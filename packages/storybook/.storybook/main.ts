import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import type { StorybookConfig } from '@storybook/react-vite';
import { readBuildInfo } from '@az-digital/storybook-addon-build-info/node';

const buildInfo = readBuildInfo(fileURLToPath(new URL('../../../', import.meta.url)));

const config: StorybookConfig = {
  stories: ['../stories/**/*.@(mdx|stories.@(ts|tsx|js|jsx|mjs))'],
  staticDirs: [{ from: '../../tokens/dist', to: '/tokens' }],

  addons: [
    getAbsolutePath("@storybook/addon-docs"),
    getAbsolutePath("@storybook/addon-mcp"),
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
        overrides: { html: { stylesheets: [] } },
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
    // Arizona Bootstrap compiled from its Sass source (arizona-bootstrap.scss).
    css: {
      ...viteConfig.css,
      postcss: {
        plugins: [{
          postcssPlugin: 'arizona-bootstrap-images',
          Declaration(declaration) {
            // Sass URL rebasing points to source paths, but the npm package
            // ships these images next to its compiled CSS instead.
            declaration.value = declaration.value.replace(
              /(?:\.\.\/)*node_modules\/arizona-bootstrap\/scss\/custom\/img\//g,
              fileURLToPath(new URL('../../../node_modules/arizona-bootstrap/dist/css/img/', import.meta.url)),
            );
          },
        }],
      },
      preprocessorOptions: {
        scss: {
          // Resolve Arizona Bootstrap's bare `bootstrap/scss/...` imports.
          loadPaths: [fileURLToPath(new URL('../../../node_modules', import.meta.url))],
          // Arizona Bootstrap's own deprecation warnings, such as @import.
          // Images referenced by its Sass are served from its released CSS.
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
