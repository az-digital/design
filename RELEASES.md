# Releases

> **Draft:** This policy applies to releases from `1.0.0` onward. Other
> compatibility and release-process details are still being decided in
> [issue #50](https://github.com/az-digital/design/issues/50). The Release
> workflow does not yet enforce the CI gate or support pre-publication
> release-note review. Token deprecation metadata and its Storybook display are
> tracked separately in [issue #198](https://github.com/az-digital/design/issues/198).

## What is released

### Normal releases

The design system uses one shared version for its published packages and
Storybook. The Release workflow publishes non-private workspaces to GitHub
Packages; these currently include `@az-digital/tokens` and
`@az-digital/contracts`. Private workspaces are not published.

Each release has a `v<version>` Git tag and a versioned Storybook. Published
GitHub releases use
[release immutability](https://docs.github.com/en/code-security/concepts/supply-chain-security/immutable-releases):
their tags are locked, and attached assets cannot be added, replaced, or
deleted after publication. Never move, replace, or delete a published release
tag. The released source and assets stay fixed.

The `latest` and `next` documentation aliases and npm dist-tags are movable
pointers, not immutable versions. See
[Published Storybook](README.md#published-storybook) for the release workflow,
package publishing, and documentation URLs.

### If a release or deployment fails

A release's Storybook documentation may be rebuilt and republished separately
from its original tagged source, without republishing packages or changing the
release. Hosted output need not be byte-for-byte identical after rebuilding.

Do not rerun package publishing to recover documentation. For partial package
publication or failed documentation builds and deployments, follow
[Recovering a release](#recovering-a-release).

## Release impact at a glance

Starting with `1.0.0`, releases follow [Semantic Versioning](https://semver.org/).
Choose the version for the most significant change in the shared release.

| Release impact | Quick guide | Examples | Policy |
|---|---|---|---|
| No version bump | Internal-only changes that do not affect published packages or consumer-facing guidance and documentation; may accompany any release without requiring a version bump on their own | CI, tests, or development tooling | [Internal-only changes and dependencies](#internal-only-changes-and-dependencies) |
| Patch | Backward-compatible fixes and documentation; the color-token correction exception | Fixing a compatible bug or a documentation error; correcting an existing color token | [Patch releases](#patch-releases); [Color-token corrections](#color-token-corrections) |
| Minor | Backward-compatible additions, deprecations, and non-disruptive visual refreshes that preserve compatibility | Adding a token, component, or optional capability; announcing a deprecation | [Minor releases](#minor-releases); [Visual and other token-value changes](#visual-and-other-token-value-changes); [Deprecation and migration](#deprecation-and-migration) |
| Major | Breaking a public compatibility promise or substantially disrupting existing designs | Removing or renaming a public token; changing an existing font family; incompatible API changes; a layout-breaking redesign | [Major releases](#major-releases); [Font-family changes](#font-family-changes); [Token compatibility](#token-compatibility); [Component compatibility](#component-compatibility) |

This table is a quick guide; the detailed rules and exceptions below determine
the release impact. The [compatibility policies](#compatibility-policies) define
the public promises and exclusions, including [contract formats](#contract-format-compatibility).

## Choosing a version

### Internal-only changes and dependencies

Changes only to internal CI, tests, or tooling that do not change published
packages or consumer-facing guidance and documentation do not require a release
on their own; they can accompany
any patch, minor, or major release without increasing its version impact.
Dependency updates are classified by their impact on design
system consumers, not by the dependency's own version bump.

### Patch releases

**Patch** (`1.2.3` to `1.2.4`): backward-compatible fixes, and
documentation-only fixes and additions that do not introduce a new
design-system feature or change a public compatibility promise. See also the
[color-token correction exception](#color-token-corrections).

### Minor releases

**Minor** (`1.2.3` to `1.3.0`): backward-compatible new features and other
additions, such as new components, tokens, or optional component
capabilities, and deprecations. See also
[visual and other token-value changes](#visual-and-other-token-value-changes).

### Major releases

**Major** (`1.2.3` to `2.0.0`): breaking changes, such as a new feature that
changes an existing API incompatibly, removing or renaming a token,
changing an existing font family, or a token-value change or redesign that
substantially disrupts existing designs.
Describe the impact and migration in the release notes.

### Color-token corrections

Here, a correction fixes a mismatch with the previously approved design; it
does not introduce a newly approved design change. An intentional change to
that design is a refresh and follows the
[visual and other token-value rules](#visual-and-other-token-value-changes).

Correcting an existing color token's value without renaming it is a patch, even
if the change is visible on sites using the token or changes that token's alias.
An alias change can affect consumer overrides. Describe the visual change and
any alias change and its impact in the release notes.

### Font-family changes

Changing the font family specified by an existing public token or a component's
default font family requires a major release, whether it is a correction or an
intentional refresh. Keeping the same token name or API does not make the change
compatible. Describe any required font loading and layout migration in the
release notes.

Adding a new font-family token or an optional typeface choice is minor when
existing font families, defaults, and supported behavior remain compatible.

### Visual and other token-value changes

A non-disruptive refresh of an existing token value or a component's default
appearance is a minor change if it preserves the other compatibility promises.
Font-family changes follow the [separate rule](#font-family-changes).

Corrections to non-color tokens other than font families are patches only when
backward compatible.
An incompatible correction requires a major release even if its impact is
limited rather than substantially disruptive. A substantially disruptive
correction, such as one that breaks existing layouts, also requires a major
release. A visible difference alone does not make a change incompatible.

### Prereleases

Prereleases are optional for any release, including a major release. A version
with a prerelease suffix, such as `1.3.0-beta.1`, is marked as a prerelease. The
API may change incompatibly between prereleases or before the stable release.
Each iteration must use a distinct version, such as `1.3.0-beta.1` followed by
`1.3.0-beta.2`; never replace an existing prerelease. The stable release uses
its own version, such as `1.3.0`, rather than replacing a prerelease.
The stable release must still follow the versioning rules above relative to
earlier stable releases.

The workflow publishes prerelease packages with the npm `next` dist-tag;
ordinary releases use `latest`. These npm tags follow the most recent publication
for each tag and can differ from Storybook's version-ordered aliases.

The component examples are informed by [Semantic Versioning for Design System
Components](https://uxdictionary.io/article/semantic-versioning-for-design-system-components-unlocking-predictable-updates).

## Compatibility policies

### Token compatibility

Token compatibility covers both source tokens and their generated
representations: the CSS custom properties, Sass variables, and JavaScript
object properties that consumers use. These generated representations are part
of the public API, not internal build details. This does not mean every design
value stays unchanged.

**Generated representations and import paths.** The following are protected:

- CSS custom property names such as `--az-color-brand-blue` in
  `@az-digital/tokens/dist/tokens.css`.
- Sass variable names such as `$az-color-brand-blue` in
  `@az-digital/tokens/dist/tokens.scss`.
- JavaScript object properties such as `az.color.brand.blue` in
  `@az-digital/tokens/dist/tokens.vars.js`, and their TypeScript declarations in
  `@az-digital/tokens/dist/tokens.vars.d.ts`.

Removing or renaming one of these generated names or properties, or a published
import path listed above, requires a major release, even if the source token
stays unchanged.

**Source tokens.** Source token names and paths, the documented JSON structure,
and the published import path `@az-digital/tokens/tokens.json` are also part of
the public API. Removing or renaming a source token or that import path, or
changing the JSON structure incompatibly, requires a major release.

**Generated formats and behavior.** The documented formats and behavior of
generated CSS, Sass, JavaScript, and TypeScript outputs must remain compatible.
Incompatible changes require a major release, even if the generated names,
properties, and import paths stay the same.

For example, the JavaScript module exposes token values as CSS `var(...)`
references. Changing that API to return raw values instead would stop those
values following CSS overrides and requires a major release, even when the
tokens being changed are colors.

**Figma use.** Designers must still be able to import or sync the published
source tokens using our documented Figma workflow. Changes we make that break
that workflow require a major release. This does not guarantee compatibility
with any particular third-party Figma sync plugin.

**Values and aliases.** Changes to design values follow the
[versioning rules](#choosing-a-version). Existing alias relationships are also
part of the public API, both in the source and in outputs that preserve them.
Repointing an existing alias or replacing it with a literal value requires a
major release, even if its resolved value stays the same.

The [color-token correction exception](#color-token-corrections) allows correcting
an existing color value or its alias in a patch release. It does not allow
incompatible changes to source token names, generated names or properties,
published import paths, or data formats.

Token value and alias changes can affect sites using the generated CSS or Sass,
and Figma designs after importing or syncing source tokens. Arizona Bootstrap
does not consume these tokens directly; matching a design change may require a
separate update to its styles.

### Component compatibility

When component implementations are published, their documented APIs and
behavior and documented markup are covered by the compatibility promise. These
include, where applicable, documented properties, attributes, events, slots,
keyboard interactions, and supported customization hooks.

The same promise covers documented markup, including its CSS classes, and
tracking hooks published for copying from Storybook, including Arizona
Bootstrap examples. Classes in these examples are supported markup, not
internal details. This promise does not govern independently released versions
of Arizona Bootstrap.

An Arizona Bootstrap upgrade in Storybook is classified by its impact on that
supported markup and behavior, not by the dependency's version number. Changing
an example's markup is not automatically breaking if previously supported
markup, classes, and hooks remain compatible with the upgraded dependency.
An upgrade that makes them incompatible requires a major release.

Document and preserve DOM hooks for integrations such as Google Tag Manager
(GTM), including their supported selectors, target elements, and relevant event
behavior. Incompatible changes to documented APIs, behavior, markup, or hooks
are breaking.

Implementation details outside the documented APIs, behavior, markup, and hooks
are not covered by the compatibility promise; integrations that rely on them
may break. Changes to component appearance still follow the
[versioning rules](#choosing-a-version).

### Contract format compatibility

The published component contract files, schema, and flattened contract data are
not covered by the compatibility promise. Their formats and file paths may
change in any release, so tools that consume them should check compatibility
when updating. Changes to the component designs they describe follow the
[versioning rules](#choosing-a-version).

## Release operations

### Release notes

[GitHub Releases](https://github.com/az-digital/design/releases) is the source of
truth for release history. The root [CHANGELOG.md](CHANGELOG.md) points there.
Highlight new features and packages with consumer-facing changes; a list of
every published package is not required. When applicable, describe breaking
changes, deprecations, migrations, and visual or alias impacts. A maintainer
reviews these highlights before publishing; automation may prepare the draft.

After publication, release titles and notes may be updated to:

- Correct spelling.
- Add omitted commit references or release notes for changes already included
  in the tagged release.
- Add context about a security issue or another major issue affecting the release.

These updates do not require a new package version and must not imply that the
released source or assets have changed. Adding a commit to the released source
or fixing an issue in the released source or assets requires a new version.

When the assessment is known, apply one release label: `no version bump`,
`patch release`, `minor release`, or `major release`. Use `no version bump` for
changes that can ship with any release but do not require a version bump on
their own. It is not a substitute for an unknown assessment. If a change
requires a patch, minor, or major release, use the highest-impact applicable
label instead of `no version bump`. Record `undecided` and the open questions
when the impact is not yet known; `undecided` is not a label.

These labels group generated release notes and help the maintainer choose the
version; they do not determine it automatically.

The [release-note configuration](.github/release.yml) prioritizes Breaking changes
(`major release`) and Additions and improvements (`minor release`), then groups
Documentation (`documentation` or `guidance`), Fixes and corrections
(`patch release` or `bug`), and Maintenance and dependencies (`dependencies`,
`ci`, `developer experience`, or `no version bump`). Unmatched pull requests
appear under Other changes. A documentation-only patch can appear under Documentation without
changing its release impact.

Issues may use the same labels for an initial assessment; reassess and apply
the appropriate label to the pull request.

### Release readiness

Before publication, the Release workflow must verify that CI's build and
quality checks succeeded for the exact release commit. **This CI gate is not
yet enforced.** The workflow already builds the publishable packages and checks
their artifacts.

If attaching release assets, assemble and verify them on a draft GitHub release
before publishing it. All intended assets must be present at publication;
missing assets cannot be attached to a published immutable release later.

### Recovering a release

Published package versions and GitHub releases are immutable. If publication
stops partway through and the published packages are correct, complete only the
missing steps using the same version and commit. If a published package or
release asset needs correction, use a new version for the corrected release.

Do not rerun the Release workflow once any packages have been published: it
cannot skip published package versions, and its version check rejects an
existing release tag. Partial publication requires maintainer inspection and
manual completion of only the missing package publications, tag or GitHub
release creation, and dispatch. Create a tag or GitHub release only if it is
missing. Do not replace an existing release, modify its tag, or replace its
attached assets. Check the affected npm dist-tags during recovery.

A successful Release workflow confirms that the Storybook dispatch was
accepted, not that the site is live. The
[downstream workflow](https://github.com/az-digital/digital.arizona.edu/blob/main/.github/workflows/deploy-design-storybook.yml)
builds the tagged commit and pushes the generated site to `docs/design/` in
`az-digital/digital.arizona.edu`. A separate GitHub Pages build publishes that
repository's `main` branch from `/docs`.

Choose the path that matches where the release stopped. These are alternatives,
not retries to perform in sequence:

- **Storybook needs rebuilding or republishing, and its run can be rerun:**
  use GitHub Actions **Re-run all jobs**. Follow
  [Retrying the downstream build or deployment](#retrying-the-downstream-build-or-deployment).
- **Dispatch failed to create a downstream run, or that run cannot be rerun:**
  resend the event for the existing release. Follow
  [Retrying the Storybook dispatch](#retrying-the-storybook-dispatch).
- **The downstream deployment succeeded, but GitHub Pages failed:**
  retry only Pages. Follow
  [Retrying GitHub Pages and verifying recovery](#retrying-github-pages-and-verifying-recovery).

#### Retrying the downstream build or deployment

To republish a release's Storybook documentation or recover a failed downstream
build or deployment, rerun the existing run in the downstream repository, not
the Release workflow in this repository.
In the downstream repository's
[Actions page](https://github.com/az-digital/digital.arizona.edu/actions/workflows/deploy-design-storybook.yml),
open the affected run and choose **Re-run all jobs**. Alternatively, use the
GitHub CLI, replacing `RUN_ID` with the affected downstream run's ID:

```bash
gh run rerun RUN_ID --repo az-digital/digital.arizona.edu
```

Rerun the whole downstream workflow to rebuild and republish the release's
documentation from the same tagged source, without republishing packages or
changing the release. Its build artifact is retained for only one day, so
retrying just the failed deployment job may fail if the artifact has expired.

#### Retrying the Storybook dispatch

If dispatch failed or a downstream run cannot be rerun, resend the
`az_design_release` event for the existing release. Use an authenticated GitHub
CLI account with permission to dispatch to `az-digital/digital.arizona.edu`.
Replace `v1.2.3` below with the release tag. Confirm that the tag resolves to the
original Release run's commit; do not substitute current `main`. The command
reads the tagged commit and the GitHub release's prerelease flag, preserving
the payload types needed for versioned deployment and stable-release selection.

```bash
(
  set -eu
  tag=v1.2.3
  sha=$(gh api "repos/az-digital/design/commits/$tag" --jq .sha)
  prerelease=$(gh api "repos/az-digital/design/releases/tags/$tag" --jq .prerelease)
  gh api --method POST repos/az-digital/digital.arizona.edu/dispatches \
    -f event_type=az_design_release \
    -f "client_payload[sha]=$sha" \
    -f "client_payload[tag]=$tag" \
    -f "client_payload[version]=${tag#v}" \
    -F "client_payload[prerelease]=$prerelease"
)
```

#### Retrying GitHub Pages and verifying recovery

If the generated site was committed successfully but the separate
`pages-build-deployment` run failed, open that Pages run in GitHub Actions and
choose **Re-run all jobs**. Alternatively, request a Pages rebuild with an
appropriately authorized GitHub CLI account:

```bash
gh api --method POST repos/az-digital/digital.arizona.edu/pages/builds
```

Repeating the Storybook deployment may produce no changes and no new push,
so it does not reliably retry Pages publication. Confirm that Pages publishes
the deployment commit, or a later commit containing its changes, then check
the public versioned site and the expected `latest` and `next` aliases. Their
`release.json` files record the source SHA and prerelease flag; aliases may
correctly point to a newer release rather than the one being recovered.

## Deprecation and migration

Announce a token's deprecation in a minor release, mark it in machine-readable
token data, and show its deprecated status in Storybook. Keep it available for
the rest of that major version. It may be removed in the next major release;
for example, a token deprecated in `1.2.0` may be removed in `2.0.0`.

Provide migration guidance identifying the deprecated token, its replacement
when available, and the changes consumers need to make. Release notes should
point to that guidance. An agent migration skill may supplement the written
instructions when useful.

## Support

Only the latest minor release of the current major is supported. For example,
after `1.4.0` is released, fixes target `1.4.x`, not `1.3.x`. After `2.0.0`,
the `1.x` line is no longer supported.

Prerelease feedback and bug reports are handled on a best-effort basis; fixes
are not guaranteed.

## Figma version identification

Designers should be able to identify one file-wide target design-system version
for a Figma file. Mark the file as mixed or unverified when its tokens and
components do not all match the target or their sources are unknown. How to
record and verify the target, and how to represent unreleased sources, is still
being decided.
