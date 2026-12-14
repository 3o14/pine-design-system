---
name: create-component
description: Builds a new Pine Design System component end to end, in three approval stages (API proposal, six-theme mockup, tests/docs/PR draft). Use when the user asks to add, create, or implement a component that doesn't exist yet in src/components.
---

# Create Component (Pine Design System)

Builds a component through three stages and stops for the user's approval after each of the
first two. A wrong API or look found after the docs exist costs a rewrite of code, tests, and
docs; found at a stage gate, it costs one message.

The rules in `CLAUDE.md` still apply (forwardRef, `themeSelector` scoping, English text,
`pnpm run verify`, no `@ts-ignore`/`as any`/`.skip`). This skill adds what a component needs on
top of them.

## Stage 0: Gather inputs

Before designing, make sure you have:

- **Usage scenarios**: where it will be used, with real content (for example "plan picker on
  the billing page, each option has a price line"). Scenarios decide the API; without them it
  is guessed. If the request has none, ask for two or three before Stage 1.
- **Reference component**: the existing component it should match (sizes, spacing, states).
  If none is named, pick the closest one and say which.
- **Scope rule**: problems found in other components are listed, not fixed, unless the user
  says otherwise.

Create a worktree from `origin/main` on a `feat/<component>` branch, and run
`pnpm install --frozen-lockfile` in it.

## Stage 1: API proposal (stop for approval)

Show, without writing component code:

1. The props of each exported part, with types and defaults.
2. Two or three usage examples that cover the scenarios.
3. Each decision that has a real alternative, with the alternative, your recommendation, and
   why. Typical ones: compound parts vs a single component; where shared props live (group
   vs item); `label` prop vs children; controlled/uncontrolled props; which element gets
   `className` and the ref.
4. How it differs from the neighboring components (for example Radio vs Checkbox vs
   Dropdown), since that text goes into the docs.
5. Accessibility plan: role, how the accessible name is wired, keyboard behavior.

Wait for approval. Apply changes to the proposal before writing code.

## Stage 2: Component, styles, mockup (stop for approval)

### Component.tsx

- `React.forwardRef` for every exported part, with `displayName`.
- Wrap the `@base-ui/react` primitive when one exists. `node_modules` may be unreadable; then
  write against the expected API and let `pnpm run typecheck` confirm it.
- Theme class: `useTheme()?.themeClass ?? lightTheme`, put on the element that the theme
  selectors are scoped to. When parts can be placed anywhere by the consumer (items inside a
  group), give each part its own theme class rather than relying on a fixed DOM path.
- Name wiring: use `useId` + `aria-labelledby` for a visible label, set before `{...rest}` so
  a consumer's `aria-*` wins. Guard with a content check, not `label &&` (`0` renders as text).
- Omit props from the `HTMLAttributes` base that the component would silently drop (for
  example `children` when the text goes in `label`).
- A part that only works inside a parent reads a context that defaults to `null` and
  `console.warn`s with a `[pine-ui-kit]` prefix from an effect when it is missing.
- Pass the primitive's change details through (`onValueChange(value, eventDetails)`) instead
  of dropping them.
- JSDoc on the component and every prop: what it does, when to use which value, the default.
  These comments become the docs props table.

### Component.css.ts

- `recipe()` for variants, `style()` otherwise; colors only from `themeContract`.
- **Contrast**: a boundary that shows where a control is (unchecked ring, input border) needs
  3:1 against the page (WCAG 1.4.11); text needs 4.5:1. `surface.outline` and the crayon
  intent `border` colors are decorative and measure as low as 1.3:1, so don't use them for a
  control's boundary. Use `foreground` colors (`neutral.foreground`, or the intent's), which
  `contrast.spec.ts` keeps at 4.5:1 against the page. Fill text goes on `surface` in the
  intent's `text` color, as in Checkbox.
- **Specificity ties**: a compound or variant rule like `&[data-checked]` (0,2,0) ties with a
  scoped `themeSelector(…, "> &", container)` rule (0,2,0) and wins by coming later. When a
  theme must keep a property the variants set, either raise that theme rule (`> &[data-checked]`)
  or remove the property's effect (`borderStyle: "none"` instead of fighting `borderColor`).
- **game**: pixel frames from `@/tokens/themes/gamePixel.css` (`createPixelFrame`,
  `createPixelCornerFill`, `pixelRoundedVars`). The frame is drawn `PIXEL` outside the box, so
  add `margin: PIXEL` and a focus `outlineOffset` past the frame. Shapes must stay
  distinguishable: a radio is a stepped circle, not a square like Checkbox.
