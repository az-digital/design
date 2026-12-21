# Web Components

Package: `@az-digital/components-web`. Status: **preview**.

## What it is / Best for

Custom elements for the design system's components, `<az-button>` and the Arizona Header's `<az-brand-header>`, built with [Lit](https://lit.dev/). Each element draws itself in its shadow root with its own styles, from the component's contract. This is the contract-matched visual reference in Storybook; it works on any page, with or without a framework, and doesn't need Arizona Bootstrap. Use it where a page can't take on Arizona Bootstrap, or where writing `<az-button>` is simpler than writing a component's markup.

They stay in preview until they're verified on a real site.

## Install / use

The package isn't released yet. The Release workflow publishes it with the design system's other packages, at the same version, to GitHub Packages, not npmjs.com. Installing from GitHub Packages needs a GitHub token, even for a public package:

```ini
# .npmrc, next to the site's package.json
@az-digital:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NPM_TOKEN}
```

`NPM_TOKEN` is a GitHub personal access token (classic) with the `read:packages` scope. Set it wherever `npm install` runs: on your computer, in CI and in the host's build.

Install both as regular dependencies (`dependencies`, not `devDependencies`), at the same version: the site's own code imports them, the elements from one and `tokens.css` from the other, and a release publishes them together.

```bash
npm install @az-digital/components-web@X.Y.Z @az-digital/tokens@X.Y.Z
```

`@az-digital/components-web` depends on `@az-digital/tokens` itself, but list the tokens in the site's `package.json` anyway, since the site imports `tokens.css` directly. Update the two together, to the same version.

Then:

1. Load the design tokens' CSS variables (`@az-digital/tokens`' `dist/tokens.css`) and Proxima Nova on the page. The elements take their colors and focus ring width from design tokens, so without `tokens.css` they're drawn without them.
2. After `tokens.css`, import whichever page stylesheets you need. The package exports readable CSS by default, plus minified variants and a combined stylesheet. None is required by the custom elements:

   ```js
   import '@az-digital/components-web/layout.css';
   import '@az-digital/components-web/typography.css';
   ```

3. Import the package once to register its elements:

   ```js
   import '@az-digital/components-web';
   ```

4. Use the elements in markup:

   ```html
   <az-button color="outline-red" size="large">Apply to Arizona</az-button>
   ```

Attributes take the component contract's option names. The element's content is its label. Copy an element's markup from its page here: choose **Web Components** in the **Library** menu, then open **Show code** or the **Code** panel.

### Page template

A starting page that uses everything above. `main.js` is bundled by your build tool, which resolves the package imports:

```html
<!doctype html>
<html lang="en" class="az-headings-sans">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Page title | The University of Arizona</title>
    <!-- Proxima Nova and Garamond Premier Pro, from the Adobe Fonts kit Storybook uses. -->
    <link rel="stylesheet" href="https://use.typekit.net/sgx0zzg.css" crossorigin="anonymous">
    <script type="module" src="./main.js"></script>
  </head>
  <body>
    <main class="az-container">
      <h1>Page title</h1>
      <p>Body text uses the sans-serif typeface and the root font size.</p>

      <section class="az-headings-serif">
        <h2>A section with serif headings</h2>
        <h3 class="az-headings-sans">One sans-serif heading inside it</h3>
      </section>

      <az-button color="red">Apply to Arizona</az-button>
    </main>
  </body>
</html>
```

```js
// main.js
import '@az-digital/tokens/dist/tokens.css';
import '@az-digital/components-web/layout.css';
import '@az-digital/components-web/typography.css';
import '@az-digital/components-web';
```

### In a Next.js site

