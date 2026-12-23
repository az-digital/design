// Storybook bundles manager entries with the classic JSX runtime.
import React from 'react';
import { Badge, Button, PopoverProvider } from 'storybook/internal/components';
import { styled } from 'storybook/theming';
import type { BuildInfo } from './node/buildInfo.ts';

declare global {
  var AZ_DESIGN_BUILD: BuildInfo | undefined;
}

const labels: Record<BuildInfo['kind'], string> = {
  release: 'Release',
  prerelease: 'Prerelease',
  preview: 'Preview',
  local: 'Local',
};

const statuses = {
  release: 'positive',
  prerelease: 'warning',
  preview: 'active',
  local: 'neutral',
} as const;

// Storybook's "active" badge is #479dff text on a #233952 fill in the dark theme, which is 4.24:1.
// Text this small needs 4.5:1, so use a lighter blue there (5.05:1).
const StatusBadge = styled(Badge)(({ theme, status }) =>
  theme.base === 'dark' && status === 'active' ? { color: '#66adff' } : {},
);

export function buildLabel(build: BuildInfo) {
  if (build.version) return `v${build.version}`;
  if (build.pullRequest) return `PR #${build.pullRequest}`;
  if (build.kind === 'preview') return build.branch ?? build.commit?.slice(0, 7) ?? 'Unknown revision';
  return 'Development';
}

function sourceUrl(build: BuildInfo, path: string): string | undefined {
  const parts = path.split('/');
  if (!build.sourceRef || parts.some((part) => !part || part === '.' || part === '..')) return undefined;
  return `${build.repositoryUrl}/blob/${encodeURIComponent(build.sourceRef)}/${parts.map(encodeURIComponent).join('/')}`;
}

function storySourceUrl(build: BuildInfo, importPath?: string): string | undefined {
  if (!importPath?.startsWith('./stories/')) return undefined;
  return sourceUrl(build, `packages/storybook/${importPath.slice(2)}`);
}

