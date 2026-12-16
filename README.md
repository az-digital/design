# Arizona Digital Design System

A design token and Storybook workspace for the Arizona Digital design system. This repo contains the source token definitions, generated token output, component-package contributor guides, and a Storybook environment for reviewing and validating the system.

## Repository Structure

This is an npm workspaces monorepo:

```text
├── packages/
│   ├── components-html/          # @az-digital/components-html — Arizona Bootstrap markup for Storybook (library `html`, not released)
│   ├── components-react-bootstrap/ # contributor guide for the React Bootstrap implementation
│   ├── components-web/           # @az-digital/components-web — custom elements (library `web`, preview)
│   ├── tokens/                 # @az-digital/tokens — design token source and build output
│   │   ├── tokens.json         #   source DTCG token definitions
│   │   ├── style-dictionary.config.mjs
│   │   ├── dist/               #   generated output (committed, built by Style Dictionary)
│   │   │   ├── tokens.css      #     CSS custom properties (--az-color-brand-*, etc.)
│   │   │   ├── tokens.scss     #     Sass variables
│   │   │   ├── tokens.vars.js  #     JS module of var(--…) references
│   │   │   └── tokens.vars.d.ts #    types for tokens.vars.js
│   │   └── package.json
│   ├── contracts/              # @az-digital/contracts — component contracts and their check
│   │   ├── contract.schema.json #  what a contract may say
│   │   ├── contracts/          #   one <component>.contract.json per component
│   │   ├── scripts/build.mjs   #   the check, which also writes dist/contracts.json for docs and contract checks
│   │   └── README.md
│   ├── storybook-addon-tokens/  # @az-digital/storybook-addon-tokens — token doc blocks and Tokens tab
│   │   ├── src/                #   addon source (preset, Tokens tab, doc blocks)
│   │   └── README.md
│   ├── storybook-addon-libraries/ # @az-digital/storybook-addon-libraries — Library toolbar; the contract for component libraries
│   │   ├── src/                #   addon source (preset, toolbar, story helper, doc blocks)
│   │   ├── library.schema.json #   the azDesign.library manifest
│   │   └── README.md
│   ├── storybook-addon-build-info/ # @az-digital/storybook-addon-build-info — release, revision and source links
│   │   ├── src/                #   build metadata, preset and manager toolbar
│   │   └── README.md
│   └── storybook/             # @az-digital/storybook — private Storybook preview
│       ├── src/               #   token catalog logic and tests
│       ├── stories/           #   Storybook stories
│       ├── .storybook/       #   Storybook config
│       └── package.json
├── patches/                   # changes to Arizona Bootstrap's source, one per pull request for it
├── package.json               # workspace root
├── README.md                  # this file
└── .gitignore
```

