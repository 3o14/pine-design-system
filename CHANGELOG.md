# pine-design-system

## 1.6.0

### Minor Changes

- 2ba0b4d: Add an `Alert` component for inline messages that don't block the page, such as a failed save or an upcoming maintenance notice.
  - `intent` sets the color and the default icon, and `variant` (`weak`, `outline`, `solid`) sets the emphasis.
  - `danger` and `warning` render `role="alert"`; the other intents render `role="status"`. Pass `role` to override it.
  - `title`, `action` (buttons or links below the text), and `onClose` (shows a dismiss button) are optional.
  - In every variant, the text and icon meet contrast requirements in every theme, light and dark. Every variant stays distinct in forced colors mode.

- b064599: Add `ToastProvider` and `useToast` for brief notifications, such as "Changes saved", that stack in a corner of the window and close on their own.
  - `toast.add()` shows a toast and returns its id; `update` and `close` change or close it, and `close()` with no id closes them all. Adding an id that is already open updates that toast, so a repeated message shows once.
  - `toast.promise()` shows a loading toast with a spinner that turns into a success or error toast when the promise settles.
  - `intent` sets the icon and how urgently screen readers announce the toast (`danger` and `warning` with high priority). `variant` is `surface` (colored icon) or `solid` (filled).
  - `action` adds a button such as "Undo". Toasts pause while hovered or focused, can be swiped away, and F6 moves focus to them.
  - `ToastProvider` takes `position` (six corners and edges), `limit`, `timeout`, `closeLabel`, and `className` (for moving the stack clear of a fixed header). `createToastManager()` shows toasts from code outside React.
  - Each design gets its own look: a pixel frame with a back plate in game, and a hand-drawn outline in crayon.

- 0865ef9: `Dialog`'s close button now has an accessible name. It showed only an icon, so screen readers announced it as an unnamed button. It is named "Close" by default; `closeLabel` changes it, for example to translate it.
- e823aaa: `Dialog` fixes:
  - `closeOnEscape={false}` now keeps the dialog open when Escape is pressed. It used to turn off modal behavior instead, so Escape still closed the dialog, focus could leave it, and the page behind scrolled. The dialog is now always modal.
  - Other HTML attributes, such as `id`, `aria-*`, and `data-*`, now reach the dialog element instead of being dropped.
  - `Dialog` forwards its ref to the dialog element.

- 819a2c3: `ProgressBar` has a pixel-game look in the game theme: ten cells inside the pixel frame, each worth 10% of the range. Progress fills whole cells and rounds down, so the bar only looks full at the maximum. The indeterminate bar moves a group of three lit cells one cell at a time. In game light the empty cells use `neutral.border`, because the previous track color disappeared on a white page, and the `neutral` intent fills cells with `surface.textMuted` so filled and empty cells stay distinct. The bar's look in basic and crayon is unchanged.

  In every theme, the default value text (`showValue` and `aria-valuetext`) now rounds down to a whole percent to match the cells, so 99.6% reads "99%" instead of "100%". A custom `formatValue` is unaffected.