const Panel = styled.div(({ theme }) => ({
  padding: 12,
  minWidth: 260,
  maxWidth: 360,
  fontSize: theme.typography.size.s2,
  '& h2, & h3': { margin: '0 0 4px', fontSize: theme.typography.size.s2, fontWeight: theme.typography.weight.bold },
  '& p': { margin: '0 0 8px', color: theme.textMutedColor },
  '& dl': { display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 12px', alignItems: 'baseline', margin: '0 0 8px' },
  '& dt': { color: theme.textMutedColor },
  '& dd': { margin: 0, overflowWrap: 'anywhere' },
  '& ul': { margin: '0 0 8px', paddingLeft: 16 },
  // Each link is at least 24px tall, the WCAG 2.2 minimum target size (2.5.8).
  '& a': { color: theme.color.secondary, display: 'inline-block', minHeight: 24, lineHeight: '24px' },
}));

type SourceContext = {
  importPath?: string;
  storiesImports?: readonly string[];
  tags?: readonly string[];
  onOpenInEditor?: (file: string) => void;
};

function BuildDetails({ build, importPath, storiesImports = [], tags = [], onOpenInEditor }: SourceContext & { build: BuildInfo }) {
  const pageUrl = storySourceUrl(build, importPath);
  const stories = [...new Set(storiesImports)]
    .map((path) => ({ path, url: storySourceUrl(build, path) }))
    .filter((story): story is { path: string; url: string } => Boolean(story.url));
  const libraries = build.libraries
    .filter((library) => tags.includes(`lib:${library.key}`))
    .map((library) => ({ ...library, url: sourceUrl(build, library.path) }))
    .filter((library): library is typeof library & { url: string } => Boolean(library.url));
  const commit = build.commit && (build.commitOnGitHub
    ? <a href={`${build.repositoryUrl}/commit/${build.commit}`} target="_blank" rel="noreferrer">{build.commit.slice(0, 7)}</a>
    : build.commit.slice(0, 7));
  const openLocally = build.kind === 'local' && onOpenInEditor;
  const sourceLink = (path: string, url: string, label: string) => openLocally
    ? <Button variant="ghost" padding="small" onClick={() => openLocally(path)}>{label} (open in editor)</Button>
    : <a href={url} target="_blank" rel="noreferrer">{label}</a>;

  return (
    <Panel>
      <h2>Arizona Digital Design System</h2>
      <p>
        {build.kind === 'release' && 'Stable release.'}
        {build.kind === 'prerelease' && 'Prerelease.'}
        {build.kind === 'preview' && 'Unreleased review build.'}
        {build.kind === 'local' && 'Local development build; it may contain unpublished changes. Git details reflect when Storybook started.'}
      </p>
      <dl>
        <dt>Version</dt><dd>{build.version ?? 'Not released'}</dd>
        <dt>Tag</dt><dd>{build.tag
          ? <a href={`${build.repositoryUrl}/releases/tag/${encodeURIComponent(build.tag)}`} target="_blank" rel="noreferrer">{build.tag}</a>
          : 'Not recorded'}</dd>
        <dt>Branch</dt><dd>{build.branch ?? 'Not recorded'}</dd>
        {build.pullRequest && (
          <><dt>Pull request</dt><dd><a href={`${build.repositoryUrl}/pull/${build.pullRequest}`} target="_blank" rel="noreferrer">#{build.pullRequest}</a></dd></>
        )}
        <dt>Built from</dt><dd>{commit ?? 'Unknown'}{build.uncommittedChanges && ' (uncommitted changes)'}</dd>
      </dl>
      {build.kind === 'preview' && build.pullRequest && build.sourceRef && build.sourceRef !== build.commit && (
        <p>Built as a test merge into main; source links show the pull request's head commit, which may differ from this preview.</p>
      )}
      {build.kind === 'local' && (
        <p>{openLocally
          ? 'Source actions open files from this local checkout in your editor.'
          : `Source links point to ${build.sourceRef}, which may differ from this local build.`}</p>
      )}
      {!build.sourceRef && <p>The source revision is unavailable for this build.</p>}
      {(pageUrl || stories.length > 0 || libraries.length > 0) && (
        <>
          <h3>Source for this page</h3>
          <ul>
            {pageUrl && importPath && <li>{sourceLink(`packages/storybook/${importPath.slice(2)}`, pageUrl, 'Page source')}</li>}
            {stories.map((story) => (
              <li key={story.path}>{sourceLink(`packages/storybook/${story.path.slice(2)}`, story.url, `Story source: ${story.path.split('/').pop()}`)}</li>
            ))}
            {libraries.map((library) => (
              <li key={library.key}>{sourceLink(library.path, library.url, `${library.title} adapter`)}</li>
            ))}
          </ul>
        </>
      )}
      {build.version && (
        <>
          <h3>Packages for version {build.version}</h3>
          <ul>
            {build.packages.map((pkg) => (
              <li key={pkg.name}><a href={pkg.url} target="_blank" rel="noreferrer">{pkg.name}</a></li>
            ))}
          </ul>
          <p>Package links open their GitHub Packages pages, not a specific version.</p>
        </>
      )}
      <a href={build.repositoryUrl} target="_blank" rel="noreferrer">Repository</a>
      {' · '}
      <a href={`${build.repositoryUrl}/releases`} target="_blank" rel="noreferrer">All releases</a>
    </Panel>
  );
}

export function BuildInfoTool({ build, ...source }: SourceContext & { build?: BuildInfo }) {
  if (!build) return <Button disabled>Build information unavailable</Button>;
  const label = buildLabel(build);

  return (
    <PopoverProvider ariaLabel="Design system build" placement="bottom-end" popover={<BuildDetails build={build} {...source} />}>
      <Button variant="ghost" padding="small" ariaLabel={`Design system build: ${labels[build.kind]} ${label}`}>
        <StatusBadge status={statuses[build.kind]} compact>{labels[build.kind]}</StatusBadge>
        {/* The space keeps the visible text ("Release v1.2.3") inside the accessible name. */}
        {' '}{label}
      </Button>
    </PopoverProvider>
  );
}
