# mica — agent guide

CSS-first component library: custom element tags + styled native elements,
nearly no JS — a *progressive component library* (progressive enhancement:
each layer enhances working markup). Read [VISION.md](VISION.md)
(philosophy), [PROGRESSIVE.md](PROGRESSIVE.md) (where behavior is allowed
to come from: CSS-only / native behavior / JS-enhanced),
[ROADMAP.md](ROADMAP.md) (state).

## File map

- `mica.css` — the entire library. One file, four layers:
  `@layer mica.tokens, mica.preset, mica.elements, mica.layout`.
- Root `*.js` files — opt-in enhancement modules. Plain ES modules, one file
  per component, self-defining, no shared runtime. `avatar.js` is the generated
  exception: edit `tools/avatar.js`, then run `bun run build:avatar` to bundle
  Blobatar for direct browser use.
- `demo.html` — kitchen-sink testbed (every component on one page). This is
  what the feedback loop probes.
- `react-src/` — the React layer (`@akonwi/mica/react`), TSX. An adapter:
  components render the documented markup and add no behavior (see
  PROGRESSIVE.md § Framework adapters). `react-src/internal/vocab.ts` is
  the attribute vocabulary; component props derive from it (`VocabProps`),
  and it's tested against `mica.css` in both directions — an attribute
  value added to or removed from the CSS fails `bun run test -- react`
  until vocab follows. `react/` is the ignored build output
  (`bun run build:react`, run by `prepack`); never edit or commit it.
  Tests: `tools/react.test.tsx` (vocabulary, docs-markup parity,
  typecheck + negative type fixtures, build shape, server-component
  guard) and `tools/react-browser-check.tsx` (SSR → hydrate with React's
  dev build → lazy module registration, Chromium and WebKit). A docs code
  block that changes must keep its React parity fixture in step.
- `docs-src/pages/*.html` — authored documentation bodies. Navigation and
  page metadata live in `docs-src/pages.json`; shared markup lives in
  `docs-src/shell.html`; site-only styles live in `docs-src/site.css`.
  `index.html`, `docs/*`, and `llms.txt` are ignored generated outputs:
  run `bun run docs:build`, never edit or commit them. `bun run docs:check`
  checks local output when needed.
- `docs-src/react/` — the React edition of the docs (`docs/react/`,
  generated). Per page: `examples.tsx` (live examples, keyed by the HTML
  page's `data-example` markers), `code/<key>.tsx` (the JSX side of each
  `<pre data-code>` block; must render the HTML side's markup, intentional
  differences declared in `export const parity`), optional `behavior.ts`.
  `examples/<name>/` is the React version of `examples/<name>.html`. The
  contract is documented at the top of `tools/docs-react.tsx`; the build
  fails on a marker without its React side and vice versa. Changing a
  docs example or code block means changing its React side in step.
  `bun tools/react-docs-check.ts [slug…]` compares the editions (pixels,
  behavior, console) in Chromium and WebKit; island links are written
  relative to `docs/react/`. Pixels only see closed examples: a page that
  opens overlays needs a `behavior.ts` that records `surfaces()`.
- `tools/serve.ts` — Bun dev server on :8471 with caching disabled. Run it
  with `bun run docs:serve`, which builds the docs first; generic static
  servers may serve stale files.
- `tools/snapshot.ts` — snapshot tests (bun + Playwright, repo-side dev
  deps only; never shipped): computed styles + interactive states + axe
  pass + element-crop visual diffs (pixels ONLY where computed styles
  lie: vendor pseudos, drawn glyphs — cropped in BOTH Chromium and
  WebKit; engines disagree about exactly that territory). Baselines in
  `tools/snapshots/`
  (JSON + PNGs, macOS-blessed). `bun run snapshot:check` diffs;
  `bun run snapshot` re-blesses.
- Paper file "Mica" — the design source of truth: one artboard per
  component (Light, Dark, Anatomy), bound to tokens. New designs are
  explored and specified there before code; see the `mica-design` skill.
