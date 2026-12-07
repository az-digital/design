import type { CSSProperties } from 'react';
import { getTokenData, Token } from '@az-digital/storybook-addon-tokens';

const LEVELS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const;

const TABLE_STYLE: CSSProperties = {
  borderCollapse: 'collapse',
  margin: '16px 0',
  minWidth: '100%',
};

const CELL_STYLE: CSSProperties = {
  padding: '8px 12px',
  textAlign: 'left',
  verticalAlign: 'top',
};

/** The level column stays narrow; the three token columns share the rest evenly. */
const LEVEL_COLUMN_STYLE: CSSProperties = { ...CELL_STYLE, width: '1%', whiteSpace: 'nowrap' };
const COLUMN_STYLE: CSSProperties = { ...CELL_STYLE, width: '33%' };

/** The level's header spans its sample row and token row. */
const LEVEL_CELL_STYLE: CSSProperties = { ...CELL_STYLE, paddingTop: 16 };

/** The sample spans the token columns; the token row under it shares its level. */
const SAMPLE_CELL_STYLE: CSSProperties = {
  ...CELL_STYLE,
  borderBottom: 'none',
  paddingTop: 16,
};

const TOKEN_CELL_STYLE: CSSProperties = {
  ...CELL_STYLE,
  borderTop: 'none',
  paddingBottom: 16,
};

const STACK_STYLE: CSSProperties = {
  display: 'grid',
  gap: 4,
  justifyItems: 'start',
  whiteSpace: 'nowrap',
};

/** A token's pill, or its name when the token isn't in the catalog. */
function TokenPill({ token }: { token: string }) {
  const data = getTokenData(token);
  return data ? <Token data={data} /> : <code>{token}</code>;
}

/** The value a token resolves to, as tokens.json writes it (`44px`). */
const valueOf = (token: string) => getTokenData(token)?.value ?? '';

/**
 * One heading scale: each level's sample set in its fluid size and line height,
 * and the tokens behind it. The sample is hidden from screen readers, which read
 * each level's header with its tokens. `family` is `sans` (Proxima Nova, whose tokens have no
 * family part) or `serif` (Garamond Premier Pro).
 */
export function TypeScale({ family }: { family: 'sans' | 'serif' }) {
  const part = family === 'serif' ? 'serif.' : '';
  const fontFamily = family === 'serif' ? 'var(--az-font-family-serif)' : 'var(--az-font-family-sans-serif)';

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={TABLE_STYLE}>
        <thead>
          <tr>
            <th style={LEVEL_COLUMN_STYLE}>Level</th>
            <th style={COLUMN_STYLE}>Mobile, at 576px and narrower</th>
            <th style={COLUMN_STYLE}>Desktop, at 1200px and wider</th>
            <th style={COLUMN_STYLE}>Fluid, in between</th>
          </tr>
        </thead>
        {LEVELS.map((level) => {
          const size = `az.font-size.${part}${level}`;
          const lineHeight = `az.line-height.${part}${level}`;
          const minSize = `az.font-size.fluid.${part}${level}-min`;
          const minLineHeight = `az.line-height.fluid.${part}${level}-min`;
          const fluidSize = `az.font-size.fluid.${part}${level}`;
          const fluidLineHeight = `az.line-height.fluid.${part}${level}`;
          const cssName = (token: string) => `var(--${token.replaceAll('.', '-')})`;
          return (
            <tbody key={level}>
              <tr>
                <th scope="rowgroup" rowSpan={2} style={LEVEL_CELL_STYLE}>{level.toUpperCase()}</th>
                <td colSpan={3} style={SAMPLE_CELL_STYLE}>
                  {/* A visual sample only: screen readers get the level and its tokens. */}
                  <span
                    aria-hidden="true"
                    style={{
                      display: 'block',
                      fontFamily,
                      fontWeight: 600,
                      fontSize: cssName(fluidSize),
                      lineHeight: cssName(fluidLineHeight),
                    }}
                  >
                    Arizona’s Rich Past
                  </span>
                </td>
              </tr>
              <tr>
                <td style={TOKEN_CELL_STYLE}>
                  <div style={STACK_STYLE}>
                    <span>{valueOf(minSize)} / {valueOf(minLineHeight)}</span>
                    <TokenPill token={minSize} />
                    <TokenPill token={minLineHeight} />
                  </div>
                </td>
                <td style={TOKEN_CELL_STYLE}>
                  <div style={STACK_STYLE}>
                    <span>{valueOf(size)} / {valueOf(lineHeight)}</span>
                    <TokenPill token={size} />
                    <TokenPill token={lineHeight} />
                  </div>
                </td>
                <td style={TOKEN_CELL_STYLE}>
                  <div style={STACK_STYLE}>
                    <TokenPill token={fluidSize} />
                    <TokenPill token={fluidLineHeight} />
                  </div>
                </td>
              </tr>
            </tbody>
          );
        })}
      </table>
    </div>
  );
}
