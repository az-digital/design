# Arizona Bootstrap (HTML)

## What it is / Best for

Arizona Bootstrap's CSS and JavaScript, with the markup for each component shown here. Use it for any site that writes its own HTML: a Drupal theme, a static site, or server-rendered pages. The examples show Arizona Bootstrap as released; the Web Components implementation is the contract-matched visual reference.

Storybook demonstrates the markup with `@az-digital/components-html`. That package is currently private and unpublished: sites load Arizona Bootstrap and copy the markup from the component documentation.

## Install / use

### Quick start

Load Arizona Bootstrap's CSS and JavaScript from its CDN. There's nothing to install or build.

1. Start from a page with the HTML5 doctype and the responsive viewport `<meta>` tag. Arizona Bootstrap is mobile first, and its styles are incomplete without either.
2. Put the stylesheet `<link>` in the `<head>`, and the JavaScript bundle `<script>` just before `</body>`:

   ```html
   <!doctype html>
   <html lang="en">
     <head>
       <meta charset="utf-8">
       <meta name="viewport" content="width=device-width, initial-scale=1">
       <title>Arizona Bootstrap page</title>
       <link href="https://cdn.digital.arizona.edu/lib/arizona-bootstrap/5.3.1/css/arizona-bootstrap.min.css" rel="stylesheet" integrity="sha384-CEyCt0/8iSZQpfQ3acjOoJ3uVwf8YrKwXhr95bOSMFPPeTSxq7bF4L9rx6QGhQ6F" crossorigin="anonymous">
     </head>
     <body>
       <button type="button" class="btn btn-red">Apply to Arizona</button>

       <script src="https://cdn.digital.arizona.edu/lib/arizona-bootstrap/5.3.1/js/arizona-bootstrap.bundle.min.js" integrity="sha384-sMiwAwZyoXpp0o47kHOgmbWUiiNKhWtJkn+o4o1vJuTyHskk/lJLJDr4KMmDBX4Z" crossorigin="anonymous"></script>
     </body>
   </html>
   ```

3. Copy each component's markup from its page here: choose **Arizona Bootstrap** in the **Library** menu, then open **Show code** on the docs page or the **Code** panel on a story. Set the story's controls first, and the code follows them.

### CDN links

These pin Arizona Bootstrap 5.3.1, the release shown in this Storybook:

**CSS:**

```text
https://cdn.digital.arizona.edu/lib/arizona-bootstrap/5.3.1/css/arizona-bootstrap.min.css
```

**JavaScript:**

```text
https://cdn.digital.arizona.edu/lib/arizona-bootstrap/5.3.1/js/arizona-bootstrap.bundle.min.js
```

The JavaScript bundle includes Popper. Buttons and cards only need the CSS. Interactive components need the JavaScript too: accordions, collapse, dropdowns, modals, the navbar, offcanvas, tabs, toasts, tooltips and popovers.

Arizona Bootstrap's [getting started guide](https://digital.arizona.edu/arizona-bootstrap/v5/docs/5.3/getting-started/introduction/) covers its other builds, installing its source with a package manager, and using it as a JavaScript module.

## How it consumes design tokens

It doesn't, directly: the markup uses Arizona Bootstrap's classes, and Arizona Bootstrap's stylesheet draws them. Each component's design decisions are in its contract in `packages/contracts/contracts/`, which points at design tokens. Where the released Arizona Bootstrap styles differ from a contract, the component docs note the difference and its design contract results report it; this package doesn't patch or restyle Arizona Bootstrap.

## Contribute to it

Currently, each component's render function feeds the Storybook canvas and supplies the markup in the **Code** panel. The package is private and is not published.

### File layout and naming

- Put each component in `src/<Component>.ts`, exporting `render<Component>` and its props type, and export it from `src/index.ts`.
- Name props after the component's contract: its variant axes and option names, for example `color: 'white-text-red'`.
- Escape caller-supplied text and attribute values with `escapeHtml`. The Card's documented rich-text `body` slot is HTML; sites must provide sanitized content for it.
- Add the component to `storybook/adapter.ts`, keyed by its contract id, with the same function as `render` and `source`, so the **Code** panel shows exactly what renders.
- Configure contract fixtures and part mappings on that adapter component. The
  [library addon guide](https://github.com/az-digital/design/tree/main/packages/storybook-addon-libraries#library-registration-and-design-contract-tests)
  explains the configuration.

### Storybook registration

The `azDesign.library` field in `package.json` registers this package with the Library toolbar (key `html`). See the [library addon guide](https://github.com/az-digital/design/tree/main/packages/storybook-addon-libraries) for the manifest and adapter contract.

### Build and lint

This package is TypeScript source with no build step; Storybook reads it directly.

### Platform-specific limits

The markup is plain HTML, so a site owns loading Arizona Bootstrap's CSS and JavaScript, including the JavaScript for interactive components. The markup targets Arizona Bootstrap's current release: Rain is still `.btn-sky` until az-digital/arizona-bootstrap#2369 renames it.

## Verification

- [ ] Check renderer output and HTML escaping for text and attributes.
- [ ] Review each in-scope component in Storybook with the Library toolbar set to Arizona Bootstrap, including its **Code** panel.
- [ ] Check the **Accessibility** panel for each story, and make sure `npm run test:storybook` passes its automated accessibility checks. Review keyboard operation, focus and screen reader behavior by hand: automated checks don't replace that.
- [ ] Verify the copied markup on a page that loads Arizona Bootstrap's CSS and JavaScript, including keyboard behavior for interactive patterns.
- [ ] Review the Storybook design contract results, including missing
  parts and skips. Storybook uses a patched dependency; separately verify the
  markup against the Arizona Bootstrap version the site uses.
- [ ] Follow the shared [component contribution and definition-of-done checklist](https://github.com/az-digital/design/blob/main/packages/storybook/stories/Primary/Components/Contributing.mdx).
