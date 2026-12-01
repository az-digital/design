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

const SAMPLE_CELL_STYLE: CSSProperties = {
  ...CELL_STYLE,
  minWidth: 280,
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
 * and the tokens behind it. `family` is `sans` (Proxima Nova, whose tokens have no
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
            <th style={CELL_STYLE}>Level</th>
            <th style={CELL_STYLE}>Sample (fluid)</th>
            <th style={CELL_STYLE}>Mobile, at 576px and narrower</th>
            <th style={CELL_STYLE}>Desktop, at 1200px and wider</th>
            <th style={CELL_STYLE}>Fluid, in between</th>
          </tr>
        </thead>
        <tbody>
          {LEVELS.map((level) => {
            const size = `az.font-size.${part}${level}`;
            const lineHeight = `az.line-height.${part}${level}`;
            const minSize = `az.font-size.fluid.${part}${level}-min`;
            const minLineHeight = `az.line-height.fluid.${part}${level}-min`;
            const fluidSize = `az.font-size.fluid.${part}${level}`;
            const fluidLineHeight = `az.line-height.fluid.${part}${level}`;
            const cssName = (token: string) => `var(--${token.replaceAll('.', '-')})`;
            return (
              <tr key={level}>
                <th scope="row" style={CELL_STYLE}>{level.toUpperCase()}</th>
                <td style={SAMPLE_CELL_STYLE}>
                  <p
                    style={{
                      margin: 0,
                      fontFamily,
                      fontWeight: 600,
                      fontSize: cssName(fluidSize),
                      lineHeight: cssName(fluidLineHeight),
                    }}
                  >
                    Arizona’s Rich Past
                  </p>
                </td>
                <td style={CELL_STYLE}>
                  <div style={STACK_STYLE}>
                    <span>{valueOf(minSize)} / {valueOf(minLineHeight)}</span>
                    <TokenPill token={minSize} />
                    <TokenPill token={minLineHeight} />
                  </div>
                </td>
                <td style={CELL_STYLE}>
                  <div style={STACK_STYLE}>
                    <span>{valueOf(size)} / {valueOf(lineHeight)}</span>
                    <TokenPill token={size} />
                    <TokenPill token={lineHeight} />
                  </div>
                </td>
                <td style={CELL_STYLE}>
                  <div style={STACK_STYLE}>
                    <TokenPill token={fluidSize} />
                    <TokenPill token={fluidLineHeight} />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