`components-html` and `components-web` are component libraries: each registers itself with an `azDesign.library` manifest in its `package.json` (see the [library addon's README](packages/storybook-addon-libraries/README.md)). `components-react-bootstrap` provides contributor documentation only; its source package is added with its implementation work.

| Package | Path | Purpose |
|---------|------|---------|
| `@az-digital/tokens` | `packages/tokens/` | Source token definitions and Style Dictionary build pipeline |
| `@az-digital/contracts` | `packages/contracts/` | Component contracts: each component's parts, and the token or value that sets each part's design properties ([README](packages/contracts/README.md)) |
| `@az-digital/storybook-addon-tokens` | `packages/storybook-addon-tokens/` | Storybook addon: token doc blocks and the Tokens tab, driven by the Style Dictionary config ([README](packages/storybook-addon-tokens/README.md)) |
| `@az-digital/storybook-addon-libraries` | `packages/storybook-addon-libraries/` | Storybook addon: the Library toolbar, which switches component stories between registered libraries, and the contract a library meets to register ([README](packages/storybook-addon-libraries/README.md)) |
| `@az-digital/storybook-addon-build-info` | `packages/storybook-addon-build-info/` | Storybook addon: release/build metadata, revision-aware source links, and published package links ([README](packages/storybook-addon-build-info/README.md)) |
| `@az-digital/components-html` | `packages/components-html/` | Arizona Bootstrap markup for each component, shown in Storybook; never released ([README](packages/components-html/README.md)) |
| `@az-digital/components-web` | `packages/components-web/` | Custom elements for each component, in preview and not published until a JavaScript release build is available ([README](packages/components-web/README.md)) |
| `@az-digital/storybook` | `packages/storybook/` | Storybook UI for token review and documentation |

## Prerequisites

- Node.js 20+
- npm 10+

## Getting Started

```bash
# from the repo root
npm install

# start Storybook
npm run dev:storybook
```

Storybook will be available at http://localhost:6006.

## Available Scripts

All scripts can be run from the repo root:

| Command | Description |
|---------|-------------|
| `npm run dev:storybook` | Start the Storybook development server |
| `npm run build:storybook` | Build Storybook for production output |
| `npm run build:tokens` | Build token output using Style Dictionary |
| `npm run build:contracts` | Check the component contracts against the tokens, and write their data for docs and contract checks |
| `npm run test:storybook` | Run the Storybook package tests, including every story in Chromium with its contract checks and accessibility checks |
| `npm run lint` | Run ESLint for every package |
| `npm run lint:storybook` | Run ESLint for the Storybook package |
| `npm run typecheck` | Type-check every package with TypeScript |
| `npm run build:all` | Build token output, check the contracts, and build Storybook |

## Token Workflow

1. Update token values in `packages/tokens/tokens.json`.
2. Run the token build script:

```bash
npm run build:tokens
```

3. If a component's tokens changed, update its contract in `packages/contracts/contracts/` and check it:

```bash
npm run build:contracts
```

4. Review the generated token catalog in Storybook.

### `dist/` Output

`npm run build:tokens` runs Style Dictionary (`packages/tokens/style-dictionary.config.mjs`) against `tokens.json` and writes generated output to `packages/tokens/dist/`. The output is committed, so rebuild and commit it with every token change:

- `tokens.css` — CSS custom properties (e.g. `--az-color-brand-blue: #0c234b;`) for stylesheets.
- `tokens.scss` — Sass variables (e.g. `$az-color-brand-blue: #0c234b;`) for Sass-based builds.
- `tokens.vars.js` / `tokens.vars.d.ts` — a JS/TS module exporting the same tokens as `var(...)` reference strings (e.g. `az.color.brand.blue` → `"var(--az-color-brand-blue)"`), so code can reference the generated CSS variable names instead of reconstructing them.

In `tokens.css` and `tokens.scss`, a token that aliases another is written as a reference to it (`outputReferences`), not a copied value: a token whose `$value` is `{color.brand.red}` comes out as `var(--az-color-brand-red)` (or `$az-color-brand-red`). The alias chain from `tokens.json` survives into the output, and overriding one variable updates everything built on it.

`tokens.json` is written the way Tokens Studio reads it, since it's also Tokens Studio's sync file. The top-level `az` is its token set, so references leave it out (`{color.brand.red}`); the Style Dictionary config adds it back before resolving them, so every token keeps its `az.` name in the build, the contracts and Storybook. Sizes are strings (`"8px"`) and font families are one comma-separated string: Tokens Studio doesn't read DTCG 2025.10's `{ "value": 8, "unit": "px" }` objects or font lists yet.

Never edit files in `dist/` directly — they're regenerated on every token build.

The published `@az-digital/tokens` package includes the source `tokens.json` alongside `dist/`, for tools that consume DTCG tokens directly (Figma / Tokens Studio, or another team's own Style Dictionary build): `@az-digital/tokens/tokens.json`. Generated files are imported by path, e.g. `@az-digital/tokens/dist/tokens.css`.

## Component Contracts

A component's contract (`packages/contracts/contracts/<component>.contract.json`) records its anatomy, independent of any platform: the parts it's made of, and what sets each part's design properties at rest, in its states (hover, focus-visible…) and from its breakpoints: a token from `tokens.json`, or the component's own value.

The contract points each part at the token it uses, named the way the Naming page (Foundations › Tokens › Naming) describes. What's specific to one component, such as its sizes and timings, is a value in its contract, written like a DTCG token with a description of what it's for. Contracts generate nothing for any platform: each implementation writes those values its own way, and a contract check renders the implementation and fails if it differs from its contract.

`npm run build:contracts` refuses a contract, naming the problem, when it doesn't match `contract.schema.json`, references a token that doesn't exist, or leaves one of its component's own tokens (`az.component.<component>.*`) unused. It also flags component tokens that only point at another token, so they can be removed. Component docs pages show the contract as an Anatomy table. See the [contracts README](packages/contracts/README.md).

## Storybook Notes

The manager and Docs use Storybook's built-in light/dark palettes, with Arizona branding and typography layered on top using the generated token CSS and JS variable references. Storybook serves the tokens' `dist/` directory at `./tokens/` so the manager can load `tokens.css`; the preview imports that same stylesheet. Both listen for operating system light/dark preference changes and update without reloading. The manager uses the official reverse horizontal SVG in dark mode. Keep search, icons, and other controls on the built-in palette. Component previews keep their implementation's own styles.

The Storybook package renders the design token catalog, groups nested token values, and provides a review surface for design decisions and naming conventions.

It also includes small validation tests covering token grouping and metadata parsing so token structure changes are caught early.

The token UI (token tables, the token details drawer with its alias tree, the component token index, and the Tokens tab) comes from `@az-digital/storybook-addon-tokens`. The brand color swatches on the Tokens page (`packages/storybook/stories/Primary/Foundations/Tokens/ColorSwatchGrid.tsx`) are this site's own, and embed the addon's token pill. It reads `packages/tokens/style-dictionary.config.mjs`, so the details for each token show exactly what each output file derives from it. See its [README](packages/storybook-addon-tokens/README.md).

### Accessibility checks

Storybook includes `@storybook/addon-a11y`, which runs [axe-core](https://github.com/dequelabs/axe-core) on every story. Automated checks catch regressions; they are not proof of WCAG conformance, and they don't replace manual review of keyboard operation, focus, screen reader behavior and axe's inconclusive results.

- **Inspect results:** open a story and choose the **Accessibility** panel, in the development server, the review site and the published Storybook. It lists violations, affected elements, rule guidance and the results that need manual review, for the library selected in the **Library** toolbar.
- **Run the checks:** `npm run test:storybook` renders every story in Chromium, after its `play` function, and fails on any violation. CI runs the same command. Violations print with the story, the rule id and the affected HTML.
- **Investigate:** open the story, read the rule in the panel, and fix the component or the story. Run one story file with `npx vitest run <path>` from `packages/storybook`.
- **Rules:** WCAG 2.0, 2.1 and 2.2 A and AA rules axe can test, plus its best practices (the tags are set in `packages/storybook/.storybook/preview.ts`). Axe's `region` rule is off, as the addon does for every story.
- **Every library:** a story is drawn with one library, so give each component a story pinned to each library besides the default (`globals: { library: 'web' }`). A placeholder ("doesn't have this component yet") never counts as a pass.
- **Exceptions:** the default is `a11y.test = 'error'`. Never lower it globally or disable contrast or any other rule to get a green build. A known component defect gets `a11y: { test: 'todo' }` on that story only, with its reason, owner, linked issue and removal criteria. A `todo` finding shows in Storybook but doesn't fail or print anything in CI, so it needs the linked issue. Use `off` only for something that isn't an audit of the component or an intentional antipattern.

The rules, coverage limits and exception policy are on the **Components → Accessibility testing** page in Storybook (`packages/storybook/stories/Primary/Components/Accessibility testing.mdx`), and the component workflow is in **Components → Contributing**.

### Published Storybook

Each published release is hosted on digital.arizona.edu by version:

- `https://digital.arizona.edu/design/<version>/` — every release, e.g. `/design/0.0.1/`
- [`https://digital.arizona.edu/design/latest/`](https://digital.arizona.edu/design/latest/) — the highest stable release (prereleases such as `1.0.0-rc.1` never become latest); `/design/` redirects here
- [`https://digital.arizona.edu/design/next/`](https://digital.arizona.edu/design/next/) — the highest release of any kind, prereleases included, so it shows a prerelease such as `2.0.0-beta.1` until a stable release passes it, and is never older than latest

To publish, run the **Release** workflow (`.github/workflows/release.yml`) from `main` with the version, such as `1.2.0` or `1.3.0-beta.1`. A version with a suffix is a prerelease.

The git tag is the only record of a release's version: `package.json` files on `main` have no `version`, so nothing is committed for a release and no pull request is needed. Look up versions in the repository's tags and releases, or in GitHub Packages. Because the manifests have no version, `npm pack` and `npm publish` fail outside the workflow, which keeps anyone from publishing from their own machine.

The workflow:

1. Checks the version's format and that tag `v<version>` doesn't exist yet.
2. Sets the version in every `package.json` in the runner with `npm version`, without committing it.
3. Builds the publishable packages and checks them before publishing (`npm run check:package-artifacts`). Each non-private workspace must be in the `@az-digital` scope, and each tarball must contain what its package declares: something for each `files` entry, each `exports`, `main` and `types` target, and each output in its Style Dictionary config if it has one. The checks come from the packages themselves, so a new package or output needs no change to the script.
4. Publishes every non-private `@az-digital` workspace to GitHub Packages, with the npm `next` dist-tag for prereleases and `latest` otherwise. npm versions can't be republished, so if a later step fails, finish it by hand rather than rerunning the workflow.
5. Creates the tag and GitHub release on the commit it ran from, marking prereleases as such.
6. Sends an `az_design_release` event to [`az-digital/digital.arizona.edu`](https://github.com/az-digital/digital.arizona.edu), which verifies the tag, builds that commit (`npm run build:all`), and commits the output to `docs/design/<version>/`, then refreshes `docs/design/latest/` and `docs/design/next/`. This step uses `REPO_DISPATCH_TOKEN`; the rest of the workflow uses the workflow's own `GITHUB_TOKEN`.

Unreleased work on `main` and pull requests is only on the [review site](https://review.digital.arizona.edu/design/main/).

The **Design system build** toolbar shows which release, prerelease, review build,
or local build is open. Published builds use the release workflow's validated
`AZ_DESIGN_VERSION`, `AZ_DESIGN_TAG`, and `AZ_DESIGN_SHA`; therefore `latest`
and `next` show the version actually built, not the alias. Releases show `main`
as their branch because the release workflow only publishes from `main`; their
tag and commit identify the exact source. Review builds identify the checked-out
commit as **Built from** and identify the pull request when available. For pull
requests, page, story, token, and component-adapter links use the PR-head SHA
passed as `STORYBOOK_SOURCE_SHA`, not the temporary test-merge commit. The panel
explains that these source files may differ from the merged preview. Other
review builds use the checked-out commit when no source SHA is supplied.
Local page, story, and adapter source actions use Storybook's **Open in editor**
API while the development server is running. Token source links and static local
builds use `STORYBOOK_GIT_REF` when set, or `main` otherwise, and may differ from
local files. Package links point to the GitHub Packages pages
for non-private workspaces, not directly to individual package versions.

To check the labels and links, run `npm run test:storybook` and inspect the
toolbar in the Storybook review site. For a release, also check its versioned
URL and the `latest` or `next` alias after publication.

### Patching Arizona Bootstrap

Storybook styles its components with Arizona Bootstrap compiled from its own Sass source, installed from GitHub at a release's tag, now `v5.3.1` (`packages/storybook/.storybook/arizona-bootstrap.scss`). Nothing in this repo overrides Arizona Bootstrap's values or adds CSS rules to it. When a contract needs Arizona Bootstrap to change, the change is a patch to its source that its maintainers can apply as a pull request.

[patch-package](https://github.com/ds300/patch-package) keeps each patch in `patches/arizona-bootstrap+<version>+<number>+<name>.patch`, one per change, and the root `postinstall` script applies them in order on every `npm install`. `<version>` is the version in Arizona Bootstrap's `package.json`: the release the patch was made against.

To make a patch:

1. Run `npm run build:tokens`. If the Arizona Bootstrap version being patched still uses a copied `node_modules/arizona-bootstrap/scss/_design-tokens.scss` (the package integration is proposed in [az-digital/arizona-bootstrap#2443](https://github.com/az-digital/arizona-bootstrap/pull/2443)), refresh its declarations from `packages/tokens/dist/tokens.scss`. Preserve the file's header and `// fusv-disable`/`// fusv-enable` guards. Leave the existing `Source:` link unchanged during development; it will be out of date if the declarations change. Once the tokens are on `main` and before handing the patch to Arizona Bootstrap, update the link to a `main` commit whose `packages/tokens/dist/tokens.scss` matches the copied declarations (check with `git show <sha>:packages/tokens/dist/tokens.scss`). The installed v5.3.1 entrypoint already imports this file before its variables, so don't add a component-level import. Use its variables for the design tokens the pull request adds or changes (`$az-color-bg-button-white-hover`, not `$gray-200`), and Arizona Bootstrap's own variable only for a value that has no token.
2. From the repo root, run `npx patch-package arizona-bootstrap --append <name>`, where `<name>` says what the change is, such as `white-buttons-hover-and-active`. To change the newest patch instead, run `npx patch-package arizona-bootstrap` without `--append`.
3. Restart Storybook and check the component.
4. Commit the patch with the contract change it supports. In the pull request, say which Arizona Bootstrap issue or pull request it's for.

Each patch is a diff of Arizona Bootstrap's own files, so a maintainer applies it to a branch from that release with:

```bash
git apply -p3 arizona-bootstrap+5.3.1+001+white-buttons-hover-and-active.patch
```

Once an Arizona Bootstrap release includes a change, point `packages/storybook/package.json` at that release's tag, run `npm install`, and delete the patch. `npm install` fails if a patch no longer applies to the new release: redo the change on the new source and make the patch again, with the new version in its name.

The background images that Arizona Bootstrap's Sass refers to (`url("img/...")`) don't load in Storybook: the package ships them only beside its released CSS, not its Sass.

### Storybook MCP for AI Agents

Storybook includes `@storybook/addon-mcp`, which exposes a local Model Context Protocol server while the Storybook dev server is running. See [AGENTS.md](./AGENTS.md) for how coding agents should use it.

## Related Standards

This project follows the broader design token ecosystem and aligns with the [Design Tokens Technical Reports](https://www.designtokens.org/technical-reports/), including the specification work that informs structured token definitions and interoperability.

## How It Works

- Tokens are authored in a structured JSON format and stored in `packages/tokens/tokens.json`.
- The token package builds output through Style Dictionary.
- Component contracts say which token or value sets each part of a component, and a check keeps them in step with the tokens.
- Storybook reads the token source and renders grouped token cards for review.
- The package test suite verifies that nested token paths are flattened and grouped correctly.

## Contributing

When updating tokens or Storybook behavior:

1. Keep the token structure intentional and consistent.
2. Use Storybook to review the rendered output.
3. Run the relevant tests before shipping changes.

This repo is intended to support both token authoring and visual review in one place, with Storybook acting as the primary design review surface.

When adding a component or implementation package, follow [Components → Contributing](packages/storybook/stories/Primary/Components/Contributing.mdx). Libraries register themselves with the [library addon](packages/storybook-addon-libraries/README.md), and the [Components Overview](packages/storybook/stories/Primary/Components/Overview.mdx) renders each registered library's README directly, so keep the relevant [HTML](packages/components-html/README.md), [React Bootstrap](packages/components-react-bootstrap/README.md) or [Web Components](packages/components-web/README.md) guide current. Agent-specific workflow is in [design-system-component/SKILL.md](.claude/skills/design-system-component/SKILL.md).

## Token Collaboration Docs

Use the Storybook token pages to find assets, import tokens, or contribute changes:

- Tokens > Downloads
- Tokens > How to Use
- Tokens > Contributing
