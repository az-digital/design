# @az-digital/contracts

Component design contracts for the Arizona Digital design system. A contract records one
component's anatomy, independent of any platform: the parts it's made of, and what
sets each part's design properties: a design token from `@az-digital/tokens`
(`tokens.json`), or the component's own value. Contracts are data: they generate
nothing for any platform. Each implementation writes the component's own values its
own way, and a design contract test compares the implementation with its contract.

## Why design contracts

Without a contract, `tokens.json` does the wiring too: a component needs its own
token for everything it uses, even a color that only points at another token
(`button.label.color` → White). Those tokens add up, and each becomes a variable
designers have to manage in Figma.

A contract does the wiring instead, and holds what's specific to the component itself.
It points each part at tokens named the way the Naming page (Foundations › Tokens ›
Naming) describes:

- **Color tokens** for what they color and where, such as `az.color.bg.button.red-hover`
  and `az.color.fg.white`, which alias the brand colors. A context such as `button`
  covers anything that behaves like one, so components share it.
- **Scales** of numbered or named steps (`az.spacing.100`, `az.radius.pill`). There are no
  tokens named after their values (`az.dimension.50`): a name that's its own value can
  never change, and it ties unrelated decisions together.
- **Shared decisions**, such as the focus ring's width (`az.focus-ring.width.md`), named
  after Bootstrap 6's name for them.
- **The component's own values**, such as its sizes and timings, written in the
  contract like a DTCG token, with a description of what each is for.

