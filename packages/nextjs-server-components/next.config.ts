import type { NextConfig } from 'next';

const config: NextConfig = {
  // The repository root, where npm workspaces install the packages.
  turbopack: { root: new URL('../..', import.meta.url).pathname },
};

export default config;
