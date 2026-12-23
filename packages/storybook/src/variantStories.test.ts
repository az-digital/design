import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { checkVariantArgs } from '@az-digital/storybook-addon-libraries/design-contracts';

const storybookDir = fileURLToPath(new URL('../', import.meta.url));
const contractsDir = fileURLToPath(new URL('../../contracts/contracts/', import.meta.url));

/** Each contract option, such as `color.outline-red`, for a component with a contract. */
function contractOptions(component: string) {
  const file = resolve(contractsDir, `${component}.contract.json`);
  if (!existsSync(file)) return undefined;
  const { variants = {} } = JSON.parse(readFileSync(file, 'utf8')) as { variants?: Record<string, { options?: Record<string, unknown> }> };
  return Object.entries(variants).flatMap(([axis, { options = {} }]) => Object.keys(options).map((option) => `${axis}.${option}`));
}

const stringProperties = (node: ts.Node) =>
  ts.isObjectLiteralExpression(node)
    ? node.properties.flatMap((member) =>
      ts.isPropertyAssignment(member) && ts.isStringLiteralLike(member.initializer)
        ? [[ts.isStringLiteralLike(member.name) ? member.name.text : member.name.getText(), member.initializer.text] as const]
        : [])
    : [];

/**
 * What a story file says about its variants: the options its `variantStory`
 * calls show, and the ones its `noStory` parameter leaves out, with reasons.
 */
export function readVariantStories(source: string) {
  const file = ts.createSourceFile('story.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const shown: string[] = [];
  const noStory: Record<string, string> = {};
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'variantStory' && node.arguments[0]) {
      shown.push(...stringProperties(node.arguments[0]).map(([axis, option]) => `${axis}.${option}`));
    }
    if (ts.isPropertyAssignment(node) && node.name.getText() === 'noStory') {
      for (const [option, reason] of stringProperties(node.initializer)) noStory[option] = reason;
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return { shown: new Set(shown), noStory };
}

const storyFiles = Object.entries(
  import.meta.glob('../stories/**/*.stories.{ts,tsx,js,jsx,mjs}', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>,
).flatMap(([path, source]) => {
  const component = source.match(/componentStories\(\s*(['"])([^'"]+)\1/)?.[2];
  const options = component ? contractOptions(component) : undefined;
  return options ? [{ path: relative(storybookDir, resolve(storybookDir, 'src', path)), component, options, source }] : [];
});

describe('a story for each contract option', () => {
  it('finds component stories with contracts', () => {
    expect(storyFiles.map(({ component }) => component)).toContain('button');
  });

  it.each(storyFiles.map((file) => [file.path, file] as const))('%s', (_path, { component, options, source }) => {
    const { shown, noStory } = readVariantStories(source);
    for (const option of options) {
      expect(shown.has(option) || Boolean(noStory[option]?.trim()), `${component}: add \`export const … = variantStory({ ${option.replace('.', ": '")}' }, args)\`, or list "${option}" in designContracts.noStory with the reason`).toBe(true);
    }
    for (const option of Object.keys(noStory)) {
      expect(options, `${component}: designContracts.noStory lists "${option}", which isn't a contract option`).toContain(option);
      expect(shown.has(option), `${component}: "${option}" has a story, so take it out of designContracts.noStory`).toBe(false);
    }
  });
});

/** The exported stories a story file shows in the sidebar: those not tagged '!dev'. */
function sidebarStories(source: string) {
  const file = ts.createSourceFile('story.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  return file.statements.flatMap((statement) => {
    if (!ts.isVariableStatement(statement) || !statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)) return [];
    return statement.declarationList.declarations.flatMap((declaration) => {
      let node = declaration.initializer;
      while (node && (ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isParenthesizedExpression(node))) node = node.expression;
      const isStory = node && (ts.isObjectLiteralExpression(node) || (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'variantStory'));
      if (!isStory || declaration.name.getText() === 'meta') return [];
      const tags = node && ts.isObjectLiteralExpression(node)
        ? node.properties.find((member): member is ts.PropertyAssignment => ts.isPropertyAssignment(member) && member.name.getText() === 'tags')
        : undefined;
      return tags?.initializer.getText().includes("'!dev'") ? [] : [declaration.name.getText()];
    });
  });
}

// Like Button: the component has its own place in the sidebar, with its docs
// page and a story per option; only its Default story, which the docs page
// shows, stays out of the sidebar.
describe('component stories in the sidebar', () => {
  const files = Object.entries(
    import.meta.glob('../stories/**/*.stories.{ts,tsx,js,jsx,mjs}', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>,
  ).filter(([, source]) => /componentStories\(/.test(source));

  it.each(files.map(([path, source]) => [relative(storybookDir, resolve(storybookDir, 'src', path)), source] as const))('%s', (_path, source) => {
    const metaTags = source.match(/^ {2}tags: \[([^\]]*)\]/m)?.[1] ?? '';
    expect(metaTags, "put '!dev' on the Default story, not on the whole file, so the component shows in the sidebar like Button").not.toContain("'!dev'");
    expect(sidebarStories(source).length, 'add a story that shows in the sidebar, as Button and Card have').toBeGreaterThan(0);
  });
});

describe('reading variant stories', () => {
  it('reads variantStory calls and noStory reasons', () => {
    const { shown, noStory } = readVariantStories(`
      const meta = { ...componentStories('button', { props, parameters: { designContracts: { noStory: { 'color.blue': 'Not in Figma.' } } } }) };
      export const Small = variantStory<Args>({ color: 'red', size: 'small' }, { Size: 'Small' });
      export const White: Story = { ...variantStory({ color: 'outline-white' }), name: 'White' };
    `);
    expect([...shown]).toEqual(['color.red', 'size.small', 'color.outline-white']);
    expect(noStory).toEqual({ 'color.blue': 'Not in Figma.' });
  });
});

describe('variant story args', () => {
  const parameters = { azLibraries: { component: 'button', props: (args: { Style?: string }) => ({ color: args.Style === 'Outline' ? 'outline-red' : 'red', size: undefined }) } };

  it('accepts args that draw the variant', () => {
    expect(() => checkVariantArgs({ id: 'button--outline-red', args: { Style: 'Outline' }, parameters }, { color: 'outline-red' })).not.toThrow();
  });

  it('fails when the args draw another variant', () => {
    expect(() => checkVariantArgs({ id: 'button--outline-red', args: {}, parameters }, { color: 'outline-red' }))
      .toThrow('its variant has color "outline-red", but its args draw color "red"');
  });
});