The idea comes from the design-system contracts proof of concept
([southleft/ds-contracts-poc](https://github.com/southleft/ds-contracts-poc)), whose
contracts likewise bind a component's parts to tokens.

## A contract

`contracts/<component>.contract.json`, checked against
[`contract.schema.json`](./contract.schema.json):

```json
{
  "$schema": "../contract.schema.json",
  "id": "button",
  "name": "Button",
  "description": "An action in a form, a dialog or a page…",
  "sources": ["az-digital/arizona-bootstrap#2281: 2026 brand buttons"],
  "variants": {
    "color": {
      "description": "The button's colors, each for the backgrounds named in its description.",
      "default": "red",
      "options": {
        "red": {
          "description": "Red, the primary button, on White, Cloud or Caliche.",
          "anatomy": {
            "root": {
              "tokens": { "fill": "{az.color.bg.button.red}" },
              "states": { "hover": { "fill": "{az.color.bg.button.red-hover}" } },
              "parts": { "label": { "tokens": { "color": "{az.color.fg.white}" } } }
            }
          }
        }
      }
    }
  },
  "anatomy": {
    "root": {
      "description": "The button: its shape, border and padding.",
      "tokens": {
        "padding.y": {
          "$type": "dimension",
          "$value": { "value": 9, "unit": "px" },
          "$description": "Button top and bottom padding, so the button is 46px tall."
        }
      },
      "states": {
        "focus-visible": { "ring.width": "{az.focus-ring.width.md}" }
      },
      "parts": {
        "label": { "description": "The button's text." }
      }
    }
  }
}
```

- **`id`:** the component's name. Its own tokens, if it has any, are `az.component.<id>.*`.
- **`sources`:** where the decisions come from, such as reviewed pull requests.
- **`anatomy`:** a tree of parts, starting at `root`, the component itself. Each part
  has a `description` and can have:
  - **`tokens`:** its resting look. Each design property is either a reference to a
    token in `tokens.json` (`"{az.color.brand.blue}"`), or the component's own value,
    written like a DTCG 2025.10 token: a `$type` (`dimension`, `duration`,
    `cubicBezier`, `fontFamily`, `fontWeight`, `number` or `color`), a `$value` and a
    `$description`. A `color` value is only for a color that isn't in the brand palette
    yet, and its description says so.
  - **`states`:** what changes in `hover`, `focus-visible`, `focus-within`, `active`,
    `open` or `disabled`. Only what changes.
  - **`breakpoints`:** what changes from the width in the corresponding
    `az.breakpoint.<name>` token up. The key and token use the same name; only what
    changes.
  - **`parts`:** the parts inside it.
- **`variants`** (optional): ways the component varies, such as `size` or `color`. Each
  has a `description`, its `options`, and a `default` when the anatomy alone isn't
  complete (the button's anatomy sets no colors, so its `color` default is `red`). An
  option has a `description` and an `anatomy` that holds only what it changes, in the
  same shape.

Design properties are named the way tokens are, not after any platform's properties:
`color`, `fill`, `padding.x`, `gap`, `font.size`, `font.weight`, `line-height`,
`size`, `underline.offset`.

A `line-height` is a `number`: a multiple of the part's font size, as the line-height
tokens are (`1.3333` on an 18px label is 24px).

## Validation and build

```bash
npm run build:contracts
```

Validation refuses a contract, naming the problem, when it:

- doesn't match `contract.schema.json`, for example a bare value like `"50px"`, or a
  value with no `$description`,
- references a token that isn't in `tokens.json`,
- leaves one of its component's own tokens (`az.component.<id>.*`) unused, if it
  has any, so the contract and the tokens can't drift apart,
- has a variant option that changes a part the anatomy doesn't have, or
- names a variant `default` that isn't one of its options.

It also notes component tokens that only point at another token, which the contract
can reference directly. Those can be removed from `tokens.json`.

When it passes, it writes **`dist/contracts.json`**: every design property as a row
(part, state or breakpoint, property, and the token or value). It also writes
**`dist/manifest.json`** with contract names, variant defaults and options, and
a hash of the token source used to build it.
Component docs and design contract tests consume these data
files; they contain no implementation registration or platform output.

## Implementations and design contract tests

A contract doesn't generate CSS, Sass or any other platform's code, so the component's
own values live in one place. An implementation uses token outputs from
`@az-digital/tokens` for tokens, and writes the component's own values as its platform
needs them: Arizona Bootstrap's `$btn-padding-y` should be `9px` because the button's
contract says `9px`. A contract's pull request gives each implementation's maintainers
update instructions: which of their variables and rules change, and to what.

Each library configures fixtures and maps its implementation's contract parts
to rendered elements in its Storybook adapter. The
[browser testing library](https://github.com/az-digital/design/tree/main/packages/design-contract-testing)
compares computed styles with token output and contract values, using real
browser input for hover, pressed and keyboard-focus states and checking
breakpoint boundaries. It reports unsupported, unmapped, blocked and skipped
rows rather than treating them as passes.

In the Arizona Digital design repository, component stories run `npm run
test:design-contracts` checks against the implementations scoped by their
`lib:*` tags, using the libraries registered with the Storybook addon. Results
are attached to the story and shown in Storybook's Design contracts panel. The command reports
untested implementations and components without contracts. Drift and missing
coverage are reported without blocking CI, while setup errors fail. Agree on
the implementations and cases in the component issue; discovery cannot decide
which implementations are in scope. See the
[library addon guide](https://github.com/az-digital/design/tree/main/packages/storybook-addon-libraries#library-registration-and-design-contract-tests).

## Format interoperability

[Design System Contracts](https://github.com/southleft/ds-contracts-poc) also
describes named anatomy, states, variants and token bindings. Its current
universal contract uses CSS-property bindings and per-surface bindings, while
its v1 work is moving toward a recipe IR and primarily targets React and Figma.
Its v1 is unfinished and does not establish an Arizona Bootstrap integration.
Our contracts instead use platform-neutral design-property names, typed
component-owned values, variant defaults and breakpoint overrides, and generate
no platform output. DTCG-style values help exchange tokens but do not by
themselves define a component-contract format.

A future adapter would need explicit mappings for design properties and token
references, inline value types and descriptions, variant defaults, states and
breakpoints; unsupported or lossy decisions must be reported. Test a
round-trip with the button variants and a responsive component before claiming
interoperability. No migration or converter is assumed while the candidate is
unfinished.

## Adding a contract

1. Write `contracts/<component>.contract.json`, pointing each part's colors at the
   color tokens they use and shared decisions at their shared token, and writing
   everything else as the component's own values.
   Name any new token as the Naming page describes.
2. Run `npm run build:contracts`, and remove any component token it flags.
3. In the pull request, write update instructions for each implementation: which
   variables and rules change, to which token or value.
4. Configure fixtures and part mappings on each implementation's Storybook
   adapter. Review variants, parts and reachable states, and record deliberate
   skips.
5. Show the anatomy on the component's docs page:
   `<ContractAnatomy contract="<component>" />`.
