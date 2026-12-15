import StyleDictionary from 'style-dictionary';

const camelCase = (value) => value.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());

const setNestedValue = (target, path, value) => {
  const [current, ...rest] = path;
  if (!current) return;
  if (rest.length === 0) {
    target[camelCase(current)] = value;
    return;
  }
  target[camelCase(current)] ??= {};
  setNestedValue(target[camelCase(current)], rest, value);
};

const buildCssVariableTree = (dictionary) => {
  const tree = {};
  dictionary.allTokens.forEach((token) => {
    setNestedValue(tree, token.path.slice(1), `var(--${token.path.join('-')})`);
  });
  return tree;
};

/**
 * How each token is referenced from the JavaScript/TypeScript outputs:
 * `az.color.brand.red` for the `az` object those custom formats export. A part
 * that's only a number takes brackets (`az.spacing[100]`), and one that isn't a
 * valid name otherwise, including a number with a leading zero, is quoted
 * (`az.size["2xl"]`, `az.spacing["025"]`), so the reference is valid
 * code. Read by @az-digital/storybook-addon-tokens to show each output's
 * reference; Style Dictionary itself ignores it.
 */
const jsReference = (token) =>
  token.path
    .slice(1)
    .map(camelCase)
    .reduce((reference, part) => {
      if (/^(0|[1-9]\d*)$/.test(part)) return `${reference}[${part}]`;
      if (/^[A-Za-z_$][\w$]*$/.test(part)) return `${reference}.${part}`;
      return `${reference}[${JSON.stringify(part)}]`;
    }, 'az');

const renderType = (value, indent = 0) => {
  const spacing = ' '.repeat(indent);
  const childSpacing = ' '.repeat(indent + 2);
  const entries = Object.entries(value);
  return `{
${entries.map(([key, child]) => `${childSpacing}${JSON.stringify(key)}: ${typeof child === 'string' ? 'string' : renderType(child, indent + 2)}`).join(',\n')}
${spacing}}`;
};

/**
 * tokens.json is Tokens Studio's sync file, where the top-level `az` is a token set and
 * references leave it out (`{color.brand.red}`). Style Dictionary keeps the set as the
 * first part of every path (`az.color.brand.red`), so this adds the set name back to each
 * reference before they're resolved.
 */
const withSetName = (node, set) => {
  if (typeof node === 'string') return node.replace(new RegExp(`\\{(?!${set}\\.)([^}]+)\\}`, 'g'), `{${set}.$1}`);
  if (Array.isArray(node)) return node.map((child) => withSetName(child, set));
  if (node && typeof node === 'object') return Object.fromEntries(Object.entries(node).map(([key, child]) => [key, withSetName(child, set)]));
  return node;
};

/** Type sizes are written in px in tokens.json, matching Figma, and output in rem for code. */
const REM_CATEGORIES = new Set(['font-size', 'line-height']);
const BASE_FONT_SIZE = 16;
const PX = /^(-?\d*\.?\d+)px$/;
const round = (number) => Number(number.toFixed(4));
const pxToRem = (px) => `${round(px / BASE_FONT_SIZE)}rem`;

/**
 * The fluid type scale. Every `*-min` token under `font-size.fluid` is a
 * heading's smallest (mobile) value; the token with the
 * same path outside `fluid` and without `-min` is its largest (desktop) value. For
 * each pair this adds a token without `-min`, such as `font-size.fluid.h1`, that
 * grows from the smallest value at the `sm` breakpoint to the largest at `xl`:
 * `clamp(min, calc(rem + vw), max)`. The bounds stay references to the two tokens.
 * The `calc()` changes nothing in CSS; it keeps Sass compilers that evaluate the
 * arguments, such as libsass, from failing with "Incompatible units: 'vw' and 'rem'".
 * When both values are the same, the token is an alias of the largest value.
 * Heading line heights are ratios of the font size, so they need no fluid
 * tokens; a `line-height.fluid` group would be handled the same way.
 *
 * That value is worked out once, where `:root` declares it, so it can't follow a
 * theme that overrides either end further down the page. Each fluid token also
 * records its two ends in `$extensions['az.fluid']`, and the `css/variables-themed`
 * format below uses them to declare it again on every `[data-az-theme]` element.
 */
