# @az-digital/storybook-addon-libraries

One set of component stories, rendered by whichever component library a reviewer picks.

The design system has component libraries, including Arizona Bootstrap markup and preview Web Components. This addon provides their Storybook registration, rendering interface, and story-associated design contract test UI. A library joins Storybook by describing itself in its own `package.json` and exporting an adapter; stories describe each component once and need not branch on the library.

## What you get

- **Library toolbar.** A menu that switches every component story between the registered libraries. The choice is a global, so it's kept in the URL (`?globals=library:web`) and shared links open on the same library. The menu says which libraries the current component doesn't have and labels `preview` libraries.
- **Code panel source.** The **Code** panel and docs **Show code** show the selected library's real usage for the current controls, not the story's JSX.
- **Placeholders.** Selecting a library a component doesn't have shows a placeholder with a link to contribute it, instead of breaking.
- **Stylesheets.** Each library's stylesheets load across the entire preview while it's selected, including docs pages without stories.
- **Sidebar filtering.** Each component story carries a `lib:<key>` tag per library, so Storybook's built-in tag filter can show one library's components.
- **Design contract tests.** A library's adapter can test each component against its design contract, in every variant, with results in a **Design contracts** panel and the sidebar. See [Design contract tests](#design-contract-tests).
- **Variant and form stories.** `variantStory` makes a story for one contract option, so reviewers can open it and see only its results.
- **Accessibility in every variant.** A design contract test also checks each variant it draws with axe-core, in every library, on the background it's meant for.

## Add a library

A library is any package, in this workspace or a dependency of the Storybook project, whose `package.json` has an `azDesign.library` manifest. Storybook finds it on startup; there's nothing to register by hand. (Restart Storybook after adding a package.)

### 1. Manifest

```json
{
  "name": "@az-digital/components-html",
  "exports": {
    ".": "./src/index.ts",
    "./storybook": "./storybook/adapter.ts"
  },
  "azDesign": {
    "library": {
      "key": "html",
      "title": "Arizona Bootstrap",
      "status": "supported",
      "codeLanguage": "html",
      "readme": "./README.md",
      "stylesheets": [],
      "adapter": "./storybook"
    }
  }
}
```

<table>
  <thead>
    <tr><th>Field</th><th>Required</th><th>Meaning</th></tr>
  </thead>
  <tbody>
    <tr><td><code>key</code></td><td>Yes</td><td>Short id for the global and tags: lowercase letters, digits and hyphens.</td></tr>
    <tr><td><code>title</code></td><td>Yes</td><td>Name shown in the toolbar.</td></tr>
    <tr><td><code>status</code></td><td>Yes</td><td><code>preview</code> until the library is verified on its target platform, then <code>supported</code>.</td></tr>
    <tr><td><code>codeLanguage</code></td><td>Yes</td><td>Language of the code the adapter's <code>source</code> returns, such as <code>html</code>, <code>jsx</code> or <code>twig</code>.</td></tr>
    <tr><td><code>readme</code></td><td>Yes</td><td>The library's README, relative to <code>package.json</code>, with the standard sections below. The Components Overview shows it.</td></tr>
    <tr><td><code>stylesheets</code></td><td>No</td><td>Stylesheets the library needs: absolute URLs, or paths relative to <code>package.json</code>. A stylesheet the page already loads isn't added twice.</td></tr>
    <tr><td><code>adapter</code></td><td>One of these</td><td>The subpath export of the library's Storybook adapter, such as <code>./storybook</code>.</td></tr>
    <tr><td><code>ref</code></td><td>One of these</td><td>The URL of a Storybook rendered by the library's own platform, for a library that can't render in this one. The toolbar still lists it, and its placeholder links there.</td></tr>
  </tbody>
</table>

[`library.schema.json`](./library.schema.json) is the JSON Schema for the manifest. Storybook refuses to start with an invalid manifest or two libraries sharing a key, including keys changed by `overrides`. A manifest saved with an error while Storybook runs is logged, and the last valid libraries stay until it's fixed.

The field is `azDesign`, not `storybook`, because Storybook Composition already uses `storybook` in `package.json`. The manifest doesn't list components: the adapter does.

### 2. Adapter

The adapter is the library's `./storybook` export. For each component, keyed by its contract id, it says how to draw it and what code a site would write:

