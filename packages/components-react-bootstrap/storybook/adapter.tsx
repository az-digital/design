// Storybook adapter: how @az-digital/storybook-addon-libraries draws this
// library's components, whether from React Bootstrap or this package.
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import type { ComponentAdapter, LibraryAdapter } from '@az-digital/storybook-addon-libraries';
import {
  ArizonaHeader,
  FullscreenNavigation,
  type ArizonaHeaderProps,
  type FullscreenNavigationProps,
  type FullscreenNavigationSearchPlacement,
} from '../src';
import { compositions } from './compositions';

/** The shared props a fullscreen navigation story passes to every library. */
export type FullscreenNavigationStoryProps = Omit<FullscreenNavigationProps, 'renderSearch'> & {
  search: boolean;
};

function mount(container: HTMLElement, children: ReactNode) {
  const element = document.createElement('div');
  container.append(element);
  const root = createRoot(element);
  root.render(children);
  // The addon also renders in a React root; unmount after its layout effect.
  return () => queueMicrotask(() => root.unmount());
}

const searchId = (placement: FullscreenNavigationSearchPlacement) => `site-search-${placement}`;

// A site's own search form, in the markup Arizona Bootstrap's search styles expect.
function SiteSearch({ placement }: { placement: FullscreenNavigationSearchPlacement }) {
  return (
    <form action="#" onSubmit={(event) => event.preventDefault()}>
      <label className="visually-hidden" htmlFor={searchId(placement)}>Search site</label>
      <div className="input-group">
        <input id={searchId(placement)} className="form-control" type="search" name="q" autoComplete="off" placeholder="Search" />
        <button className="btn" type="submit" aria-label="Submit search">
          <span className="az-search-icon" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}

// The bar is fixed to the top of the page. In a docs example, the transform makes
// this box its containing block, and the box takes the bar's measured height.
function ExampleBox({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const bar = box.current?.firstElementChild;
    if (!bar) return;
    const observer = new ResizeObserver(() => {
      box.current!.style.height = `${bar.getBoundingClientRect().height}px`;
    });
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);
  return <div ref={box} style={{ transform: 'translateZ(0)' }}>{children}</div>;
}

const json = (value: unknown, indent: string) => JSON.stringify(value, null, 2).replaceAll('\n', `\n${indent}`);

const fullscreenNavigation: ComponentAdapter<FullscreenNavigationStoryProps> = {
  render: ({ search, ...props }, container) => mount(container, (
    <ExampleBox>
      <FullscreenNavigation
        {...props}
        renderSearch={search ? (placement) => <SiteSearch placement={placement} /> : undefined}
      />
    </ExampleBox>
  )),
  source: ({ wordmarkSrc, search, links, actions, utilityGroups }) => {
    const props = [
      wordmarkSrc && `  wordmarkSrc={${JSON.stringify(wordmarkSrc)}}`,
      `  links={${json(links, '  ')}}`,
      actions?.length && `  actions={${json(actions, '  ')}}`,
      utilityGroups?.length && `  utilityGroups={${json(utilityGroups, '  ')}}`,
      search && '  renderSearch={(placement) => <SiteSearch id={`site-search-${placement}`} />}',
    ].filter(Boolean).join('\n');
    return `import { FullscreenNavigation } from '@az-digital/components-react-bootstrap/FullscreenNavigation';

<FullscreenNavigation
${props}
/>`;
  },
};

const brandHeader: ComponentAdapter<ArizonaHeaderProps> = {
  render: ({ variant, headerButtons }, container) => mount(container, (
    <ArizonaHeader variant={variant} headerButtons={headerButtons} homeHref="#" />
  )),
  source: ({ variant = 'blue', headerButtons }) => `import { ArizonaHeader } from '@az-digital/components-react-bootstrap/ArizonaHeader';

<ArizonaHeader variant="${variant}"${headerButtons ? ' headerButtons' : ''} homeHref="#" />`,
};

export default {
  components: { ...compositions(mount), 'brand-header': brandHeader, 'fullscreen-navigation': fullscreenNavigation },
} satisfies LibraryAdapter;