- `Package.swift`, `ios/` — Mica for iOS: the design system as a Swift package
  of SwiftUI styles and views (iOS 26), with UIKit where SwiftUI can't reach
  the design. Its design is the Vellum project "Mica", pages `ios/*`, not the
  Paper file; `ios/Sources/Mica/Generated/` is written from it by
  `ios/tools/generate.py` and never edited. `ios/Demo` is an app that uses the
  package; `ios/tools/sim.sh` builds it, tests the package and takes its
  picture in a simulator of its own. Read [ios/README.md](ios/README.md) and
  [ios/ROADMAP.md](ios/ROADMAP.md). None of the web rules below (snapshots,
  `mica.css`, docs) apply to it, and nothing under `ios/` ships in the npm
  package.
- `mockups/` — live prototype pages, only for concepts that need real
  interaction to judge; emptied once a decision is folded in (git
  history is the record).

## Non-negotiable working rules

1. **Verify rendered output, not source.** After any change to `mica.css`
   or markup, run the `mica-feedback-loop` skill: computed-style probes in
   **both** color schemes, the **parse-error canary** (probe the file's
   last rule block — a syntax error silently kills everything after it),
   and a delegated visual review when visuals changed. Evidence goes in
   the commit message.
2. **Snapshot check before every commit touching `mica.css` or
   `demo.html`:** `bun run snapshot:check` (every design token + curated
   element styles, both schemes, canary asserted; first run:
   `bun run snapshot:setup`). Unexpected diff = regression:
   fix it. Intentional diff = re-bless (`bun run snapshot`) and
   commit the baseline change WITH the CSS change — the baseline diff is
   the reviewable impact analysis. New components get probe manifest
   entries in the same commit.
3. **Consumers get no build step.** Artifacts are plain HTML + CSS + ES
   modules; view-source is part of the product. Repo-side generators are
   fine; runtimes, bundles, and preprocessors are not.
4. **Enhancement discipline** (PROGRESSIVE.md): never fake interactive
   behavior in CSS. If accessibility requires JS, it's an opt-in
   enhancement module that *enhances working markup, never renders it*.
5. **Design happens in Paper first** (`mica-design` skill): explore on a
   proposal artboard, decide with the user, spec the component artboard,
   then write code to match and verify it against the canvas. Live
   prototype pages in `mockups/` only when a concept needs interaction
   to judge.

## React layer conventions

- **What gets a component:** only where mica adds something JSX can't
  say directly — vocabulary (`data-variant` → `variant`), anatomy (parts),
  wiring (shared ids, module loading), or state native attributes can't
  carry (`indeterminate`, open state). Pure native elements (input,
  textarea, radio, select, fieldset, progress, meter, `data-tip`) get no
  wrapper; the docs show plain JSX.
- **Props mirror markup.** Attribute names and values unchanged; kebab
  becomes camelCase. Native defaults stay native (`Button` type is
  submit) — except invoker buttons, which set `type="button"` because a
  `commandfor`/`popovertarget` button in a form would submit it.
- **Composition:** compound parts under a provider that renders no DOM and
  owns ids and state (`Dialog`, `Popover`, `Accordion`, `Segmented`);
  explicit variant components over mode booleans (`DrawerContent`,
  `PopoverMenu`, `DialogDismiss`). Flat named exports, never `Dialog.Content`:
  a server component can't dot into a `"use client"` module.
- **Native open state** goes through `internal/open-state.ts`
  (`useNativeOpen`): the element reports user actions, props drive the
  element's own API, a rejecting controlled parent wins, no echoes, and a
  user who acted before hydration is adopted (StrictMode-safe). State
  that is really one value lives on the provider, not the items — an
  exclusive `Accordion` owns `value`, so items can't fight; a write guard
  stops (and reports) any fight the platform can't settle. `suppressHydrationWarning`
  is allowed only on an element whose attributes a module or the user may
  legitimately change before hydration (seeded avatar, dialog, details),
  with a comment saying which.
