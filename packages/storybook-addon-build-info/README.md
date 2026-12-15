# @az-digital/storybook-addon-build-info

A private Storybook addon for showing which release, review build, or local
checkout is open, along with links to the source files and published packages.

## What it shows

- Release version and tag, or the pull request and checked-out commit for a review build.
- The source page, story, and component-library adapters for the current entry.
- GitHub Packages pages for each non-private `@az-digital` workspace in a release.
- The repository and its releases.

Release source links use the verified release tag. A release build fails if Git
cannot read the checked-out commit or it differs from `AZ_DESIGN_SHA`.
PR source links use the
head commit supplied by CI as `STORYBOOK_SOURCE_SHA`, while **Built from** retains
the checked-out test-merge commit. The panel explains that source links show the
PR head, which may differ from the merged preview. Other review builds fall back
to the checked-out commit when `STORYBOOK_SOURCE_SHA` is absent. Local builds
show their Git branch and commit as of when Storybook started, not live Git state.
During development, page, story, and adapter
source actions use Storybook's **Open in editor** API to open the actual local
files, including uncommitted changes. Static local builds retain GitHub links
using `STORYBOOK_GIT_REF` or `main`, which may differ from local files.

## Configure

Add the addon to the Storybook `addons` list. It reads release and CI metadata
from the environment and inspects the workspace manifests and registered
component libraries:

```ts
addons: [
  getAbsolutePath('@az-digital/storybook-addon-build-info'),
]
```

When other addons need the same metadata, call `readBuildInfo(repoRoot)` from
`@az-digital/storybook-addon-build-info/node` once in the Storybook config and
pass the result as this addon's `options.buildInfo`. This repository does so to
keep the toolbar and token source links on the same snapshot. Without that
option, the addon reads its own metadata.

Workspace discovery accepts both `workspaces: ["packages/*"]` and
`workspaces: { packages: ["packages/*"] }`, matching library discovery.

The addon expects the repository's Storybook config at
`packages/storybook/.storybook`; it reads the repository root three directories
above that config. It adds the build metadata to the manager page and registers
the **Design system build** toolbar on story and docs pages.

## Development

The toolbar stories and integration tests live in
`packages/storybook/stories/Internal/BuildInfoTool.stories.tsx`. Run
`npm run test:storybook` from the repository root to test all supported build
states.
