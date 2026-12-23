import { useEffect, useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Token, getTokenData, getTokenDisplayItems, resolveValue, type TokenData } from '@az-digital/storybook-addon-tokens';
import { getLibrary, LibraryPlaceholder } from '@az-digital/storybook-addon-libraries';
import styles from './Grid.module.css';

/**
 * A real container with one column per grid column, so it responds to the
 * viewport (use Storybook's viewport switcher). The labels read the tokens and
 * name the max width the container is at.
 */

const px = (value: unknown) => Number.parseFloat(String(value));

/** A token the diagram needs; fails loudly if it's renamed or removed. */
function token(path: string): TokenData {
  const data = getTokenData(path);
  if (!data) throw new Error(`Missing token ${path}`);
  return data;
}

function GridDiagram({ library }: { library: 'html' | 'web' }) {
  const widths = getTokenDisplayItems('az.container.max-width.', { order: 'source' });
  const columns = Number(resolveValue('az.grid.columns'));
  const gutter = px(resolveValue('az.grid.gutter'));
  const container = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [maxWidth, setMaxWidth] = useState('');

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const updateMeasurements = () => {
      setWidth(Math.round(element.getBoundingClientRect().width));
      setMaxWidth(getComputedStyle(element).maxWidth);
    };
    const observer = new ResizeObserver(updateMeasurements);
    observer.observe(element);
    window.addEventListener('resize', updateMeasurements);
    updateMeasurements();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateMeasurements);
    };
  }, [library]);

  const current = widths.find((item) => px(item.value) === px(maxWidth));

  return (
    <div className={styles.diagram}>
      <p className={styles.intro}>
        This story shows the grid with Storybook&apos;s built-in tools. Use the viewport switcher in the toolbar to see the
        container&apos;s max width change at each breakpoint, the measure and outline tools to inspect the columns and
        gutters, and the Tokens tab below to look up the tokens it uses.
      </p>
      <div ref={container} className={`${library === 'web' ? 'az-container' : 'container'} ${styles.outline}`}>
        <div className={library === 'web' ? 'az-grid' : 'row'}>
          {Array.from({ length: columns }, (_, index) => (
            <div key={index} className={library === 'html' ? 'col' : undefined}>
              <div className={styles.swatch} />
            </div>
          ))}
        </div>
      </div>

      <div className={styles.label}>
        Container max width{' '}
        {current ? <><Token data={current} /> {width}px</> : <>none: below <code>sm</code> the container is fluid ({width}px here)</>}
      </div>
      <div className={styles.label}>
        Columns <Token data={token('az.grid.columns')} /> {columns}
      </div>
      <div className={styles.label}>
        Gutter <Token data={token('az.grid.gutter')} /> {gutter}px, with half a gutter ({gutter / 2}px) at each edge of the container
      </div>
    </div>
  );
}

const meta = {
  title: 'Primary/Foundations/Layout/Grid',
  parameters: {
    tokens: ['az.grid.', 'az.container.', 'az.spacing.300'],
    docs: { source: { code: false }, canvas: { sourceState: 'none' } },
    // The story has no args, actions or play function; only the Tokens tab applies.
    controls: { disable: true },
    actions: { disable: true },
    interactions: { disable: true },
  },
  render: (_args, { globals }) => {
    const library = getLibrary(globals.library);
    if (library?.key === 'html' || library?.key === 'web') {
      return <GridDiagram library={library.key} />;
    }
    return <LibraryPlaceholder>No grid example for {library?.title ?? 'the selected library'}.</LibraryPlaceholder>;
  },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const GridAndContainer: Story = {};
