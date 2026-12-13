# React Bootstrap

Package: `@az-digital/components-react-bootstrap`.

## What it is / Best for

React components implementing Arizona Digital patterns, with `react-bootstrap` used where it provides the required interactive behavior. Use it in React applications that need component APIs, React composition, and framework-level interaction.

## Install / use

The package isn't published to a registry yet; see [issue #50](https://github.com/az-digital/design/issues/50) for release planning. It ships TypeScript source with no build step, so the consuming application's bundler must compile TypeScript and JSX. React and React DOM (18 or later) are peer dependencies.

Load Arizona Bootstrap's CSS in the application. The components render Arizona Bootstrap markup and don't include its styles.

### Fullscreen navigation

```tsx
import {
  FullscreenNavigation,
  fullscreenNavigationOffsetClassName,
} from '@az-digital/components-react-bootstrap/FullscreenNavigation';

export function Layout({ children }) {
  return (
    <>
      <FullscreenNavigation
        wordmarkSrc="https://cdn.digital.arizona.edu/lib/arizona-bootstrap/5.3.0/css/img/arizona-bootstrap-logo-webheader-white.svg"
        links={[
          {
            label: 'Admissions',
            href: '/admissions',
            children: [{ label: 'Undergraduate Students', href: '/admissions/undergraduate' }],
          },
          { label: 'About', href: '/about', current: true },
        ]}
        actions={[{ label: 'Apply', href: '/apply' }]}
        renderSearch={(placement) => <SiteSearch id={`site-search-${placement}`} />}
      />
      <main className={fullscreenNavigationOffsetClassName}>{children}</main>
    </>
  );
}
```

- Use one instance per page. It's the site's header, not a menu added to the Arizona Header.
- The bar is fixed to the top of the page. Put `fullscreenNavigationOffsetClassName` on the element after it, so the page content starts below the bar.
- `wordmarkSrc` must be the official white University wordmark, used unaltered.
- `renderSearch` is called once for the bar and once for the menu, so give each form its own ids. Leave it out for a site without search.
- Mark the page being viewed with `current: true`. The link gets `aria-current="page"`, and its parent sections start expanded.
- The menu is a React Bootstrap `Modal`. Escape closes it, and focus returns to the button that opened it. On small screens, opening a submenu moves focus to its heading, and Back returns focus to the submenu's toggle.

## How it consumes design tokens

Use the design tokens referenced by a component's contract for shared decisions, and import the generated token CSS in the consuming application. Keep component-specific values, such as sizes and timings, in the contract rather than creating `az.component.*` tokens. Implementations should refer to token variables, not copy resolved values.

## Contribute to it

### File layout and naming

- Put each component in `src/components/<Component>/`, with its implementation and a barrel `index.ts`; export public components from `src/index.ts`.
- Use PascalCase component names and keep prop behavior aligned with shared Storybook args and other in-scope implementations.
- Preserve per-component entry points so components that do not need client-side behavior can remain server-safe.
- Add or update the corresponding Storybook story and docs under `packages/storybook/stories/Primary/Components/`.

### Build and lint

The package has no build step; it exports its TypeScript source. Type-check and lint it with the rest of the design system's code.

### Platform-specific limits

React props should follow React conventions and may not map one-to-one to raw HTML attributes. Use `react-bootstrap` only where it supplies the needed behavior; keep Arizona-specific variants and limitations explicit. Components that do not have a React implementation should be documented as such rather than represented by a nonfunctional substitute.

## Verification

- [ ] Type-check and lint the package.
- [ ] Check server/client boundaries for components with hooks or browser-only behavior.
- [ ] Exercise keyboard and pointer interactions, including React Bootstrap behavior, in Storybook.
- [ ] Verify the rendered component with the consuming application's Arizona Bootstrap and token styles.
- [ ] Follow the shared [component contribution and definition-of-done checklist](../storybook/stories/Primary/Components/Contributing.mdx).
