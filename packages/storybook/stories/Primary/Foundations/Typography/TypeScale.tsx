import { getTokenData, Token } from '@az-digital/storybook-addon-tokens';
import styles from './TypeScale.module.css';

const LEVELS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const;

/** Each level's line-height step, the same in both typefaces. */
const LINE_HEIGHT = { h1: 120, h2: 120, h3: 125, h4: 125, h5: 133, h6: 133 } as const;

/** A token's pill, or its name when the token isn't in the catalog. */
function TokenPill({ token }: { token: string }) {
  const data = getTokenData(token);
  return data ? <Token data={data} /> : <code>{token}</code>;
}

/** The value a token resolves to, as tokens.json writes it (`44px`). */
const valueOf = (token: string) => getTokenData(token)?.value ?? '';

/**
 * One heading scale: each level's sample set in its fluid size and line height,
 * and the tokens behind it. The line height is a ratio of the font size, the same
 * at every width. The sample is hidden from screen readers, which read
 * each level's header with its tokens. `family` is `sans` (Proxima Nova, whose tokens have no
 * family part) or `serif` (Garamond Premier Pro).
 */
export function TypeScale({ family }: { family: 'sans' | 'serif' }) {
  const part = family === 'serif' ? 'serif.' : '';

  return (
    <div className={styles.scroll}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.levelColumn}>Level</th>
            <th className={styles.column}>Mobile, at 576px and narrower</th>
            <th className={styles.column}>Desktop, at 1200px and wider</th>
            <th className={styles.column}>Fluid, in between</th>
            <th className={styles.column}>Line height, at every width</th>
          </tr>
        </thead>
        {LEVELS.map((level) => {
          const size = `az.font-size.${part}${level}`;
          const lineHeight = `az.line-height.${LINE_HEIGHT[level]}`;
          const minSize = `az.font-size.fluid.${part}${level}-min`;
          const fluidSize = `az.font-size.fluid.${part}${level}`;
          return (
            <tbody key={level} className={family === 'serif' ? 'az-headings-serif' : undefined}>
              <tr>
                <th scope="rowgroup" rowSpan={2} className={styles.levelCell}>{level.toUpperCase()}</th>
                <td colSpan={4} className={styles.sampleCell}>
                  {/* A visual sample only: screen readers get the level and its tokens. */}
                  <span aria-hidden="true" className={`sb-unstyled ${level} ${styles.sample}`}>
                    Arizona’s Rich Past
                  </span>
                </td>
              </tr>
              <tr>
                <td className={styles.tokenCell}>
                  <div className={styles.stack}>
                    <span>{valueOf(minSize)}</span>
                    <TokenPill token={minSize} />
                  </div>
                </td>
                <td className={styles.tokenCell}>
                  <div className={styles.stack}>
                    <span>{valueOf(size)}</span>
                    <TokenPill token={size} />
                  </div>
                </td>
                <td className={styles.tokenCell}>
                  <div className={styles.stack}>
                    <TokenPill token={fluidSize} />
                  </div>
                </td>
                <td className={styles.tokenCell}>
                  <div className={styles.stack}>
                    <span>{valueOf(lineHeight)}</span>
                    <TokenPill token={lineHeight} />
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
