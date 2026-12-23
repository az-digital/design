# Agent Instructions

Read [README.md](./README.md) first — it's the canonical source for setup,
workspace structure, the token workflow, and contributing guidelines.
Everything there applies whether you're a person or an agent. This file only
covers what's specific to working as an agent.

## Use the Storybook MCP server

Before changing tokens or stories, start Storybook and query it via MCP
instead of guessing token names or story conventions:

```bash
npm run dev:storybook
```

This exposes a Model Context Protocol server at `http://localhost:6006/mcp`.
Connect to it (project name `az-digital-storybook`) and use it to:

- Look up existing token names, groups, and generated CSS variable names
  before referencing or adding one.
- Fetch the `Primary/Foundations/Tokens/Contributing` and `Primary/Foundations/Tokens/How to Use` docs pages
  instead of inferring conventions from code.
- Preview any story you add or change before finishing the task.

### Storybook navigation

- When adding or moving a docs page, update `storySort.order` in `packages/storybook/.storybook/preview.ts` to match its intended position in the relevant overview. Unlisted pages use Storybook's default sort and may appear in an unintended position.
- Keep each entry in `storySort.order` on its own line so additions to different groups can merge cleanly.
- Verify the rendered sidebar order in Storybook.

### MDX tables

- Do not use pipe-delimited Markdown tables in MDX documentation; Storybook renders them as plain text. Use HTML table markup instead.
- Verify MDX content in the rendered Storybook page. The MCP `docs-show` tool returns source content and does not confirm how it renders.

## Storybook agent CLI

The same skills and tools are also available from the command line, which
works without an MCP connection:

```bash
npx storybook skills --all
```

`npx storybook skills <id>` prints one skill (`stories`, `write-story`,
`setup`). `npx storybook tools --help` lists the tools that mirror the MCP
server. `docs list`, `docs show`, and `stories find-by-component` run
without a dev server; `stories preview` needs `npm run dev:storybook`
running. Run these from `packages/storybook` (or pass `--cwd
packages/storybook`).

## Overview-page links

When an overview introduces or lists a topic with its own Storybook documentation page, link the topic directly using `./?path=/docs/{story-id}` with `target="_top"`. Use descriptive link text and verify destination IDs with `npx storybook tools docs list --withStoryIds`.

When you add or fill in a docs page, link it from every overview above it, so it can be found without the sidebar:

- **Its group's overview:** the `Docs.mdx` in its folder, such as `Primary/Components/Buttons`. If the group has none, add one the way Buttons and Containers do, listing every page in the group.
- **Its section's overview,** such as `Primary/Components/Overview`, which lists the groups.
- **The Primary overview** (`Primary/Overview`), which lists each group and its pages.

## Component docs pages

Lay out a component's docs page the way the Button page is (`Primary/Components/Buttons/Button.mdx` and `Button.stories.tsx`):

1. A one-sentence description, then `<Canvas of={…Stories.Default} sourceState="hidden" />` and `<Controls />` for a story that renders the component in the library the toolbar selects: the Web Component, the contract-matched visual reference, or Arizona Bootstrap's markup as its latest release ships it. Tag the story `'!dev'` so it shows on the docs page, not as its own sidebar entry. Its controls follow the Figma component's properties where there is one. Its design contract tests cover every combination of the contract's variants.
   Add a story for each contract option the controls can show, made with `variantStory`, so its **Design contracts** panel shows that option's contract rows and results; list an option the controls can't show in `designContracts.noStory` with the reason. When the design contract test draws more than one form, such as a card with and without a header, add a story per form with `parameters.designContracts.fixture`. Every component needs at least one story in the sidebar besides `Default`; `packages/storybook/src/variantStories.test.ts` checks all of this.
   The Actions and Interactions tabs are off by default; turn Interactions on (`interactions: { disable: false }`) only for stories with a play function.
2. A short note for each library, in `<ForLibrary value="…">`: for Web Components, that it's checked against the contract; for Arizona Bootstrap, where its release differs from the contract, if it does. Check computed styles in the browser rather than guessing.
3. The design decisions, by topic (colors, size, keyboard focus, motion), with design token pills.
4. `<ContractAnatomy contract="…" />`, and one per variant option the contract has.

Load anything the markup needs, such as an icon font, in `.storybook/preview-head.html`. Don't restyle it there or in the story.

### Logos and other university marks

Logos, wordmarks and the Block "A" are registered university marks, and the
[university's logo guidelines](https://marcom.arizona.edu/brand-guidelines/logos)
govern them. Check a page's claims about a mark against those guidelines.

- Describe a mark as an official file used unaltered: never suggest recoloring it
  (with `currentColor`, a mask or a filter), stretching, cropping or redrawing it, or
  adding effects.
- A mark's color in a contract records which official version is used, such as the white
  wordmark on a dark fill. It isn't a themeable color.
- A mark keeps its proportions. When a width and a height are given, describe them as the
  box it fits in.

## Component design contracts

When you add or change a component's design decisions, update its contract in
`packages/contracts/contracts/` and run `npm run build:contracts` before
finishing. Follow its refusals; don't work around them.

- **Token names:** read the Naming page before adding or renaming a token:
  `Primary/Foundations/Tokens/Naming` in Storybook
  (`packages/storybook/stories/Primary/Foundations/Tokens/Naming.mdx`).
- **What a contract holds, and how implementations use it:** see
  [packages/contracts/README.md](./packages/contracts/README.md).
- **No platform output:** contracts generate nothing for a platform, so never add
  CSS, Sass or other platform output to them.
- **Implementations:** don't restyle an implementation with CSS rules or
  overridden values in Storybook. Use the Web Components implementation as the
  visual reference for the contract. Keep Arizona Bootstrap at the release in
  `packages/storybook/package.json`, without patches or overrides, and document
  where it differs from the contract. Its design contract results report those
  differences; they don't fail the build.
- **Tests:** configure fixtures and part mappings in each implementation's
  Storybook adapter, not in the contract. Follow the
  [library addon guide](./packages/storybook-addon-libraries/README.md#design-contract-tests)
  and [testing library guide](./packages/design-contract-testing/README.md). Run `npm run
  test:design-contracts`, `npm run test:design-contract-testing` when changing the testing library,
  and the relevant platform and Storybook tests; `npm run test:storybook` must pass. Review untested components
  and the agreed implementation scope; discovery cannot decide which
  implementations should exist.

## Generated token output

`packages/tokens/dist/tokens.scss` is compiled by more than one Sass compiler,
including libsass (Hugo), which evaluates math that Dart Sass passes through.
Any value that mixes units (`rem` with `vw`, `px` with `%`) must be inside
`calc()`, even inside `clamp()`, `min()` or `max()`. After changing
`packages/tokens/style-dictionary.config.mjs`, check the new values in
`dist/tokens.scss`, not only `dist/tokens.css`.
