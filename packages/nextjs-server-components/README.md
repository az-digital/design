# Next.js Server Components check

Package: `@az-digital/nextjs-server-components` (private, never released).

React sites such as Next.js App Router apps render components as React Server
Components by default. Code that works in Storybook can still fail there: a
function prop passed to a client component, `Card.Body` from a `"use client"`
module, or a value other than a component exported from a `"use client"` module.
This package builds the React Bootstrap library's code as Server Components, so
those mistakes fail CI instead of a site's build.

## What it checks

`npm run test:nextjs` from the repository root builds the React Bootstrap
package, then runs this package's `build`:

1. `npm run generate` (`src/generate.test.ts`) writes the pages:
   - `app/examples/<story>/page.tsx`: each story's React Bootstrap **Show code**,
     made the way Storybook's Code panel makes it (`packages/storybook/src/reactExamples.ts`).
     An example that starts with `'use client'` becomes a client component the
     page renders, as a site would use it. A site's own components that an
     example names, such as `SiteSearch`, come from `src/site.tsx`.
   - `app/exports/page.tsx`: every entry point of
     `@az-digital/components-react-bootstrap`. It fails when an export other
     than a component is a client reference.
2. `next build` type-checks and prerenders every page. A page that fails in a
   Server Component fails the build, and the error names the page.

The generated pages are ignored by git. Edit the story or the library adapter,
not the pages.

The Storybook package's `src/reactServerComponents.test.ts` checks the two most
common mistakes faster, in `npm run test:storybook`.

## When it fails

- **"Element type is invalid… got: undefined"**: the example uses dot notation
  such as `Card.Body`. Use the part's own export, `CardBody`.
- **"Functions cannot be passed directly to Client Components"**: the example
  passes a function, such as a render prop. Make it a client component: start
  its Show code with `'use client';`.
- **"… is exported from a 'use client' module"**: move that export to a module
  without the directive, and re-export it from the entry point.