```ts
import type { LibraryAdapter } from '@az-digital/storybook-addon-libraries';
import { defineAzButton } from '../src/az-button';
import { renderAzButton } from '../src/markup';

export default {
  components: {
    button: {
      render: (props) => {
        defineAzButton();
        return renderAzButton(props);
      },
      source: (props) => renderAzButton(props),
    },
  },
} satisfies LibraryAdapter;
```

- `render(props, container)` returns an HTML string or a DOM node for the addon to insert, or mounts into `container` itself (for a framework with its own renderer, such as React) and returns a cleanup function that unmounts it; the addon calls it before clearing the container. Adapters return DOM, not React elements, so each library renders as itself.
- `source(props)` returns the code a site would write for those props. Make it the same output `render` draws wherever the platform allows.
- `props` are the component's **shared props**, the same for every library and named after its contract (`{ label, color: 'outline-red', size: 'large' }`). The adapter translates them into the library's own API, for example attributes for a custom element.

Keep the adapter importable in Node: register custom elements inside `render`, not at the module's top level.

### 3. README

Every library's README has the standard sections: **What it is / Best for**, **Install / use**, **How it consumes design tokens**, **Contribute to it** and **Verification**. Write it for someone who has the package, not necessarily this repository: use package-relative paths or stable links, and identify any source-checkout-only commands. The Components Overview renders these READMEs.

## Write a component's stories

Spread `componentStories` into the story file's meta, give it the component's contract id and a function from the story's args to the shared props, and list the libraries the component has as `lib:*` tags:

```tsx
import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentStories } from '@az-digital/storybook-addon-libraries';

const meta = {
  title: 'Primary/Components/Buttons/Button',
  tags: ['lib:html', 'lib:web'],
  ...componentStories('button', {
    props: (args: ButtonArgs) => ({ label: args.Label, color: toContractColor(args), size: toContractSize(args) }),
  }),
  args: { /* … */ },
  argTypes: { /* the shared controls, defined once */ },
} satisfies Meta<ButtonArgs>;
```

- Keep the meta an object literal with literal `title` and `tags`: Storybook reads them from the file without running it.
- Controls can follow Figma's properties; the `props` function translates them into the contract's names once, for every library.
- Decorators are fine (for example a background the component is designed for): the Code panel's source comes from the adapter, not from rendering the story.
- `componentStories` turns on the **Code** panel. On an MDX page, `<Canvas sourceState="hidden">` gives reviewers a **Show code** button that follows the toolbar.
- Pass any other parameters (say a Figma design link) through `componentStories`' `parameters` option — it merges them with its own, including nested `docs`. A meta-level `parameters` after the spread would replace the helper's and hide the Code panel.

## Design contract tests

A library's adapter can also give each component a design contract test: a browser check that draws the component in every combination of its contract's variants and compares what it draws with the contract. The fixtures and the mapping from contract parts to rendered elements stay with the library, not in the shared contract.

### Configure a test

Add `designContractTest` to the component in the adapter, beside `render` and `source`:

```ts
import type { DesignContractTest } from '@az-digital/storybook-addon-libraries';
import type { ButtonProps } from '../src';

const buttonTest: DesignContractTest<ButtonProps> = {
  fixtures: [{
    name: 'button',
    props: (variants) => ({ label: 'Label', ...variants }),
  }],
  target: (container) => {
    const button = container.querySelector('button');
    if (!button) throw new Error('The button fixture did not render a button.');
    return { parts: { root: button, label: button } };
  },
};

// In the adapter's components.button: designContractTest: buttonTest
```

- Each fixture names a form of the component and supplies its shared props from the contract's variant options. The test tries each axis left out as well as every option, so the real default is tested too. Translate the options to the library's API in `props` when their names differ.
- `target` finds the rendered elements. Map `root` and every applicable contract part; use `focus`, `hover` or `press` when the interaction target differs from `root`. It can be async, for example to wait for a custom element and map elements inside its shadow root.
- `prepare(container)` sets up any containing layout the component needs, and `implementation: { name, file }` says where to fix findings. A fixture can declare `optionalParts`, and narrow `skip` rules with reasons.
- Missing required parts, unsupported properties and unreachable states are reported, not counted as passes.