- **crayon**: the box goes transparent with no border; `::before` draws fill and bumpy outline
  (`createCrayonBeforeStyle`), `::after` the texture (`createCrayonAfterStyle`), and content
  that must sit above them gets `position: relative; zIndex: 1`.
- Animations get a `prefers-reduced-motion: reduce` override.

### Stories

Title `"Category/ComponentName"`, `tags: ["autodocs"]`, argTypes with descriptions in English.
Stories: Default (interactive), Sizes, Intents, each variant, States (disabled, read-only,
error, as relevant), and a form or real-content example. Never pin a design or theme in a
story; the toolbar switches them.

### Mockup and measurement

1. Run Storybook on a free port and capture one story that shows every state in all six
   themes (`globals=theme:light|dark;design:basic|game|crayon`). Combine them into one contact
   sheet image and send it.
2. Measure contrast in the browser with `getComputedStyle` (control boundary vs page
   background, for every intent and all six themes), and report the numbers. Fix anything
   under the thresholds above before sending the mockup.
3. Check keyboard focus is visible in every design.

Wait for approval of the mockup.

## Stage 3: Tests, docs, review, PR draft

### Tests (`Component.spec.tsx`)

Semantic queries and `userEvent`. Each test must fail if the behavior it names breaks; a test
that only asserts "nothing changed" also passes when the click does nothing, so assert the
callback too. Cover:

- Rendering, `className` placement, refs on each part, theme class with a non-default
  `ThemeProvider` (assert the specific theme class, for example `gameDarkTheme`).
- Accessible names: visible label, `aria-label`, consumer `aria-labelledby` override.
- Props that reach children through context (size, intent, orientation): assert the recipe
  classes, so removing the context breaks a test.
- Keyboard: Tab order, arrow keys in every orientation, Space/Enter, disabled items skipped.
- Controlled, uncontrolled, and clearing; disabled; read-only; cancelling a change.
- Forms: submitted value under `name`, `required` blocking submission.
- Warnings: the missing-parent warning fires, and does not fire in normal use.
- Every claim written in the docs (keyboard, forms, contrast) has a test or a measurement.

### Registration (all of these)

| File | Add |
| --- | --- |
| `src/components/ComponentName/index.ts` | Components and public types |
| `src/components/index.ts` | `export * from "./ComponentName";` (alphabetical) |
| `docs/scripts/generate-props.mjs` | `["kebab-name", "ComponentName/ComponentName.tsx", "ComponentNameProps"]`, one row per documented part |
| `docs/components/content/PropsDoc.tsx` | JSON import and `PROPS_MAP` entry per part |
| `docs/components/demos/ComponentName.tsx` | `"use client"` demos imported from `pine-design-system` |
| `docs/components/demos/index.ts` | Demo exports |
| `docs/mdx-components.tsx` | Demo imports and entries in `useMDXComponents` (two places) |
| `docs/content/components/kebab-name.mdx` | Page: Preview, Examples (one per prop with a `DocTable`), Accessibility, Guidelines (vs neighboring components, controlled vs uncontrolled), Props |
| `docs/content/components/_meta.ts` | Sidebar entry (alphabetical) |
| `docs/content/components/index.mdx` | Row in the right category table |
| `docs/public/llms.txt` | One-line entry |
| `docs/public/llms-full.txt` | Section: description, snippet, props table, Do/Don't; fix any existing text that mentions the component |
| `README.md` | Components table row; shared-props list if it uses `size`/`intent` |
| `.changeset/add-component-name.md` | `minor`, what it is and its notable behavior |

Then run `cd docs && node scripts/generate-props.mjs`, and if tokens changed, update the
foundation docs too.

### Verify

1. `pnpm run verify` (typecheck, lint, all tests).
2. `pnpm run build`, then `cd docs && pnpm build`. Nextra's "last modified timestamp" warnings in
   a worktree are expected.
3. `git status` shows only intended files.

### Review

Ask a separate reviewer (a code-review subagent, not the context that wrote the code) to
review the uncommitted worktree. Give it the design decisions so it challenges defects, not
choices. Fix what it finds, rerun verify, and report what you left unfixed and why.

### Report and PR

Report the API, the mockup, measured contrast, review results, and the out-of-scope problems
found. Commit with component-scoped messages (`feat(ComponentName): …`) and open the PR only
when asked, showing the PR body draft first.