For a site built from [aznext-starter](https://github.com/uaz-web/aznext-starter): Next.js 16 with the App Router and React 19. The elements register in the browser, so the server sends their markup and the browser draws them once the package loads.

1. Add the `.npmrc` above, and `NPM_TOKEN` to the site's build environment on Pantheon. Then install `@az-digital/components-web` and `@az-digital/tokens` as dependencies, at the same version, as above.
2. Register the elements from a client component, loaded only in the browser:

   ```tsx
   // app/web-components.tsx
   'use client';

   import { useEffect } from 'react';

   export default function WebComponents() {
     useEffect(() => {
       import('@az-digital/components-web');
     }, []);
     return null;
   }
   ```

3. Load the stylesheets and use the elements in `app/layout.tsx`, which stays a server component. `layout.css` is optional, and `typography.css` styles headings and body text, so leave it out while Tailwind's styles do that:

   ```tsx
   // app/layout.tsx
   import '@az-digital/tokens/dist/tokens.css';
   import '@az-digital/components-web/layout.css';
   import './globals.css';
   import WebComponents from './web-components';

   export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
     return (
       <html lang="en">
         <body>
           <WebComponents />
           <az-brand-header fixed-on-mobile home-href="/">
             <az-brand-header-button label="Menu">
               <svg slot="icon" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="…" /></svg>
             </az-brand-header-button>
             <nav slot="panel" aria-label="Main">…</nav>
           </az-brand-header>
           <main className="az-container">{children}</main>
         </body>
       </html>
     );
   }
   ```

4. Give TypeScript the elements' JSX types, so it checks their attributes, from any `.d.ts` file the site's `tsconfig.json` includes:

   ```ts
   // az-components.d.ts
   import type {} from '@az-digital/components-web/react';
   ```

Write attributes as the element names them, such as `home-href`, not camel case. React 19 writes `true` as an empty attribute and leaves out `false`, as the elements expect. Load Proxima Nova too: the elements' text uses it.

### From a CDN

A page with no build step can load the CDN bundle, `dist/cdn/components-web.js`: the elements and Lit in one minified ES module, which registers the elements when it loads. Load `tokens.css` before it.

**Not set up yet.** No CDN serves the package. Releases go to GitHub Packages, and CDNs that serve npm packages, such as jsDelivr's and unpkg's npm mirrors, only read npmjs.com. Two ways to serve it:

- **jsDelivr from GitHub, no setup.** `az-digital/design` is public and `dist/` is committed, so jsDelivr can serve the files straight from a release tag. It's a third-party CDN, outside the university's control, so it suits trying the elements out more than a production site:

  ```html
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/az-digital/design@vX.Y.Z/packages/tokens/dist/tokens.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/az-digital/design@vX.Y.Z/packages/components-web/dist/layout.css">
  <script type="module" src="https://cdn.jsdelivr.net/gh/az-digital/design@vX.Y.Z/packages/components-web/dist/cdn/components-web.js"></script>
  ```

  Replace `vX.Y.Z` with a release tag made after this package was first published.

- **The university's CDN.** `cdn.digital.arizona.edu` already serves the wordmark that `<az-brand-header>` shows. Publishing the bundle there, at a versioned path such as `cdn.digital.arizona.edu/design/vX.Y.Z/components-web.js`, needs a step in the Release workflow, or in the `digital.arizona.edu` deploy it triggers, that uploads `dist/` for each release.

Pin a version either way: a release can change an element.

### Arizona Header

`<az-brand-header>` draws the Arizona Header from its contract (`brand-header.contract.json`): the university's white wordmark, linking to arizona.edu, on a Blue bar. Its children are its header buttons, such as Search and Menu, and the `panel` slot holds the off-canvas panel's content, such as search and navigation:

```html
<az-brand-header fixed-on-mobile home-href="/">
  <az-brand-header-button label="Search">
    <svg slot="icon" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="…"/></svg>
  </az-brand-header-button>
  <az-brand-header-button label="Menu">
    <svg slot="icon" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="…"/></svg>
  </az-brand-header-button>
  <nav slot="panel" aria-label="Main">…</nav>
</az-brand-header>
```

- `fixed-on-mobile` fixes the header to the top of the screen below 992px. Keep it unless the site has no header buttons or anything else in its mobile header. While a fixed header is on the page, the element adds page styles that start the body 50px down, below the header, and stop a section scrolled to 8px under it. Your own CSS for `body` and `html` overrides them.
- Header buttons only show below 992px, and open the off-canvas panel: a modal dialog that slides in from the right, the full width of the screen. Its bar, in the header's color, has a Home button, linking to `home-href` (the site's homepage, `/` by default), and a Close button. Escape closes it too, and focus goes back to the header button. `panel-label` names the dialog for screen readers (`Menu` by default). `showPanel()` and `hidePanel()` open and close it from script, and the `open` attribute says whether it's open.
- A header button's icon goes in its `icon` slot: an SVG with `fill="currentColor"` and `aria-hidden="true"`, drawn 24px square in the label's color. Use the breadcrumb's icon set: Material Symbols Rounded at weight 300, unfilled, such as `search` and `menu`. With `href`, a header button is a link, like the panel's Home button.
- The header's contents sit in the page's container, `.az-container` from `layout.css`, so they line up with a page that uses it. The element brings that rule into its shadow root itself, so the header doesn't need the page to load `layout.css`. The header buttons sit at the container's right edge, with no padding after them.
- `color="red"` draws the original red header. It's being retired, so don't use it for new sites.

### Heading mode

`typography.css` draws headings in one of two modes: `az-headings-sans` (the default) or `az-headings-serif`, which switches the typeface and the serif type scale. Put the class on `<html>` for the whole page, on any element for everything inside it, or on a single heading. The nearest class wins.

The class sets custom properties that headings read, such as `--az-heading-font-family` and `--az-heading-h1-font-size`. Custom properties inherit into shadow roots, so an element can follow the mode too.

Both page stylesheets put their rules in cascade layers (`az.layout`, `az.typography`) with zero-specificity `:where()` selectors, so any of your own CSS outside a layer overrides them without `!important` or higher specificity.