A story tests the libraries its `lib:*` tags name, or every registered library when it has none. A library's component with no `designContractTest` is reported as **untested**; components with no contract, and libraries with a `ref`, are reported too. Components a library doesn't have aren't.

### Run the tests

A Storybook project supplies its contract data and browser-checking engine to `createDesignContractTestRunner`, and registers the `beforeEach` and `afterEach` hooks it returns in its preview annotations. The tests run only in a test run, such as Storybook's testing widget or Vitest, not while browsing. The hooks measure before Storybook pauses transitions and attach the result to the story in `afterEach`.

To keep a test of every combination quick, each form's cases in a library check their hover, press and focus rows once for each different set of those rows and the resting values they change. A Button size doesn't change its states or its resting colors, so the states of Red are driven for one size, and the other sizes list those rows as skipped, checked on that case.

Drift and missing coverage are reported without failing the story; a broken test setup fails it. A library's `preview` or `supported` status describes the library, not its test results. The [testing library guide](https://github.com/az-digital/design/tree/main/packages/design-contract-testing) explains the result codes and coverage.

### Stories for one variant or form

A component's Default story tests every combination. To let reviewers open one option or form and see just its results, give it a story of its own:

- **One variant:** `variantStory(variant, args)` sets `parameters.designContracts.variant`, with one option per contract axis, and the args that show it in the controls. A test run fails the story if its args draw a different option for an axis the component's props share, such as `color`.

  ```tsx
  export const OutlineRed = variantStory<ButtonArgs>({ color: 'outline-red' }, { Style: 'Outline' });
  ```

- **One form:** set `parameters.designContracts.fixture` to the fixture's name, such as `'with header and footer'`.

In a test run, a variant story reuses the result the Default story found for the same case, instead of drawing it again. When that case's states were skipped because another case checked them, the variant story draws it and checks its own states.

### Read the results

The **Design contracts** panel shows the selected library's results for the open story, and the story's sidebar status follows the same library. Switch the library to see another implementation. The panel keeps the last finished run's results until the next run finishes, in the browser's local storage, so they show again after a reload or a Storybook restart.

- **Default, or any story that tests every combination:** the cases are grouped in **Findings**, **Conforming** and **Incomplete** tabs. Counts are cases, not checks. A case with both failed and incomplete checks is in both tabs; deliberately skipped checks make a case incomplete only if every check was skipped or none was reported. Findings and incomplete checks are listed by variant, state, property, expected value and drawn value; expand a row for the full finding and suggested fix. The tab's badge counts the nonconforming cases.
- **A variant or form story:** the panel lists that case's contract rows by part, state, property and value, each with its result and drawn value. Rows that fail or can't be checked show what was found and the suggested fix, and the badge counts them. **Open the full contract** opens the component's docs page.

The badge shows one when the selected library has no test or the component has no contract. With `@az-digital/storybook-addon-tokens` installed, token values show as its token pills, with their details and color swatches; without it, as plain token names.

### Published results

A static Storybook has no test runs, so the panel loads published results from `design-contract-results.json` beside `index.html`: `{ "version": 1, "stories": { "<story-id>": <ComponentContractReport> } }`. It labels them as published, and reports a missing or invalid file instead of treating it as a pass.

### Accessibility of every variant

In a test run of a story that tests every combination, each case is also drawn in its default state and checked with axe-core, in every library the story tests, with the story's `a11y` parameter; `a11y: { test: 'off' }` skips it. Set `parameters.designContracts.surface` to a function from a case's variant to the CSS background it's meant for, so contrast is measured on it:

```ts
surface: ({ color }) => (color === 'outline-white' ? 'var(--az-color-brand-red)' : undefined),
```

A broken rule is added to the story's own accessibility result. Each element's HTML starts with a comment naming its library and case, and the story is marked in the sidebar, as a warning for `a11y: { test: 'todo' }`. A command-line run fails the story. Browsing a story, and a variant or form story, checks only what's on the canvas.

## Accessibility in every library

