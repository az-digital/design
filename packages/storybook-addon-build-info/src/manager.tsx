// Manager entry: the Design system build toolbar.
// Default React import: Storybook bundles manager entries with the classic JSX runtime.
import React from 'react';
import { addons, types, useStorybookApi, useStorybookState } from 'storybook/manager-api';
import { BuildInfoTool } from './BuildInfoTool';

function BuildInfoManager() {
  const api = useStorybookApi();
  const { storyId, refId } = useStorybookState();
  const entry = storyId && !refId ? api.getData(storyId) : undefined;
  const editorAvailable = 'CONFIG_TYPE' in globalThis && globalThis.CONFIG_TYPE === 'DEVELOPMENT';
  return React.createElement(BuildInfoTool, {
    build: globalThis.AZ_DESIGN_BUILD,
    importPath: entry?.importPath,
    storiesImports: entry?.storiesImports,
    tags: entry?.tags,
    onOpenInEditor: editorAvailable ? (file: string) => {
      void api.openInEditor({ file: `../../${file}` });
    } : undefined,
  });
}

addons.register('az-design/build-info', () => {
  addons.add('az-design/build-info/tool', {
    type: types.TOOLEXTRA,
    title: 'Design system build',
    match: ({ viewMode, tabId }) => !tabId && (viewMode === 'story' || viewMode === 'docs'),
    render: () => React.createElement(BuildInfoManager),
  });
});