- **Server vs client:** a module without `"use client"` uses no hooks or
  context (the build test enforces it). Enhancement modules load only
  through `MicaModule`/`useMicaModule`, never at import time.
- **Enhanced hosts carry the hydration gate.** A host whose module changes
  markup spreads `usePending()` (or renders through `PendingHost` from a
  server-safe file): `data-m-pending` during SSR and hydration only. A new
  module that writes or moves markup must skip a pending host and enhance
  on its removal; prove it with a late-boundary fixture
  (`tools/react-fixtures/gated.tsx`) that fails without the gate.
- **Module events** are `m-on-<what>`, bubbling, with a `detail`
  (`m-on-change`, `m-on-toggle`). Type them on the element's interface,
  never in the global `HTMLElementEventMap`: names repeat across modules,
  and conflicting globals break consumers who check libraries
  (`tools/react.test.tsx` typechecks every `.d.ts` together with
  `skipLibCheck: false`). Listeners check `event.target`.
- **Module-read attributes** that the CSS doesn't style go in
  `moduleVocab` (`internal/vocab.ts`); `fullVocab` merges both per tag and
  `types/react.d.ts` must equal it.

## CSS conventions

- **Tokens for every design decision.** Components reference semantic roles
  (`--color-primary`, `--color-border`…), never raw scale steps or literal
  values. Theming must stay "swap token values".
- **Attributes only set custom properties; rules only read them.**
  `<m-vstack gap="lg">` and `style="--gap: 2rem"` are the same mechanism.
- **Specificity discipline:** base structure is zero-specificity
  (`:where()`), source order resolves; state selectors (`:checked`,
  `:hover`) carry natural specificity, and overrides of state must match
  it. Both failure modes have bitten — see comments in `mica.css`.
- **Vendor pseudo-elements get their own rules** — one unknown selector in
  a list invalidates the whole rule.
- **Escape hatches are documented at the point of change**: when a default
  displaces an alternative (round radio, colorful primary, un-square), the
  alternative lives as a theme snippet in a CSS comment right there.

## API surface & semver (internal policy)

Light DOM means markup is API. This is the line between "users may depend
on it" and "we may change it." The `mica-release` skill applies this at
release time; this is the reference.

**API surface — changing any of these is a breaking change** (pre-1.0:
allowed in a *minor* bump, but must be called out in release notes with a
migration line; post-1.0: major):

- Element names and their attribute vocabularies, including each
  enumerated value (`gap="sm|md|…"`) and boolean attributes (`wrap`)
- Positional child contracts (`m-sidecar` first/last-child roles)
- Variant and size class names on native elements (`.primary`, `.small`)
- Token *names* and *semantics*: role meanings, scale-step meanings
  (step 6 = default border), knob names (`--hue`, `--status-chroma`)
- Layer names and order (`mica.tokens, mica.preset, mica.elements,
  mica.layout`) — consumers order their own layers against these
- Documented markup anatomy in `docs/` recipes (dialog structure,
  `m-field`/`m-error match`, tabs markup) — if a docs page shows it,
  it's frozen
- Enhancement-module contracts: attributes read, events fired, enhancement
  behavior when JS is absent
- Browser-support floor (dropping a fallback is breaking)
- React layer: exported component names, their prop names and accepted
  values, the element each renders by default, and the React peer range
  (`>=19`). Prop vocabulary follows the attribute vocabulary, so an
  attribute change is a React change in the same release.

**Not API — changeable in any release:**

- Exact color values behind a step/role — step *semantics* are frozen,
  the OKLCH numbers are tunable (visible repaints still deserve a
  release-note line)
- Selector implementation, specificity strategy, internal custom
  properties not shown in docs (`--m-sel-index` and friends)