const addFluidType = (dictionary) => {
  const set = dictionary.az;
  const px = (token) => Number(PX.exec(token?.$value ?? '')?.[1]);
  const fromWidth = px(set.breakpoint?.sm);
  const toWidth = px(set.breakpoint?.xl);
  if (!Number.isFinite(fromWidth) || !Number.isFinite(toWidth) || fromWidth >= toWidth) {
    throw new Error(`Fluid type: breakpoint.sm and breakpoint.xl must be increasing px values (got ${set.breakpoint?.sm?.$value} and ${set.breakpoint?.xl?.$value})`);
  }
  const walk = (group, path, category) => {
    Object.entries({ ...group }).forEach(([key, node]) => {
      if (!node || typeof node !== 'object' || key.startsWith('$')) return;
      if (!('$value' in node)) return walk(node, [...path, key], category);
      if (!key.endsWith('-min')) return;
      const name = key.slice(0, -'-min'.length);
      const maxPath = [category, ...path, name];
      const max = maxPath.reduce((node, part) => node?.[part], set);
      const min = px(node);
      const largest = px(max);
      if (Number.isNaN(min) || Number.isNaN(largest)) throw new Error(`Fluid type: ${[category, 'fluid', ...path, key].join('.')} needs a px value and a px token at ${maxPath.join('.')}`);
      const minRef = `{${[category, 'fluid', ...path, key].join('.')}}`;
      const maxRef = `{${maxPath.join('.')}}`;
      const range = `${node.$value} at ${fromWidth}px wide to ${max.$value} at ${toWidth}px`;
      const $extensions = { 'az.fluid': { min: [category, 'fluid', ...path, key], max: maxPath } };
      if (min === largest) {
        group[name] = { $value: maxRef, $description: `Fluid type scale: the same at every width (${max.$value}).`, $extensions };
        return;
      }
      const slope = (largest - min) / (toWidth - fromWidth);
      const intercept = min - slope * fromWidth;
      group[name] = {
        $value: `clamp(${minRef}, calc(${pxToRem(intercept)} + ${round(slope * 100)}vw), ${maxRef})`,
        $description: `Fluid type scale: ${range}.`,
        $extensions,
      };
    });
  };
  REM_CATEGORIES.forEach((category) => {
    if (set[category]?.fluid) walk(set[category].fluid, [], category);
  });
  return dictionary;
};

/** A fluid token's two ends, as recorded by `addFluidType`. */
const fluidEnds = (token) => token.$extensions?.['az.fluid'] ?? token.original?.$extensions?.['az.fluid'];
const cssVar = (path) => `var(--az-${path.join('-')})`;

/**
 * `progress()` and `calc()` with a number from it are what the theme-following
 * formula needs. A browser without them would find the declaration invalid only
 * when it's used, and drop it, so the formula sits behind this test instead.
 */
const SUPPORTS_PROGRESS = '(width: calc(1px * progress(1, 0, 2)))';

/**
 * `css/variables`, then the fluid type scale declared again on `:root` and on
 * every `[data-az-theme]` element (the design system's theme hook, which can be on
 * `<html>` or on any element inside the page). A custom property's value is worked
 * out where it's declared, so this is what lets the fluid tokens follow a theme
 * that overrides the mobile (`*-min`) or desktop token: they're worked out again
 * from that element's values, on the same breakpoints.
 *
 * Browsers without `progress()` keep the `:root` value, so outside a theme
 * nothing changes. Inside a nested theme they get its mobile value, then its
 * desktop value from the `xl` breakpoint.
 */
const cssVariablesThemed = async (args) => {
  const base = await StyleDictionary.hooks.formats['css/variables'](args);
  const fluid = args.dictionary.allTokens.filter(fluidEnds);
  if (fluid.length === 0) return base;
  const set = args.dictionary.tokens.az;
  const [fromWidth, toWidth] = [set.breakpoint.sm, set.breakpoint.xl].map((token) => token.$value ?? token.value);
  const declare = (indent, value) => fluid.map((token) => `${indent}--${token.name}: ${value(fluidEnds(token))};`).join('\n');
  const progress = `clamp(0, progress(100vw, ${cssVar(['breakpoint', 'sm'])}, ${cssVar(['breakpoint', 'xl'])}), 1)`;
  return `${base}
/*
 * The fluid type scale again, on every [data-az-theme] element, so it follows a
 * theme that overrides the mobile (*-min) or desktop token: from the mobile value
 * at ${fromWidth} wide to the desktop value at ${toWidth}.
 */
@supports ${SUPPORTS_PROGRESS} {
  :root,
  [data-az-theme] {
${declare('    ', ({ min, max }) => `calc(${cssVar(min)} + (${cssVar(max)} - ${cssVar(min)}) * ${progress})`)}
  }
}

/* Without progress(), a nested theme gets its mobile value, then its desktop value from ${toWidth}. */
@supports not ${SUPPORTS_PROGRESS} {
  [data-az-theme]:not(:root) {
${declare('    ', ({ min }) => cssVar(min))}
  }

  @media (min-width: ${toWidth}) {
    [data-az-theme]:not(:root) {
${declare('      ', ({ max }) => cssVar(max))}
    }
  }
}
`;
};