- ec38d92: `Spinner` has a pixel ring in the game theme. The ring is drawn on an 8×8 grid with a dithered track (solid at `small`), and the arc moves around it one pixel at a time instead of the highlighted square edge. Under `prefers-reduced-motion` the arc holds still and the spinner fades slowly, as before. Basic and crayon are unchanged.
- b9f68f6: Add a `foreground` color token for intent-colored text, and give crayon light a pastel primary.
  - Every intent has a new `foreground` token. It is the color for intent-colored text on the page, and it contrasts at least 4.5:1 with the page background, the elevated background, and the intent's `weak` background in every theme and mode.
  - Outline, ghost, and weak `Button` and `Badge`, the selected `Tab`, the highlighted `Dropdown` option, `Text` with an `intent`, and `TextField` status messages now use `foreground` instead of `surface`. `surface` is a background color, so this text was hard to read in many themes, as low as 1.22:1. In crayon light, outline `secondary` text was almost invisible. Basic light `warning` was 1.53:1.
  - Crayon light's default primary is now a pastel violet (`#a78bfa`) with dark text, to match the theme's other intents. Before, it used the shared `#7c3aed`. `ThemeProvider` now sets each design's default primary when `primaryColor` isn't set.
  - A generated `primaryColor` palette includes `foreground` too, and `ThemeProvider` sets it as `--pie-primary-foreground`.
  - Focus rings (`Checkbox`, `Dropdown`, `Tab`, `Dialog`, `Switch`), the `TextField` focus border, and the checked `Checkbox` border use `foreground` too, so they keep 3:1 against the page with the lighter crayon primary.
  - The checked `Checkbox` check and the selected `Dropdown` option text use the intent's `text` token instead of a fixed white, so they meet 4.5:1 on the intent's surface. The white check was hard to see on warning yellow and on the crayon pastels.
  - Subtle `Badge` backgrounds and the `TextField` focus glow now render. They appended a hex alpha to a `var()`, which is invalid CSS, so they never showed.
  - `ColorScale` is unchanged. `foreground` lives on the new `IntentColorScale` type, and `getPrimaryColorVars` / `applyPrimaryColorVars` accept a scale without it, falling back to `surface` as before.

- ca7968b: `Spinner` now has a crayon look: a slightly lopsided, hand-drawn ring with the shared bumpy edge, and paper and wax grain on the stroke only. The center stays clear. Basic and game are unchanged.
- f5e477a: `Toast`: `anchor` and `side` on `add` and `promise` show a toast next to an element, with an arrow pointing at it, instead of in the stack. Use it for feedback about that element, such as "Copied" beside a copy button.
- 4363b05: `Toast` updates:
  - `toast.promise()` takes an `id`, so `update` and `close` can reach the loading toast while the promise is pending, for example to show progress or to cancel. An id that is already open turns that toast into the loading toast.
  - `toast.update()` takes a `timeout`, which restarts the timer. A toast added with `timeout: 0` while work runs can close on its own once the work is done.

- c2a6f92: Upgrade `@base-ui/react` to 1.9.0, which brings its fixes to focus handling, timers, and form controls.
  - `Checkbox`: Enter no longer toggles the checkbox. Like a native checkbox, it submits the form through its default submit button; Space still toggles.
  - `Dialog`: focus moves into the dialog just after it opens, rather than in the same commit. Tests that press Tab right after opening a dialog should wait for focus first.

### Patch Changes

- 8812298: Give game dark mode saturated arcade colors for the solid intents, in place of the near-white pastels.
  - `primary`, `secondary`, `success`, `warning`, and `danger` in game dark now use saturated colors (`#9466ff`, `#1fb8ff`, `#22e06b`, `#ffb020`, `#ff4d5e`) with dark text. Before, `toNeon()` lifted the 400 steps to near-white pastels (`#d6eeff`, `#ffefd6`) that clashed with the white pixel frames.
  - Solid text keeps at least 5:1 in every state. Hover and active mix in white, so they only raise the contrast.
  - The game dark default primary is now `#9466ff`, set by `ThemeProvider` when `primaryColor` isn't set. A custom `primaryColor` is unaffected.

- 865e938: Raise solid intent text contrast to WCAG AA (4.5:1) in every theme, mode, and state. This fixes solid `Button` and `Badge` text that fell as low as 2.77:1.
  - Light mode `primary`, `success`, and `danger` (white text) are one step darker. The default primary is now `#7c3aed` (was `#8b5cf6`), success `#15803d`, and danger `#dc2626`.
  - Crayon light `danger` keeps its pastel red and uses dark text.
  - In dark mode, hover and active states under dark text now get lighter instead of darker, so they no longer lose contrast (e.g. basic dark `secondary` active was 2.36:1).
  - `primaryColor` on `ThemeProvider` picks white or dark text by real WCAG contrast. When neither reaches 4.5:1, the generated surface is darkened or lightened just enough to pass, and hover and active move away from the text color.
  - `docs/public/tokens/design-tokens.json` now lists the dark mode `weak` values the themes actually ship (`35%, black`).

