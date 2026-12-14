# Next.js Server Components check

Package: `@az-digital/nextjs-server-components` (private, never released).

Next.js App Router pages are React Server Components, where code that works in
Storybook can fail: `Card.Body` from a `"use client"` module, or a function prop
passed to a client component. This package builds each React Bootstrap **Show
code** example as a Server Component page, so those mistakes fail CI instead of
a site's build.

`npm run test:nextjs` from the repository root builds the React Bootstrap
package, then this package:

1. `npm run generate` (`src/generate.test.ts`) writes `app/examples/<story>/page.tsx`
   from each story's Show code, made the way Storybook's Code panel makes it
   (`src/reactExamples.ts`). An example that starts with `'use client'` becomes a
   client component the page renders. Site components an example names, such as
   `SiteSearch`, come from `src/site.tsx`. The pages are ignored by git: edit the
   story or the library adapter, not the pages.
2. `next build` type-checks and prerenders every page. A page that fails in a
   Server Component fails the build, and the error names the page.

The Storybook package's `src/reactServerComponents.test.ts` checks the package's
own `'use client'` modules export only components.

## When it fails

- **"Element type is invalid… got: undefined"**: the example uses dot notation
  such as `Card.Body`. Use the part's own export, `CardBody`.
- **"Functions cannot be passed directly to Client Components"**: the example
  passes a function, such as a render prop. Make it a client component: start
  its Show code with `'use client';`.