export default {
  source: ['tokens.json'],
  preprocessors: ['fluid-type', 'tokens-studio-set-references'],
  hooks: {
    preprocessors: {
      'fluid-type': addFluidType,
      'tokens-studio-set-references': (dictionary) =>
        Object.fromEntries(Object.entries(dictionary).map(([key, value]) => [key, key.startsWith('$') ? value : withSetName(value, key)])),
    },
    transforms: {
      'size/type-px-to-rem': {
        type: 'value',
        filter: (token) => REM_CATEGORIES.has(token.path[1]) && PX.test(String(token.$value ?? token.value)),
        transform: (token) => pxToRem(Number(PX.exec(String(token.$value ?? token.value))[1])),
      },
      // In Sass, a fluid token is its CSS custom property, so it follows themes
      // the same way (see css/variables-themed). Needs tokens.css on the page.
      'scss/fluid-as-custom-property': {
        type: 'value',
        // Runs on tokens with references too, after they're resolved.
        transitive: true,
        filter: (token) => Boolean(fluidEnds(token)),
        transform: (token) => `var(--${token.path.join('-')})`,
      },
    },
    formats: {
      'javascript/variables': ({ dictionary }) => `export const az = ${JSON.stringify(buildCssVariableTree(dictionary), null, 2)};\n`,
      'typescript/declarations': ({ dictionary }) => `export const az: ${renderType(buildCssVariableTree(dictionary))};\n`,
      'css/variables-themed': cssVariablesThemed,
    },
  },
  platforms: {
    css: {
      transformGroup: 'css',
      transforms: ['size/type-px-to-rem'],
      buildPath: 'dist/',
      files: [
        {
          destination: 'tokens.css',
          format: 'css/variables-themed',
          options: {
            tokenReference: (token) => `var(--${token.name})`,
            tokenValue: (token) => {
              const value = token.original.$value;
              return typeof value === 'string' && value.includes('{')
                ? value.replace(/\{([^}]+)\}/g, (_, reference) => `var(--${reference.replaceAll('.', '-')})`)
                : token.$value;
            },
            selector: ':root',
            showFileHeader: false,
            // A custom format, so tell @az-digital/storybook-addon-tokens how each
            // token is referenced and written, references included, as css/variables does.
            tokenReference: (token) => `var(--${token.name})`,
            tokenValue: (token) => {
              const source = String(token.original?.$value ?? '');
              return /\{[^}]+\}/.test(source) ? source.replace(/\{([^}]+)\}/g, (_, path) => `var(--${path.split('.').join('-')})`) : token.$value;
            },
            // Keep aliases as var() references, so the alias chain from tokens.json
            // survives into the CSS and overriding one variable updates its dependents.
            outputReferences: true,
          },
        },
      ],
    },
    scss: {
      transformGroup: 'scss',
      transforms: ['size/type-px-to-rem', 'scss/fluid-as-custom-property'],
      buildPath: 'dist/',
      files: [
        {
          destination: 'tokens.scss',
          format: 'scss/variables',
          options: {
            showFileHeader: false,
            // Same for Sass: aliases stay as $variable references (Style Dictionary
            // orders them so each is defined before use). Fluid tokens are the
            // exception: they point at their CSS custom property instead.
            outputReferences: (token) => !fluidEnds(token),
          },
        },
      ],
    },
    javascript: {
      transformGroup: 'js',
      buildPath: 'dist/',
      files: [
        {
          destination: 'tokens.vars.js',
          format: 'javascript/variables',
          options: {
            tokenReference: jsReference,
            // What that export holds for each token: its CSS custom property.
            tokenValue: (token) => `var(--${token.path.join('-')})`,
          },
        },
      ],
    },
    typescript: {
      transformGroup: 'js',
      buildPath: 'dist/',
      files: [
        {
          destination: 'tokens.vars.d.ts',
          format: 'typescript/declarations',
          options: {
            tokenReference: jsReference,
          },
        },
      ],
    },
  },
};