## 1.5.0

### Minor Changes

- b6a3374: Add a `Spinner` component for loading states whose progress can't be measured.
  - `size` (`small` 16px, `medium` 24px, `large` 32px) and `intent` (the color of the spinning arc; `current` follows the parent's text color for use inside buttons).
  - Renders `role="status"` with a visually hidden `label` (default `"Loading"`) so screen readers announce it.
  - `decorative` renders a purely visual spinner (no role, hidden from assistive technology) for use inside buttons or alongside other spinners.
  - In the game theme the highlighted edge steps around a square ring in eight positions. Under `prefers-reduced-motion` the spinner stops moving and fades slowly instead. In forced colors mode the arc uses a distinct system color so it stays visible.

### Patch Changes

- 6780f8b: Components under a nested `ThemeProvider` no longer pick up the outer provider's theme styles. Game and crayon overrides matched the theme class on any ancestor, and the outermost provider puts its class on `<html>`, so a nested basic provider still rendered game pixel frames, a crayon provider inside a game one got both themes at once, and popups followed `<html>` instead of their own provider. Overrides now apply only to the theme of the component's own root, or of its popup's portal.
  - Affected: `Badge`, `Button`, `Checkbox`, `Dialog`, `Dropdown`, `ProgressBar`, `Switch`, `Tab`, `TextField`, `Tooltip`.
  - `ProgressBar`: the basic dark theme's track color was shipped in `style-game.css`, so it only applied when the game stylesheet was loaded. It is now in `style.css`.
  - `Dialog`: the popup sets the theme's text color and font, so its header and a custom `footer` no longer inherit the page's, which can belong to another provider.

## 1.4.0

### Minor Changes

- 2889081: `ThemeProvider` now decides on its own whether to set the theme class on `<html>`, so the `applyGlobal` prop is no longer needed and is deprecated. It still works, but logs a warning and will be removed in the next major version.
  - A `ThemeProvider` nested in another one leaves `<html>` alone; the outermost provider owns it.
  - When several top-level providers are mounted, the first one owns `<html>` and hands it to the next when it unmounts, so they no longer overwrite each other.
  - Fixes a nested provider wiping the outer provider's theme class from `<html>` when its own theme changed (with `applyGlobal={false}`) or when it unmounted.
  - `applyGlobal={false}` now leaves `<html>` untouched instead of clearing it, so a class set by `getThemeInitScript()` is kept.

  To migrate, remove `applyGlobal` and render one `ThemeProvider` at the root with the others nested inside it.

## 1.3.1

### Patch Changes

- 9e81734: Fix portaled popups losing their theme and primary colors. `Dropdown`, `Dialog`, and `Tooltip` render their popups in `<body>`, outside the `ThemeProvider` container.
  - **Primary colors:** The themes read the primary scale from `--pie-primary-*` custom properties with no fallback, and those were only set on the provider's container. Every popup had unset primary colors, so a primary `Button` inside a `Dialog` had a transparent background, and `primaryColor` never reached any popup. The same happened to every component used outside a `ThemeProvider`. The theme tokens now fall back to the default primary scale, and `ThemeProvider` exposes the active variables as `primaryColorStyle` on the theme context.
  - **Popup theme:** The three popups now put the active theme class and primary color variables on their portal element, an ancestor of every part of the popup. Before, the `Dropdown` popup had no theme class at all (a transparent background with `applyGlobal={false}` or outside a `ThemeProvider`, and the outer theme's color tokens inside a nested one), and `Dialog` and `Tooltip` carried it on the popup itself, so their game and crayon styles, which match an ancestor's theme class, were skipped with `applyGlobal={false}`.
  - **`Dropdown` selected option:** The selected-option styles targeted `[data-selected='true']`, but Base UI sets `data-selected` with an empty value, so the selected option was never highlighted. They now target `[data-selected]`.
  - **`ThemeProvider` without `matchMedia`:** It no longer throws where `window.matchMedia` is missing (such as jsdom); the system theme resolves to `light`.

## 1.3.0

### Minor Changes

- 5023089: Make the `rounded` prop's `small`, `medium`, and `large` steps visibly distinct on `Button`, `Badge`, `TextField`, and `Dropdown` in every theme. Before this change, `medium` and `large` looked the same on smaller components, and every step looked the same in the game theme.
  - **basic and crayon:** Each component now has its own radius tokens sized for its height, and `large` is always a full pill. Some defaults change as a result. The basic `Badge` is no longer a pill at the default `medium`. crayon components are less rounded at `small` and `medium`. basic `TextField`/`Dropdown` default to 12px instead of 16px.
  - **game:** `rounded` steps the corners of the pixel frame: `small` is square, `medium` keeps the existing one-step notch, and `large` cuts a two-step corner. The `Button`'s back plate (every variant except `ghost`) follows the same shape, so it now has a one-step notch at the default `medium`.
  - **`TextField` with `variant="filled"`:** A `large` radius rounds the top corners into a half-circle instead of a dome.

  Token changes: adds the `pill` foundation radius (`9999px`), plus `component.badge.radius`, a `small`/`medium`/`large` `component.input.radius`, and the `shadow.pixelColor` theme tokens. Removes `shadow.pixelBoxRaised`.

### Patch Changes

- 2dd56f0: Fix the game and crayon theme fonts returning 404 in apps that install the package. The `@font-face` rules pointed at a site-root path (`/font/...`), but the font files ship inside the package, so consumer apps had nothing at that path and fell back to a default font. They now use a path relative to the stylesheet (`./font/...`), which bundlers resolve to the packaged files.

  `ThemeProvider` now lazy-loads the game and crayon stylesheets with `import()` instead of injecting a `<link>` to a URL built from `import.meta.url`. The `<link>` bypassed the consumer's bundler, so the fonts still 404'd when the theme CSS was loaded by `ThemeProvider` rather than imported directly, and in Vite dev the stylesheet itself 404'd.

  The crayon font file is renamed from `온글잎-승훈체.woff2` to `OnGeulipSeunghun.woff2` to avoid non-ASCII filename issues. The `font-family` name is unchanged. The build now fails if the shipped CSS contains a site-root `url()` or an inlined font.

## 1.2.0

### Minor Changes

- 8288d75: Fix `Dropdown` popup rendering off-screen. Base UI Select's default trigger-alignment positioning stretches its internal positioner from the trigger to the viewport edge, so the popup's hardcoded `top: calc(100% + 4px)` offset was computed against that stretched box instead of the trigger, pushing the popup out of the viewport. The popup now uses standard anchored positioning (matching `Tooltip`), and `side`, `align`, and `sideOffset` props are exposed for customizing placement.
- b84d9da: Give the game theme's `solid`, `outline`, and `weak` `Button` variants a layered, pressable arcade look. At rest, a back plate sits 4px down and to the right of the face, so the button reads as two stacked layers. `solid` uses the pixel-border color for the plate, and `outline`/`weak` use their intent border color. When pressed, the face translates 4px onto the plate and the layers merge. Pressing happens on `:active` everywhere, and on `:hover` only on hover-capable devices (`@media (hover: hover)`), so touch devices don't get a stuck "pressed" look after a tap. Layout doesn't shift, because the movement uses `transform`. Disabled buttons keep the layered look but don't move, and `prefers-reduced-motion` removes the transition while keeping the state change. Adds a `shadow.pixelBoxRaised` theme token (game only; `none` in basic and crayon).
- 94a9d9c: Fix a crash in React Server Components: importing anything from `pine-design-system` inside a Server Component (no `"use client"`) failed the build with `TypeError: createContext is not a function`, because the single bundled entry had no `"use client"` directive and `ThemeContext`'s module-scope `createContext` call got evaluated under React's server condition.

  The library now builds as two entries. The main `pine-design-system` entry (all components + providers, still the same exports as before) is correctly marked `"use client"`. A new `pine-design-system/tokens` subpath exports only the pure design token values (colors, radius, spacing, shadow, typography, theme class names) with zero React/DOM dependency, safe to evaluate in server-only logic (Server Components, Route Handlers, `generateMetadata`).

  Existing `import { ... } from "pine-design-system"` usage from Client Components is unaffected.

### Patch Changes

- 945284c: Fix dark theme contrast regressions in the `weak` color token. `getWeakColor()` always mixed toward white, so in dark themes (basic/game/crayon) the `Button` outline/ghost hover background and the `Button`/`Badge` `weak` variant background collapsed to near-white, making the accent-colored text on top unreadable (e.g. `<Button intent="secondary" variant="outline">` on the game dark theme). Dark-theme `weak` tokens — including the `--pie-primary-weak` CSS variable — now mix toward black instead, restoring WCAG-acceptable contrast. Also fixes `ProgressBar`'s track background, which relied on the same token and had become nearly invisible against the dark page background as a side effect of the above fix.
- e3a78de: Fix `intent="neutral"` using the neutral surface (background-fill) token as its
  foreground color instead of the neutral text token, making it unreadable in dark
  themes. Affected `Text`, and the same pattern in `Button` (outline/ghost/weak),
  `Badge` (outline/subtle/weak), `Tab` (selected-tab text), and `Dropdown`
  (hover/focus-ring text).
- 9e33c32: Fix unreadable text on `solid` `Badge` and `Button` in the game and crayon themes. The `secondary`, `success`, and `warning` intent `text` tokens were white on very light neon/pastel surfaces (as low as 1.13:1). They now use the theme's dark ink (`slate[900]` for game, `charcoal[500]` for crayon), and dark-mode `danger` uses `slate[900]` to match the basic dark theme. Every affected pair now meets WCAG AA (4.5:1). Light-mode `danger` is unchanged and tracked separately.
- cd8236d: Fix a React hydration mismatch in `ThemeProvider` when `syncWithSystem` is on (the default): the initial theme was computed by reading `window.matchMedia` directly inside a `useState` lazy initializer, so the server (no `window`) and the client's first render (real OS preference) could disagree, producing a mismatch on every themed element. The system-theme detection now goes through `useSyncExternalStore`, which keeps the server and the client's hydration render in lockstep (falling back to `light`) and only picks up the real OS value immediately after hydration — with no regression for pure client-rendered apps (Storybook, etc.), which still get the correct theme from their very first render.

  Also adds `getThemeInitScript()` to the `pine-design-system/tokens` entry: an opt-in helper for consumers who want to inline a blocking script in their document `<head>` and eliminate even that post-hydration flash, following the same pattern as `next-themes`.

  Minor behavior refinement as part of this fix: a manual `setTheme()` call now persists even when `syncWithSystem` is on — previously, the next OS theme change would silently overwrite a manual choice. Manual selections are now sticky until you call `setTheme()` again, matching how a theme toggle button is normally expected to behave.

## 1.1.1

### Patch Changes

- 193b7a5: Add machine-readable docs for AI coding agents: `llms.txt`/`llms-full.txt` (served on the docs site and now also shipped inside the published package), per-prop JSDoc on every component's Props interface, and a W3C DTCG-formatted design tokens JSON export.
- d1b0b39: Fix game and crayon theme CSS failing to load at runtime. Dynamic import with a bare specifier was unresolvable in the browser, and a template-literal `import.meta.url` fallback was silently broken by Rollup. Replaced with static string URL derivation and `<link>` tag injection.

## 1.1.0

### Minor Changes

- f834b03: Add Tooltip component with support for placement (`side`, `align`), optional arrow, open state control (`open`, `defaultOpen`, `onOpenChange`), hover/close delay, and disabled state. Includes a shared `TooltipProvider` for cross-tooltip grouping behavior.
- 8fce678: Add `ProgressBar` component built on `@base-ui/react` Progress. Supports determinate and indeterminate (`value={null}`) states, three sizes, and six color intents, with theming for basic, game, and crayon. Renders `role="progressbar"` with full ARIA wiring — `label` is required for an accessible name and `formatValue` drives both the displayed value and `aria-valuetext`.
- c8b3ddc: Split theme CSS into per-theme chunks at build time, reducing the basic-theme bundle from 109 KB to 35.5 KB. `ThemeProvider` now lazily loads `style-game.css` and `style-crayon.css` on first design switch. Adds `cssLoading: boolean` to `ThemeContextValue` and exports theme class names (`basicLightTheme`, `basicDarkTheme`, `gameLightTheme`, `gameDarkTheme`, `crayonLightTheme`, `crayonDarkTheme`) as public API.

## 1.0.2

### Patch Changes

- 4e607f4: Release pine-design-system@1.0.1 and pine-ui-kit@1.0.2 bridge

  **Other Changes:**
  - release pine-design-system@1.0.1 and pine-ui-kit@1.0.2 bridge
  - rename package to pine-design-system and add pine-ui-kit bridge

## 1.0.1

### Patch Changes

- 2700bbb: rename prop and package name

  package name changee
  `pine-ui-kit` -> `pine-design-system`

  prop name change
  1. `mode` -> `theme`
  2. `theme` -> `design`

## 1.0.0

### Major Changes

- ca45e68: ucrayon theming TextField

  **New Features:**
  - Switch crayon theming
  - Dropdown crayon theming
  - crayon theming layer

  **Other Changes:**
  - crayon theming TextField
  - delete CrayonTextureButton
  - crayon theming Dialog
  - crayon theming Checkbox
  - crayon theming Button
  - Badge crayon theming

### Minor Changes

- 336a9a4: Component updates and improvements

  ## New Components
  - **Tab**: Added tab interface component for organizing content

  ## Component Improvements
  - **Base UI Migration**: Migrated all interactive components to Base UI for better accessibility and form handling
    - Enhanced Button, Switch, Checkbox, Dialog, Dropdown, and TextField components
    - Improved keyboard navigation and screen reader support
    - Better form validation and state management

  ## Browser Support
  - **iOS 26+ Safari**: Added backdrop support for overlay components like Dialog and Dropdown

- 78ca38b: **New Features:**
  - Tab indicator
  - game theming Dropdown
  - game theming Dialog
  - game theming Checkbox
  - Checkbox delete prop - variant, rounded
  - game theming Text
  - game theming Switch
  - TextField multiline prop
  - game theming textfield & font
  - game theming button
  - crayon theme

  **Bug Fixes:**
  - tab indicator
  - switch animation
  - dialog z-index

  **Other Changes:**
  - game theme padding
  - badge story
  - badge game dark theme
  - game badge ui
  - game theme font
  - crayon theme
  - theme layer

## 0.1.2

### Patch Changes

- dbd8174: provider export

## 0.1.1

### Patch Changes

- d58af62: refactor: move ThemeProvider to providers package for better dependency hierarchy
  - Moved ThemeProvider from components/ to providers/ package
  - Components now use useTheme hook instead of direct ThemeContext imports
  - Improved encapsulation and clearer dependency direction
  - No breaking changes - public API remains unchanged

## 0.1.0

### Minor Changes

- 4e1a358: Add `primaryColor` prop to ThemeProvider to allow custom primary color configuration. The primary color automatically generates all variant colors (solid, outline, ghost, weak) and disabled states. Each ThemeProvider instance can independently set its own primary color using CSS variables scoped to its container element.

## 0.0.3

### Patch Changes

- 26d6a48: Fix border styling consistency in Badge and Button components by explicitly setting borderColor and updating border property usage.
