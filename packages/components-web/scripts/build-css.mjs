import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Features, transform } from 'lightningcss';

const sourceDir = new URL('../src/', import.meta.url);
const outputDir = new URL('../dist/', import.meta.url);
const tokensUrl = new URL('../../tokens/tokens.json', import.meta.url);

const readBreakpoints = (tokens) => {
  const breakpointTokens = tokens.az?.breakpoint;
  if (!breakpointTokens || typeof breakpointTokens !== 'object') {
    throw new Error('CSS build: tokens.json must define az.breakpoint tokens');
  }

  return Object.entries(breakpointTokens).map(([name, token]) => {
    const value = token?.$value;
    if (typeof value !== 'string' || !/^\d+(?:\.\d+)?px$/.test(value) || Number.parseFloat(value) <= 0) {
      throw new Error(`CSS build: az.breakpoint.${name} must be a positive px value`);
    }
    return [`--az-breakpoint-${name}`, `(min-width: ${value})`];
  });
};

const checkMediaReferences = (source, filename, breakpoints) => {
  for (const [, name] of source.matchAll(/@media\s*\(\s*(--az-breakpoint-[a-z0-9-]+)\s*\)/g)) {
    if (!breakpoints.has(name)) {
      throw new Error(`${filename}: unknown breakpoint media query ${name}`);
    }
  }
};

const compileCss = (sources, breakpoints, minify) => {
  const definitions = breakpoints
    .map(([name, query]) => `@custom-media ${name} ${query};`)
    .join('\n');
  const code = [
    definitions,
    ...sources.map(({ source }) => source),
  ].join('\n\n');

  const result = transform({
    filename: 'components-web.css',
    code: Buffer.from(code),
    drafts: { customMedia: true },
    include: Features.CustomMediaQueries | Features.MediaQueries,
    minify,
  });
  if (result.warnings.length > 0) {
    throw new Error(`CSS build:\n${result.warnings.map(({ message }) => `- ${message}`).join('\n')}`);
  }
  return result.code;
};

const tokenSource = JSON.parse(await readFile(tokensUrl, 'utf8'));
const breakpoints = readBreakpoints(tokenSource);
const breakpointNames = new Set(breakpoints.map(([name]) => name));
const sourceFiles = ['layout.css', 'typography.css'];
const sources = await Promise.all(sourceFiles.map(async (filename) => {
  const source = await readFile(new URL(filename, sourceDir), 'utf8');
  checkMediaReferences(source, filename, breakpointNames);
  return { filename, source };
}));

const outputs = [];
for (const { filename, source } of sources) {
  const name = filename.replace(/\.css$/, '');
  outputs.push(
    [`${name}.css`, compileCss([{ source }], breakpoints, false)],
    [`${name}.min.css`, compileCss([{ source }], breakpoints, true)],
  );
}
outputs.push(
  ['components.css', compileCss(sources, breakpoints, false)],
  ['components.min.css', compileCss(sources, breakpoints, true)],
);

// layout.css as a JavaScript module too, for elements to adopt in their shadow
// roots, which the page's stylesheets don't reach.
const layout = sources.find(({ filename }) => filename === 'layout.css');
outputs.push(
  ['layout.styles.js', `// Built from src/layout.css by scripts/build-css.mjs.\nexport default ${JSON.stringify(compileCss([layout], breakpoints, true).toString())};\n`],
  ['layout.styles.d.ts', '/** The built layout.css, for an element\'s shadow root. */\ndeclare const layoutStyles: string;\nexport default layoutStyles;\n'],
);

// dist/ also holds the JavaScript build, so only this build's own files are replaced.
await mkdir(outputDir, { recursive: true });
await Promise.all(outputs.map(([filename]) => rm(new URL(filename, outputDir), { force: true })));
await Promise.all(outputs.map(([filename, contents]) => writeFile(new URL(filename, outputDir), contents)));

console.log(`Built ${sourceFiles.length} CSS entry points and combined stylesheets in ${fileURLToPath(outputDir)}`);