### CSS build

The authored stylesheets are `src/layout.css` and `src/typography.css`; import the built files through the package exports above. Layout source uses named media queries such as `@media (--az-breakpoint-xl)`. The CSS build reads breakpoint values from the token source and compiles these aliases into standard media queries, so the stylesheet and tokens stay in sync.

Run `npm run build:css` in this package to generate:

- `layout.css` and `typography.css` — separate readable files.
- `layout.min.css` and `typography.min.css` — separate minified files.
- `components.css` and `components.min.css` — the optional combined files, with layout before typography.

Each file is available under `@az-digital/components-web/` by that name. Storybook runs this build before starting, testing or building. The CSS source is checked and compiled by Lightning CSS; component shadow-root styles remain in their Lit modules. The build also writes `layout.styles.js`, the minified `layout.css` as a JavaScript module, for elements such as `<az-brand-header>` to adopt in their shadow roots.

## How it consumes design tokens

The optional page stylesheets use design tokens. Each element's styles follow its contract in `packages/contracts/contracts/`. Where the contract points at a design token, the styles use that design token's CSS variable from `@az-digital/tokens` (imported through `dist/tokens.vars.js`, so a misspelled design token is a type error). Where the contract sets the component's own value, such as the button's 9px padding or typeface, the styles write that value.

The element's shadow-root styles provide all of its component styling, including typography. They don't depend on Arizona Bootstrap or styles from the page. The page must load `tokens.css` and the font assets the contract names; those shared resources don't provide component styles. A contract-check story compares each element with its contract, so the two can't drift apart.

## Contribute to it

### File layout and naming

- Put each element in `src/az-<component>.ts`: a `LitElement` class, and a `defineAz<Component>()` that registers it once. Export both from `src/index.ts`, and call the define function from `defineAll()`.
- Declare its attributes in `static properties`, with `reflect: true` when its styles select on them, and type the fields with `declare` so they don't hide Lit's accessors.
- Put its shadow styles in `src/az-<component>.styles.ts`, following its contract: design tokens from `tokens.vars.js`, the contract's own values as written.
- Name elements with the `az-` prefix and attributes after the contract's variant axes and option names. Put shared prop types in `src/types.ts`.
- Add a markup function to `src/markup.ts` and the component to `storybook/adapter.ts`, keyed by its contract id, so the **Code** panel shows exactly what renders.
- Add a contract check story that renders the element in every variant and runs `checkContract` on the element inside its shadow root (see `WebButtonContract.stories.tsx`). Pass `checkContract` the custom properties that hold the element's hover colors, since a script can't hover it.

### Storybook registration

The `azDesign.library` field in `package.json` registers this package with the Library toolbar (key `web`, status `preview`). See the [library addon's README](../storybook-addon-libraries/README.md) for the manifest and adapter contract.

### Build and lint

`npm run build` in this package runs the CSS build, then `scripts/build-js.mjs`, which writes:

- `dist/index.js`: the elements as one ES module, the package's main entry. It imports Lit, for the site's bundler to share; the design token values are built in.
- `dist/cdn/components-web.js`: the CDN bundle, with Lit built in and minified.
- `dist/types/`: the TypeScript declarations, including `react.d.ts`, the JSX types the `./react` export points at.

`dist/` is committed. CI fails when it's out of date with `src/`, and the Release workflow builds it before publishing. Storybook reads the TypeScript source instead, through the package's `az-source` export condition, so stories follow the source without a rebuild. `webPackage.test.ts` checks the build: what it imports, its types, and the CDN bundle drawing the elements on a plain HTML page.

### Platform-specific limits

- Custom elements are registered in the browser and take HTML attributes, not framework props. `style` is a global HTML attribute, so an element can't use it for a variant. Boolean attributes work by presence, not by the strings `"true"` and `"false"`.
- The page's CSS doesn't reach inside an element's shadow root, so a site can't restyle the element with its own rules.
- `<az-button>` is always `type="button"`. It doesn't submit forms.

## Verification

- [ ] Review each element in Storybook with the Library toolbar set to Web Components, including its **Code** panel.
- [ ] Its contract check story passes in `npm run test:storybook`.
- [ ] Every component has a story pinned to Web Components (`globals: { library: 'web' }`), so `npm run test:storybook` checks its accessibility with axe, shadow DOM included. Review keyboard operation, focus and screen reader behavior by hand: automated checks don't replace that.
- [ ] Test the elements on a plain page with only `tokens.css` and Proxima Nova: registration, attribute changes after render, keyboard behavior and accessible names.
- [ ] Before moving the package from `preview` to `supported`, verify it on a real site and record what was checked.
- [ ] Follow the shared [component contribution and definition-of-done checklist](../storybook/stories/Primary/Components/Contributing.mdx).
