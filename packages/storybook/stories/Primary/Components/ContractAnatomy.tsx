import { Token, getTokenData } from '@az-digital/storybook-addon-tokens';
import rows from '@contracts/dist/contracts.json';
import { useTheme } from 'storybook/theming';

// token is set when the property references a token; value and description when it's the component's own value.
type Row = {
  contract: string;
  // axis.option for an option's changes, such as size.large; null for the anatomy itself.
  variant: string | null;
  part: string;
  kind: 'default' | 'state' | 'breakpoint';
  condition: string | null;
  property: string;
  token: string | null;
  value?: string;
  description?: string;
};

const BREAKPOINTS: Record<string, number> = { sm: 576, md: 768, lg: 992, xl: 1200, xxl: 1400 };
const title = (text: string) => text.replace(/(^|[-.])(\w)/g, (_m, sep: string, letter: string) => `${sep ? ' ' : ''}${letter.toUpperCase()}`);
const when = (row: Row) => (row.kind === 'breakpoint' ? `From ${BREAKPOINTS[row.condition ?? ''] ?? row.condition}px` : row.kind === 'state' ? title(row.condition ?? '') : 'Default');

const CELL = { padding: '6px 12px', textAlign: 'left' as const, verticalAlign: 'top' as const, fontSize: 13 };

/**
 * A component's anatomy, from its contract (packages/contracts): each part's
 * design properties, and the token or the component's own value that sets each one.
 * With a variant (such as "size.large"), only what that option changes.
 */
export function ContractAnatomy({ contract, variant = null }: { contract: string; variant?: string | null }) {
  // The table sits on the docs page, so its colors follow the docs theme. In the dark theme, the
  // muted gray (#56657a) is too dark to read.
  const theme = useTheme();
  const dark = theme.base === 'dark';
  const muted = dark ? theme.textMutedColor : '#56657a';
  const cell = { ...CELL, borderBottom: `1px solid ${dark ? theme.appBorderColor : '#eef1f4'}` };
  const items = (rows as Row[]).filter((row) => row.contract === contract && (row.variant ?? null) === variant);
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr>
          {['Part', 'When', 'Property', 'Value'].map((heading) => (
            <th key={heading} style={{ ...cell, fontSize: 12, color: muted }}>{heading}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {items.map((row, index) => {
          const data = row.token ? getTokenData(row.token) : null;
          const firstOfPart = index === 0 || items[index - 1].part !== row.part;
          return (
            <tr key={`${row.part}-${row.condition}-${row.property}`}>
              <td style={{ ...cell, fontWeight: 700 }}>{firstOfPart ? title(row.part) : ''}</td>
              <td style={cell}>{when(row)}</td>
              <td style={cell}>
                <code>{row.property}</code>
              </td>
              <td style={cell}>
                {row.token ? (
                  data ? <Token data={data} /> : <code>{row.token}</code>
                ) : (
                  <>
                    <code>{row.value}</code>
                    {row.description && <div style={{ marginTop: 4, color: muted }}>{row.description}</div>}
                  </>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