A story's own accessibility check, such as `@storybook/addon-a11y`'s, sees only the library the story is drawn with: the toolbar's, or in a test run the default. A component is checked in each library it lists when that library's adapter has a design contract test for it (see [Accessibility of every variant](#accessibility-of-every-variant)), or when the story file has a story pinned to that library. Pin a story with `globals` at the story level, and keep it out of the sidebar and docs:

```tsx
export const ArizonaBootstrap: Story = { tags: ['!dev', '!autodocs'], globals: { library: 'html' } };
```

The library toolbar is disabled for a pinned story.

This addon also adds an `afterEach` hook, which runs before the accessibility check as long as `@storybook/addon-a11y` is listed before this addon in `main.ts` (Storybook runs `afterEach` hooks in reverse order). For a story made with `componentStories`, in a test run and in a story that pins its library, it:

- fails the story if the selected library didn't draw the component (the placeholder, "doesn't have this component yet"), because nothing real would be checked;
- waits until every custom element in what the library drew is defined and has finished its first render, including inside open shadow roots, so a check doesn't run on an element that has nothing in it yet.

While browsing, the toolbar can still select a library that lacks the component, and the placeholder shows without an error.

## Configure

Add the addon to `.storybook/main.ts`. Every option is optional; they're only this Storybook's choices about libraries that registered themselves:

```ts
{
  name: '@az-digital/storybook-addon-libraries',
  options: {
    order: ['web', 'html'],  // toolbar order; unlisted libraries follow by title
    default: 'web',          // selected when Storybook opens; the first library otherwise
    disable: [],             // discovered libraries to leave out of this Storybook
    overrides: {},           // manifest fields to replace here, by key: { web: { title: 'Custom elements' } }
                             // adapter, readme and stylesheets resolve like the manifest's own, relative to the library's package
  },
}
```

## How it fits Storybook

- The toolbar is Storybook's own `Select`, the component built-in toolbar menus use. It's a custom tool rather than a `globalTypes` toolbar because built-in menus can't see a story's tags.
- The selected library is the `library` global, declared by this addon's preview annotation with `initialGlobals`, the same pattern as `@storybook/addon-themes`.
- Stories render through `render`, not a decorator, because Storybook's docs source capture bypasses decorators. The **Code** panel uses `parameters.docs.source.transform`, which asks the selected adapter for source.
- Libraries are discovered in Node by the preset and served to the preview as a Vite virtual module, `virtual:az-design-libraries`, like the tokens addon's data.

## Layout

<table>
  <thead>
    <tr><th>File</th><th>Runs in</th><th>Does</th></tr>
  </thead>
  <tbody>
    <tr><td><code>src/preset.js</code></td><td>Node</td><td>Adds the Vite plugin with this Storybook's options.</td></tr>
    <tr><td><code>src/node/discover.js</code></td><td>Node</td><td>Finds and validates manifests; applies <code>order</code>, <code>default</code>, <code>disable</code> and <code>overrides</code>.</td></tr>
    <tr><td><code>src/node/vite-plugin.js</code></td><td>Node</td><td>Serves the libraries, their adapters and stylesheet URLs to the preview.</td></tr>
    <tr><td><code>src/preview.ts</code></td><td>Preview</td><td>The <code>library</code> global, the Code panel transform and stylesheet loading.</td></tr>
    <tr><td><code>src/componentStories.tsx</code></td><td>Preview</td><td><code>componentStories</code>, <code>variantStory</code>, <code>LibraryCanvas</code> and the placeholder.</td></tr>
    <tr><td><code>src/manager.tsx</code></td><td>Manager</td><td>The Library toolbar.</td></tr>
    <tr><td><code>src/design-contracts/runner.ts</code></td><td>Preview</td><td><code>createDesignContractTestRunner</code>: draws each case, runs the engine, and builds the report and the cases' accessibility check.</td></tr>
    <tr><td><code>src/design-contracts/hooks.ts</code></td><td>Preview</td><td>The <code>beforeEach</code> and <code>afterEach</code> hooks: when to test, the variant args check, and adding case accessibility results to the story's.</td></tr>
    <tr><td><code>src/design-contracts/report.ts</code></td><td>Preview and manager</td><td>The report format, published and saved results, and sidebar statuses.</td></tr>
    <tr><td><code>src/design-contracts/plan.ts</code>, <code>types.ts</code></td><td>Preview</td><td>Which libraries a story tests and which variant combinations it draws; the test and engine types.</td></tr>
    <tr><td><code>src/design-contracts/panel.tsx</code></td><td>Manager</td><td>The Design contracts panel.</td></tr>
  </tbody>
</table>