- Preset opinions' exact values (rhythm sizes, focus-ring width) — same
  repaint courtesy applies
- docs/demo/tools, file layout beyond the published `exports` entries
- `react-src/internal/*` beyond what `react/index` re-exports

**Gray zone rule:** if unsure whether something is depended-upon, it's
API. When a change is desirable but breaking, prefer additive (new value,
new attribute) + deprecation note over mutation.

## Design language (the default theme)

Square (radius tokens = 0), pure neutral grays, near-black `--color-primary`
(inverts in dark), one blue accent reserved for focus/selection (focus ring, highlights,
selected-tab rule, the select picker's `::checkmark`; checkbox/radio/
switch checked fills ride primary, not accent),
orange warning. Dark mode is `light-dark()` + `color-scheme` — no classes.
Checked-state grammar: checkbox = fill + glyph, radio = fill + pip,
switch = fill + block. Field text never drops below 16px (iOS zoom) on touch
pointers; the footer's rows-per-page select is the one fine-pointer exception
(inherits the footer size, back to 1rem under `pointer: coarse`).

## Gotchas that already cost time

- CSS parse errors kill only *trailing* rules — hence the canary.
- Aside browser tabs cache HTML **and** CSS; `tools/serve.ts` sends no-store,
  but cache-bust probe URLs anyway.
- `getComputedStyle` lies about vendor pseudos (returns element styles) —
  verify progress/meter/picker visually.
- `light-dark()` accepts **colors only**. Feeding it `url()`s is invalid:
  Chromium computes it to `none` yet paints a *degraded* glyph, iOS Safari
  drops it entirely. Image-valued tokens swap schemes via the
  `prefers-color-scheme` media query in the tokens layer instead — which
  also means the `colorScheme`-style forcing trick does NOT flip them;
  use `emulateMedia`/OS scheme when probing them.
- **Both test engines (Playwright Chromium AND WebKit) run ahead of
  shipped Safari.** Invoker commands worked in every local test while
  iOS 26.0 had no support (landed 26.2) — the rig cannot catch
  not-yet-shipped platform features. Before using anything Baseline
  *newly*-available in a recipe, check `web-features` data and either
  provide a fallback/shim (see `invoker.js`) or don't use it. For
  rendering divergence on shipped iOS, use the feedback-loop skill's
  channel 4 (iOS Simulator + self-measuring scratch page).
- **Listeners above a module run late, and a user event runs microtasks
  between listeners.** React delegates `onClick`/`onInput` at its root;
  routers intercept links at the document. A module that checks
  `event.defaultPrevented` in a `queueMicrotask` doesn't see their
  `preventDefault()`. That's why plain link clicks close the sidebar,
  header Menu, and breadcrumb menu whether or not they were prevented.
  A module listening at the document also runs before React's root
  handlers (`m-field`: the React example uses `onInputCapture`).
  Script-dispatched clicks hide both effects, so test with real input
  (`tools/link-dismiss-check.ts`).
- Shipped iOS sizes a dialog's fit-content height from children's
  flex-basis: `flex: 1` (basis 0%) collapses the body to a scroll
  strip. Use `flex: 1 1 auto` in top-layer composition (see the
  comment at the dialog body rule).
- **iOS lacks the `overlay` property and its top-layer transitions are
  broken.** Two consequences, both bit: (1) a popover/dialog with an
  `@starting-style` entrance *freezes at the start styles* on iOS
  (`opacity:0` = invisible) with no reflow to kick it — this is why
  toasts "didn't work". Gate top-layer entrance animations behind
  `@supports (overlay: auto)` so iOS renders at the resting state
  instead of vanishing. (2) `overlay` won't transition on *exit*, so
  `::backdrop` is dropped from the top layer instantly on close — can't
  be faded; the mobile drawer paints its scrim from the sheet element
  (100vmax box-shadow) instead. `@supports (overlay: auto)` is the
  reliable iOS-vs-not discriminator for these.
