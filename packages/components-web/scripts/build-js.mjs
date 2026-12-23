// Builds the package's JavaScript for publishing, after build-css.mjs:
// - dist/index.js: the elements as one ES module, with Lit left as an import for
//   the site's bundler to share. Design token values are built in.
// - dist/cdn/components-web.js: the same, with Lit built in and minified, for a
//   <script type="module"> on a page with no bundler.
// - dist/types/: TypeScript declarations, including react.d.ts, the elements'
//   JSX types for React.
import { execFileSync } from 'node:child_process';
import { rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const packageDir = fileURLToPath(new URL('..', import.meta.url));
const shared = {
  absWorkingDir: packageDir,
  entryPoints: ['src/index.ts'],
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  legalComments: 'none',
  logLevel: 'warning',
};

await Promise.all(['dist/index.js', 'dist/cdn', 'dist/types'].map((path) =>
  rm(new URL(`../${path}`, import.meta.url), { recursive: true, force: true })));

await build({ ...shared, outfile: 'dist/index.js', external: ['lit', 'lit/*'] });
await build({ ...shared, outfile: 'dist/cdn/components-web.js', minify: true });

execFileSync('npx', ['tsc', '-p', 'tsconfig.build.json'], { cwd: packageDir, stdio: 'inherit' });

console.log(`Built the JavaScript, CDN bundle and types in ${packageDir}dist/`);
