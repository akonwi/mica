# Changelog

## v0.16.0 — 2026-10-23

Introduces the React layer, `@akonwi/mica/react`: components that render mica's documented markup, server-component safe, with React 19 as an optional peer. Plain HTML is unaffected and existing markup keeps working, but a few contracts changed; each has a migration line below. The mobile sidebar no longer needs its `<dialog data-sidebar-dialog>` (name the panel with `dialog-label` on `<m-sidebar>`), the combobox status stays where you wrote it, plain link clicks close the mobile sidebar and header Menu even when a router prevents them, and the React JSX typings reject values the CSS never supported. List rows may now leave out `data-list-body`.

### Added

- **React components** (`@akonwi/mica/react`, React 19+, optional peer dependency). An adapter over mica's markup, not a second implementation: each component renders exactly the documented markup, and CSS-only components are server-component safe. This first release covers the CSS-only set: `VStack`, `HStack`, `ZStack`, `Center`, `Box`, `Grid`, `Sidecar`, `Switcher`, `Reel`, `Frame`, `Cover`, `Badge`, `Avatar`, `Skeleton`, `Card` (+ `CardHeader`, `CardBody`, `CardFooter`), `Callout` (+ `CalloutBody`, `CalloutTitle`, `CalloutActions`, `CalloutDismiss`), and `List` (+ the row parts; rows are plain `<li>`). Props mirror the attribute vocabulary (`<VStack gap="lg">`; kebab attributes become camelCase: `sideWidth`). `<Avatar blobatar>` registers `avatar.js` on the client after hydration. Native-behavior components: `Button` (`variant`, `size`; `as` renders a link or router link dressed as a button), `Checkbox` (`indeterminate`), `Switch`, `Segmented` + `SegmentedOption` (controlled or uncontrolled value over native radios), `Stepper` + parts, `Field` + `FieldError` (loads `field.js`), `Dialog` with `DialogTrigger`, `DialogContent`, `DrawerContent` (loads `drawer.js`), `DialogClose`, `DialogDismiss`, `Popover` with `PopoverTrigger`, `PopoverContent`, `PopoverMenu`, `PopoverClose`, and `Accordion` + `AccordionItem` + `AccordionSummary`. Dialogs, popovers, and independent accordion items accept `open`/`defaultOpen`/`onOpenChange`; an exclusive `Accordion` is controlled as one `value`/`onValueChange` (the open item, or null); the native element stays the source of truth for user actions (Esc, light dismiss, `form method="dialog"`, invoker commands — which work before hydration). Collection recipes: `DataTable`, `TableHeading`, `TableToolbar`, `TableFilters`, `TableSearch`, `TableSelection`, `TableClear`, `TableScroll` (loads `table.js`), `TableRegion`, `Table`, `TableDescription`, `TableStateCell`, `TableFooter`, `PageMeta`, `PageSize`, `Pagination`, `PageNumber`, `PageEllipsis`, `PageStatus`, `BottomNav`, `StatGrid`, `Stat` — each takes `as` (e.g. a router link for `PageNumber`). Plain native elements (inputs, radios, select, fieldset, progress, meter) need no component. JS-enhanced components register their module on the client: `Tabs` + `TabsList`, `Tab`, `TabsPanel` (string `value`/`defaultValue`/`onValueChange`); `Menu` (+ `MenuBack`, `MenuHeading`, `ContextMenuTarget`; submenus are nested `Popover`s); `CommandPalette` + parts; `Combobox` + `ComboboxInput`, `ComboboxOptions` (`onOptionSelect`, `status`); `Breadcrumbs` + `BreadcrumbOverflow`, `BreadcrumbCurrent`; `useToast()` (a stable `toast(title, options)`; preloads `toast.js` after mount); `Header` + `HeaderNav`, `NavigationMenu`, `HeaderMenuButton`, `HeaderBrand`, `HeaderActions`, `NavigationPanel`; and `SidebarLayout` (`sidebarId`, `dialogLabel`, `onToggle`) + `Sidebar`, `SidebarMain`, `SidebarToggle`, `SidebarClose`, `SidebarItem` and the item parts, with `useSidebar()` for state and `open`/`close`/`toggle`.

- **`tabs.js`:** a bubbling `m-on-change` event (`detail.index`) when the user selects a different tab, a `selectedIndex` property, and a silent `select()` from script that ignores an index with no tab (it used to deselect every tab). Tabs and panels added or removed after enhancement are picked up, keeping the selection. The event is typed on `MTabsElement`, since other modules fire their own `m-on-change`; check `event.target`.

- **`sidebar.js`:** a bubbling `m-on-toggle` event (`detail.expanded`, `detail.mobile`) whenever the panel's state or mode changes, and once when enhancement resolves. Toggles and close buttons rendered or replaced after enhancement now work and receive `aria-expanded`. Typed on `MSidebarLayoutElement`.

- **List rows without a body.** A row that is one run of text may leave out `data-list-body` (`<li>Text</li>`, or with a leading or trailing part): the `li` is then its own body, with the list's font size, line height, and wrapping, and a trailing part still sits at the inline end. Such rows used to render in the page's type, overflow on long unbroken text, and keep trailing content next to the text. Rows with a body are unchanged. Several paragraphs, a title with a description, or metadata still need the body.

- **`header.js`:** the nav, Menu button, and navigation groups are rescanned when they're added, removed, or replaced after enhancement. Adding a plain link keeps the current state, including an open Menu.

- **Hydration gate:** tabs, combobox, command palette, menu, header, and sidebar skip a host marked `data-m-pending` and enhance it when the attribute is removed, so a loaded module never edits markup a framework is still hydrating. Plain HTML never sets it.

### Changed

- **React JSX typings (`@akonwi/mica/types/react`) now match the CSS exactly.** They used to accept values that never had any effect; TypeScript now rejects them. Rendering is unchanged — these values were always ignored. Migration: delete them.
  - `m-vstack` `justify` (the attribute doesn't exist on vstack)
  - `m-hstack` `justify="stretch"`
  - `m-sidecar` `side="start"` (start is the default; omit `side`)
  - `m-grid` `min="xl"`
  - `m-switcher` `threshold="xs"`

  Also new in the typings: `m-sidebar-layout` `persist="false"`.

- **`combobox.js` no longer moves the authored `role="status"` element into its popup.** It stays where you wrote it as the live region (visually hidden once enhanced), and the popup shows an `aria-hidden` copy kept in sync. A status added or removed after enhancement is picked up, so frameworks can render it conditionally. The status is now announced whether or not the popup is open (it used to be silenced while the popup was hidden). No markup changes; CSS that targeted `[data-combobox-popup] > [role="status"]` should target `[data-combobox-popup] > [data-combobox-status]`.

- **The mobile sidebar no longer moves the panel into a `<dialog>`.** On narrow containers `sidebar.js` now makes the `<m-sidebar>` itself the modal, in place: a manual popover in the top layer with `role="dialog"` and `aria-modal`, the layout's other children `inert` while it is open, and the same Escape, outside-click, link, and focus behavior as before (it looks identical). Name it with the new `dialog-label` attribute on `<m-sidebar>`. Because nothing moves, the panel and main region may be replaced or rendered conditionally; the layout re-enhances. Escape with a popover open inside the panel now closes just that popover. Existing markup keeps working: an empty `<dialog data-sidebar-dialog>` is still accepted, never used, and its `aria-label` names the panel when `dialog-label` is absent. Migration: move the dialog's `aria-label` to `dialog-label` on `<m-sidebar>` and delete the dialog. Two consequences: content outside `<m-sidebar-layout>` is not made inert, so keep the page inside the layout, as an app shell does; and CSS that targeted `dialog[data-sidebar-dialog]` or `dialog m-sidebar` should target `m-sidebar-layout[data-m-sidebar-mobile] > m-sidebar`.

- **Any plain link click now closes the mobile sidebar, the header Menu and its groups, and the breadcrumb ancestor menu, even when something prevents the click.** Client-side routers (React Router, Next, Turbo) prevent link clicks and navigate, and the panel should close for them too. The docs used to promise that a prevented click kept the panel open; in practice that only held for listeners on the link itself, because the check ran in a microtask that user clicks reach before listeners further up. Modified clicks (new tab) still leave the panel open. Migration: a link that should act in place without closing the panel should be a `<button>`; sidebar code that called `layout.close()` after routing can drop it.

### Fixed

- `header.js` no longer triggers "ResizeObserver loop completed with undelivered notifications" in Safari when the header's container narrows past the collapse point; error trackers that capture window errors reported it. The collapse is now measured a frame after the resize.
- `tabs.js` puts back the attributes it wrote when an element leaves the tabs, or when the tabs element is removed: panels get their authored `hidden`, `role`, `aria-labelledby`, and `tabindex`; tabs and the nav get their authored `role`, `id`, `aria-selected`, and `tabindex`. A panel reused elsewhere used to stay hidden. A moved tabs element keeps its selection.
- A modal `<dialog>` placed inside `m-vstack`, `m-hstack`, or `m-cover` is centered again. The stacks reset their children's block margins, which removed the dialog's centering margin and pinned it to the top of the viewport (and overrode the drawer's own margins). Dialogs are now skipped, like popovers.
- React JSX typings now type `m-error` `match`.
- React JSX typings now include attributes the CSS already supported: `m-center` `max`/`gutter`, `m-box` `pad`, `m-sidecar` `side-width`, `m-reel` `snap`, and `m-zstack` `align`/`justify`.

## v0.15.0 — 2026-10-14

Additive release; existing markup and module imports continue to work. No migration is required, but several defaults repaint: plain links now take the surrounding text color with a quiet underline, card header buttons without a variant render as ghost buttons, toast variants show a status glyph instead of a colored start edge, underline tabs draw a 1px accent line, and anchored popovers line up with their trigger's start edge. Sidebar collapse now persists by default; set `persist="false"` on `m-sidebar-layout` to opt out.

### Added

- Fill roles `--color-fill`, `--color-fill-hover`, `--color-fill-active`, and `--color-fill-strong`, and a UI type scale `--text-2xs` through `--text-xl` (11–24px, `--text-md` = 14px). Components now read roles and the scale instead of raw scale steps and literal sizes, so themes reach every control. Field text keeps its literal 16px floor.

- `--color-danger-hover` and `--color-danger-active`, derived from `--color-danger` like primary's states, so a theme that changes the danger color gets matching button states.

### Changed

- Sidebar desktop collapse state now persists by default in a cookie keyed by the panel ID. Set `persist="false"` on `m-sidebar-layout` to retain the previous nonpersistent behavior. Mobile drawer state is not saved.

- The preset styles plain links: they take the surrounding text color (muted copy keeps muted links) with a 1px `--color-border-strong` underline that firms to the text color on hover. Component links keep their own styling. Accent-colored links are a one-line theme snippet: `:where(a:any-link) { color: var(--color-accent); }`. Card header and footer links match the card's header and footer text sizes.

- A card header button without `data-variant` renders as a ghost button, so header actions read as quiet. Set `data-variant="primary"` or `"danger"` to emphasize one; the bordered look is a theme snippet in the CSS.

- Toast variants (success, warning, danger) mark themselves with a 14px status glyph before the title instead of a 2px colored start edge. The panel border stays neutral. RTL places the glyph at the right.

- Underline tabs draw the rail as a 1px line, and the selected tab's accent line is 1px and replaces the rail under it instead of stacking above it. The rail is 1px shorter.

- Anchored popovers and `.menu` popovers line up with their trigger's start edge; they were inset 4px. The 4px gap below the trigger is unchanged.

- Grouped accordions stack flush: adjacent `details` drop the flow margin between them. A lone disclosure keeps it.

- Pagination button pages match link pages (34px, regular weight, same hover), the ellipsis is muted and sized with the page numbers, and the rows-per-page select is 32px and matches the footer text size on mouse and trackpad. Touch keeps 16px.

- Toasts keep even 24px gutters on phones.

### Fixed

- Native `[data-list]` rows reset preset prose margins, removing unintended spacing and gaps around full-row hover backgrounds. Ordinary lists retain their prose spacing.

- Sidebar icon collapse accepts avatars without an icon marker and preserves `--avatar-size`. Invalid anatomy keeps an unavailable desktop toggle visible with an explanation and actionable console diagnostic; fixing the markup restores collapse automatically. Mobile navigation stays usable.

- Danger button hover, pressed, and disabled fills stay red. They mixed toward the neutrals in oklch, which pulled them toward the accent hue (pink when pressed, mauve when disabled).

- A disabled radio in a group with no selection no longer paints as selected.

- Select picker options use `--color-text` instead of the browser's pure black or white.

- Disabled segmented selections keep readable text on the primary fill; segments with a set width center their labels.

- A disabled `m-field` dims its label and helper text along with the control.

- Callout titles written as `p` get the same spacing as heading titles, and the dismiss button's SVG is sized to 1rem.

- List avatars used as `data-list-leading` size their initials to the leading box and use the text color.

- Links dressed as buttons (`a.btn`) in card headers and footers keep button size. A ghost card-header button's label lines up with the card's content edge.

- The stat-grid frame stays a full 1px on rounded corners.

- Blockquotes drop the browser's inline margins so the rule meets the text edge.

- Breadcrumbs no longer inherit accordion and prose spacing, and the ancestor menu's row hover is visible in dark mode.

- Tabs reveal an initially selected tab that starts past the rail edge, overflow markers sit at the rail edge, edge tabs scroll fully into view, and WebKit no longer cuts the last tab off short rails.

- Long stepper values end in an ellipsis instead of a hard clip.

- Header Menu panel rows and navigation-menu panel rows have visible hover and current fills in dark mode.

- `align="end"` on `m-header` and `m-menu` positions them without right-aligning their text or menu headings.

- `aria-disabled` items in `.menu` popovers dim like disabled ones.

- Popovers inside `m-vstack`, `m-hstack`, and `m-cover` keep their 4px gap from the trigger.

- Disabled combobox options no longer highlight on hover, and status text lines up with option labels.

- The dialog, drawer, and toast close button is a compact 19×22 box, not a 36px-tall strip.

- Command palette text edges line up at 20px, the input header stays hidden until `command.js` runs, and filtering no longer leaves a divider above the first visible group.

- Data tables: pinned narrow-screen cells take the row hover fill, sort headers honor `--table-sort-target` (57px header, was 61), label-wrapped filter selects fill their row below 44rem, and state and loading rows take no hover.

## v0.14.0 — 2026-09-07

Additive release; existing markup and module imports remain supported. No migration is required. Mobile drawers now avoid the software keyboard automatically when using `drawer.js`; set `data-avoid-keyboard="false"` if your application handles positioning.

### Fixed

- Mobile sidebars start with quiet dialog focus instead of highlighting the first action. The form-drawer example likewise keeps its initial title focus unoutlined; keyboard focus on controls remains visible.

- Mobile drawers using `drawer.js` fit above the software keyboard and keep focused fields visible. Drawer text fields have a 1rem minimum to avoid Safari focus zoom. Set `data-avoid-keyboard="false"` to manage positioning in application code.

- Field validation preserves authored `aria-describedby` helper references and removes only its own error description when errors change or clear.

### Added

- Combobox manual filtering, keyed options with secondary labels, `m-on-change` selection events, and authored `role="status"` feedback. Popup styling now uses quiet fills and an input-width surface separated by an 8px gap; touch selects on completed taps.

- `m-menu` action menus and opt-in `menu.js`: dropdown/context invocation with touch long press, keyboard navigation and typeahead, disabled actions, nested submenus, viewport-aware placement, and a mobile Back treatment. Existing `.menu` popovers remain unchanged.

### Docs

- Field validation recipes cover helper descriptions, custom rules, dependent fields, and accessible server errors with stale-response handling.

- Theme builder custom accent color picker, with hue/chroma conversion for live previews and exported theme CSS.

## v0.13.0 — 2026-09-06

Additive release; existing markup and imports continue to work. No migration is required. The preset now styles scrollbars; restore native defaults with `:root { --scrollbar-color: auto; --scrollbar-width: auto; }`.

### Styling

- Theme-aware thin scrollbars in the preset, with `--scrollbar-color` and `--scrollbar-width` overrides, native opt-out, and forced-colors defaults.

### Added

- Command surfaces (`m-command-palette`, `m-command-list`, `m-command-group`) with optional descriptions, icons, and group dividers. The opt-in `command.js` module enhances authored actions and links with filtering, keyboard selection, and application-managed results.

### Docs

- Theme builder recipes for overview, projects, settings, and project detail, alongside the component sampler. Shared theme controls, mobile previews, and portable HTML export. Accent-primary theme exports use stronger colors for readable button text and hover states.

- Local documentation search with a lazy-loaded page/section index, intent
  aliases, keyboard navigation, and a responsive search dialog.

## v0.12.0 — 2026-09-06

Additive release; existing markup and module imports continue to work. No
migration is required. The default switch thumb has a small visual change.

### Fixed

- Radio pips and switch thumbs now follow `--radius-sm`, including circular
  inner marks in fully rounded themes. Switch thumbs are now square 14px marks
  by default (previously 16×14px), and their off-state color uses semantic
  surface/text colors. Native input behavior is unchanged.

### Added

- CSS-only `m-card`, `m-card-header`, `m-card-body`, and `m-card-footer`.
  Optional `flush` bodies delegate spacing; explicit `divider` attributes
  separate card sections. Native lists compose without double padding.
- Native `ul/ol[data-list]` with inset dividers by default and
  `data-dividers="none"` to opt out without changing row spacing. Optional
  leading/body/trailing parts, metadata, and actions preserve native semantics.
- Card/list documentation, interactive examples, React typings, and browser
  and computed-style coverage. No JavaScript enhancement module is required.

### Docs and tooling

- Theme builder with live component previews, four presets, token controls,
  mobile preview sizing, and copyable CSS.
- Persistent Light/Dark/System appearance toggle in the docs sidebar.
- Pixel-aligned visual snapshots with recorded capture environment and rounded
  control coverage, reducing fractional-position noise without relaxing diffs.

## v0.11.0 — 2026-09-05

This is an additive release. Existing markup and module imports continue to
work; no migration is required. New patterns use native HTML and CSS, with
optional per-component enhancements where needed.

### Added

- **Header navigation** — `m-header` composes a brand, native links, and
  optional actions. `align="end"` supports right-aligned desktop links.
  Optional `header.js` collapses the same authored navigation into a
  single-row mobile menu; without it, links remain visible and wrap.
- **Nested navigation menus** — `nav[data-navigation-menu]` uses native
  disclosures and authored link panels. `header.js` adds desktop placement
  and dismissal; mobile groups expand inside the header menu.
- **Sidebar** — `m-sidebar` and `m-sidebar-layout` support docked and inset
  layouts, grouped links, and quiet active fills. Optional `sidebar.js`
  enables icon rails and a flush native mobile dialog using the same panel.
  Icons remain application-authored.
- **Bottom navigation** — `nav[data-bottom-nav]` provides equal-width native
  links, quiet active fill, optional icons, and safe-area padding. No module.
- **Breadcrumbs** — `nav[data-breadcrumbs]` styles an ordered hierarchy with
  decorative separators and natural wrapping. Optional `breadcrumbs.js`
  enhances an authored ancestor disclosure with placement and dismissal.
- **Data tables and pagination** — native `table[data-table]`, a stable
  filter/selection toolbar, optional pinned columns, collection states, and
  responsive `nav[data-pagination]`. The application owns sorting, filtering,
  selection, and paging. Optional `table.js` adds scroll-edge indicators only.
- **Callouts** — CSS-only `m-callout` with neutral, success, warning, and
  danger soft-tint treatments. Titles, icons, actions, dismissal, and live
  announcements are optional authored content or application behavior.

### Docs

- Refactored documentation navigation to use Mica's sidebar.
- Added API docs and complete interactive examples for the new patterns,
  including narrow layouts, dark mode, accessibility, and no-JavaScript paths.
- Aligned data-table filter buttons with the default input/select height.

### Infrastructure

- Added module exports and declarations, React JSX types, computed-style
  snapshots, and Chromium/WebKit checks for the new components.

## v0.10.0 — 2026-08-25

This is an additive release. Existing markup and the default segmented tabs
presentation are unchanged.

### Added

- **Stepper** — new `<m-stepper>` presentation for compact previous/current/
  next navigation with an optional reset action. It is sequence-neutral and
  owns no value changes, date math, routing, or custom events; consumers keep
  ordinary native buttons and semantic current-value markup.
- **Stat grid** — new CSS-only `dl.stat-grid` layout with explicit `div.stat`
  items. Native `dt`/`dd` relationships remain intact, optional supporting
  text stays anchored to the bottom of each stat, and the intrinsic grid wraps
  without a media query.
- **Skeleton** — new `<m-skeleton>` placeholder with quiet pulse motion,
  automatic reduced-motion handling, and `--skeleton-width`,
  `--skeleton-height`, and `--skeleton-radius` styling properties. Loading
  state, announcements, and replacement remain consumer-owned.
- **Underline tabs** — `<m-tabs variant="underline">` adds a quiet underlined
  presentation without changing the existing button/panel contract. React
  JSX declarations include the new variant.

### Improved

- **Tabs overflow** — `tabs.js` now adds smooth direction-aware overflow
  markers, keeps selected tabs visible as marker gutters move, supports RTL,
  and yields immediately to pointer or wheel scrolling. The enhanced rail
  hides its scrollbar; without JavaScript, the native scrollbar remains as
  the progressive overflow affordance.
- **Tabs lifecycle** — enhancement listeners and observers now cleanly detach
  and reconnect without duplicated click or keyboard handling.

### Docs and testing

- Added complete reference pages, examples, markup contracts, accessibility
  guidance, and React types for the new primitives and tabs variant.
- Tabs runtime coverage now exercises Chromium and WebKit in LTR and RTL,
  normal and reduced motion, including reconnects, user-scroll cancellation,
  progressive fallback, and selected-tab reveal.

## v0.9.0 — 2026-08-23

### Added

- **Avatar** — new `<m-avatar>` element for authored initials or one direct
  image. Size is configurable with `--avatar-size`; the wrapper and generated
  fill follow the theme's `--radius-md`.
- **Optional deterministic avatars** — import `avatar.js` and set a
  `blobatar` string seed for deterministic color and facial features. The
  boolean `contained` attribute keeps the generated body inset instead of
  filling the wrapper. Authored initials remain the complete fallback before
  the module loads or when JavaScript is absent.
- **LLM documentation index** — `/llms.txt` now indexes the published Mica
  documentation and is linked from the Start navigation.

### Fixed

- **Mobile drawer scrim** — `drawer.js` now manages an ordinary fixed overlay
  whose opacity follows drag progress and fades cleanly on close, including on
  iOS where `::backdrop` exits abruptly. Drag dismissal also clears stale
  inline motion before reopening, so the sheet appears on the first frame.

### Docs

- Component pages now use a consistent reference-ledger structure for
  examples, basic usage, public API, markup contracts, styling, optional
  modules, and accessibility guidance. Mobile API tables become readable
  stacked reference rows rather than low-affordance horizontal scrollers.
- Removed implementation-tier badges and breadcrumbs from component headers.

### Infrastructure

- Documentation source is now HTML-first under `docs-src/`, generated by Bun,
  and built during Pages deployment. Generated HTML is no longer tracked, and
  the Python docs generator and server have been removed.
- `avatar.js` is generated from `tools/avatar.js` with Blobatar bundled for
  direct browser use; Blobatar's MIT notice is included in
  `THIRD_PARTY_LICENSES.md`.

## v0.8.0 — 2026-08-15

### Added

- **Combobox supports dynamic option sources** — `<m-combobox>` now
  observes its `datalist` and rebuilds the listbox when options change,
  so a search-backed combobox that renders options asynchronously works.
  Previously the options were snapshotted once at upgrade time.

### Fixed

- **Combobox selection now registers in React** — choosing an option
  writes the value through the native prototype setter before dispatching
  `input`/`change`, so frameworks that patch the value property to track
  controlled inputs observe the selection.

## v0.7.0 — 2026-08-10

### Added

- **`--toast-position` token** — app-level toast placement: set
  `--toast-position: top-center` (etc.) once on `:root`; every toast obeys.
  Vocabulary: `bottom-right` (default) | `bottom-left` | `bottom-center` |
  `top-right` | `top-left` | `top-center`. Top positions stack downward and
  enter from above. Read via container style queries (Baseline newly
  available 2026-05); browsers without them keep the bottom-right default.
- **TypeScript declarations for all JS modules** — `toast()` is fully typed;
  side-effect modules type their registered elements
  (`HTMLElementTagNameMap`). `exports` map carries `types` conditions.

### Fixed

- Docs: toast page code samples rendered literal `{{ }}` braces.

## v0.6.0 — 2026-08-07

### Changed

- **Toast is now `<m-toast>`** rather than a styled `<div>`. Migrate
  `<div class="toast" popover="manual" data-variant="…" data-duration="…">`
  to `<m-toast popover="manual" variant="…" duration="…">`. The native
  popover and `role="status"` contracts are unchanged; `toast()` now creates
  and returns the custom element.

## v0.5.0 — 2026-08-06

### Removed

- **Legacy presentation classes** retained by v0.4.0 are no longer styling
  aliases. Migrate button and menu variants to `data-variant`, button sizes to
  `data-size`, toast statuses to `data-variant`, drawers to `data-drawer`,
  checkbox switches to `role="switch"`, and cover principals to
  `data-principal`.
- **Generated toast status classes** are no longer emitted by `toast()`.
  Read or target `data-variant` instead; pass `variant: "warning"` rather than
  the former `"warn"` class vocabulary. The structural `.toast` class remains.

## v0.4.0 — 2026-08-06

### Added

- **Button data-attribute API**: native buttons use
  `data-variant="primary|ghost|danger"` and `data-size="small|large"`.
  The same attributes can compose with `.btn` links. The former variant
  and size class names remain compatibility aliases.
- **Toast data-attribute API**: declared and generated toasts use
  `data-variant="success|warning|danger"` for their status edge, aligning
  warning vocabulary with badges. The former `.success`, `.warn`, and
  `.danger` classes remain compatibility aliases; `toast()` also preserves
  generated status classes during the migration. Auto-dismiss configuration
  uses `data-duration`; the former `duration` attribute remains supported.
- **Drawer data attribute**: `data-drawer` turns a native `<dialog>` into
  mica's responsive drawer/bottom sheet. The former `.drawer` class remains
  a compatibility alias. Native-element extension attributes use the
  standards-defined `data-*` form; autonomous `m-*` elements keep their
  direct attribute vocabularies.
- **Semantic switch API**: `role="switch"` on a native checkbox now selects
  mica's switch presentation and exposes matching on/off semantics. Native
  checked state, labels, keyboard behavior, and form participation remain the
  source of truth; no `aria-checked` duplication or JavaScript is needed. The
  former `.switch` class remains a styling alias.
- **Cover principal marker**: `data-principal` marks the child that
  `<m-cover>` centers between its pinned edges, overriding the default `h1`.
  The former `.principal` class remains a compatibility alias.

## v0.3.0 — 2026-08-02

### Added

- **`[data-visually-hidden]`** — content that assistive tech reaches and
  sighted users do not: a caption the layout already implies, a heading
  that structures the document without repeating a visible title.
  `display: none` and `inline-size: 0` both drop content from the
  accessibility tree; this clips a 1px box instead. The `focusable`
  variant (`data-visually-hidden="focusable"`) hides only while
  unfocused — the skip-link primitive. On focus the rule simply stops
  matching, so the element keeps whatever styling you gave it and there
  is no undo rule to fight.

  An attribute rather than a class: `class` stays the app's, `data-*` is
  valid HTML and needs no `HTMLAttributes` augmentation in React or
  TypeScript, and `.visually-hidden`/`.sr-only` are the most
  copy-pasted names in accessibility — a project arriving with its own
  copy is the likely case, not the edge case.

  `m-segmented` now shares this rule instead of carrying its own copy of
  the same declarations; its computed styles are unchanged.

### Docs

- New **Accessibility** page (Start group): the tier boundary as an
  accessibility question, why mica never fakes behavior in CSS, the two
  hiding primitives, and what a stylesheet cannot do for you.
- The docs shell now has a skip link of its own, using the new
  primitive — ~35 rail links precede the article on every page.

## v0.2.2 — 2026-08-01

### Added

- **React JSX typings** (`types/react.d.ts`, exported as
  `@akonwi/mica/types/react`): teaches TypeScript every `m-*` element
  and its styling attributes. React 19 renders custom elements natively;
  this is types only. Vendoring consumers can copy the file alongside
  `mica.css`.

## v0.2.1 — 2026-08-01

### Fixes

- **Tabs**: the rail now collapses gracefully when narrower than its tabs.
  Labels never wrap (`white-space: nowrap`, `flex-shrink: 0`); the nav caps at
  its container's inline size and scrolls horizontally on overflow, with
  overscroll contained and a thin scrollbar where the platform shows one.

### Docs

- Tabs page gains an Overflow section with a constrained-rail example; the demo
  exercises the same case.

## v0.2.0 — 2026-08-01

### Added

- **Badge**: new Tier-0 `<m-badge>` element for quiet metadata. Attribute API:
  `variant="primary|success|warning|danger"` and boolean `count` for compact,
  tabular-numeric badges.
- **Segmented control**: new Tier-1 `<m-segmented>` recipe built from native labeled
  radios. The browser retains keyboard navigation, form values, focus, disabled
  behavior, and assistive-technology semantics; mica only fuses the presentation.

### Docs

- Added dedicated badge and segmented-control reference pages, kitchen-sink examples,
  native `<fieldset>`/`<legend>` group-labeling guidance, and distinct radio-value
  examples.

### Infrastructure

- Snapshot coverage now includes every badge variant plus segmented checked,
  disabled, and focus-visible states: 264 computed-style probes and 32 Chromium /
  WebKit visual snapshots across light and dark schemes.

## v0.1.1 — 2026-07-23

### Fixes

- **dialog**: body collapsed to a scroll strip on shipped iOS (`flex: 1` basis 0% in
  top-layer contexts). Fixed: `flex: 1 1 auto`. (`#79c7998`)
- **dialog**: `invoker.js` shim adds `commandfor`/`command` dialog-opening support for
  Safari versions before 26.2. (`#bfeebcd`)
- **popover/toast**: `@starting-style` entrance froze at start style on iOS 26 (<26.2),
  making toasts invisible. Gated behind `@supports (overlay: auto)`. (`#22bb022`)
- **drawer (mobile)**: bottom sheet implementation with swipe gestures, avoiding
  `::backdrop` fade reliance on iOS. (`#d84e6ae`, `#3717da5`)
- **checkbox**: checkmark glyph invisible on iOS Safari — `light-dark()` accepts colors
  only; image-valued tokens now use `prefers-color-scheme` media query. (`#ba6dd3b`)
- **preset**: `prefers-reduced-motion` transition kill-switch now reaches `::backdrop`
  (was `*` selector which doesn't match pseudo-elements). (`#6e6cca4`)
- **m-reel**: keyboard-inaccessible unless a `tabindex="0"` + `role="region"` +
  `aria-label` convention is followed. Now a documented markup contract in docs and
  demo. (`#6e6cca4`)
- **demo.html**: added missing `<main>` landmark. (`#6e6cca4`)

### Added

- **Snapshot testing rig** (`tools/snapshot.ts`): 242 computed-style probes (all tokens
  + elements, both schemes), interactive state probes, axe-core pass, and 16 visual
  element-crop PNG diffs for vendor-pseudo/drawn-glyph territory. Run `bun run
  snapshot:check` pre-commit. (`14 branches merged via PR #1`)
- **iOS Simulator verification channel**: AGENTS.md gotcha section for shipped-iOS
  behavioral divergence (dialog flex, `overlay` gating, `light-dark()` image limits).
  (`#d84e6ae`)

### Docs

- **Docs site live at [akonwi.io/mica](https://akonwi.io/mica)** — GitHub Pages deploy
  workflow, paginated docs with desktop rail + mobile collapse nav. (`#eee9adb`,
  `#e35f64`)
- **Mobile docs shell**: rail collapses to sticky `<details>` menu bar at ≤52rem.
  Source-order discipline in `SHELL_CSS`. (`#eee9adb`)
- **Desktop rail**: independent scroll via `position: sticky; overflow-y: auto`.
  (`#b144eef`)

### Infrastructure

- **AGENTS.md**: API surface & semver policy documented (internal).
- **CHANGELOG.md**: created.
- **ROADMAP.md**: all items complete or closed with rationale.
- **Browser support stance**: documented in README — Baseline widely-available, newer
  features degrade gracefully per component docs.

## v0.1.0 — 2026-07-21

Initial release. See [VISION.md](VISION.md), [TIERS.md](TIERS.md).

### Tier 0 — Layout primitives (CSS only)

`m-vstack`, `m-hstack`, `m-zstack`, `m-center`, `m-box`, `m-grid`, `m-sidecar`,
`m-switcher`, `m-reel`

- Attribute → custom-property vocabulary (`gap`, `align`, `justify`, `pad`, `min`…)
- `m-hstack` is nowrap by default; `wrap` opt-in
- `m-zstack`: single-cell grid layering, `place-self` for per-child placement
- `m-sidecar`: fixed + flexible pair, `side="end"` makes last child the sidecar
  (no visual reordering)
- `m-switcher`: row→column at a threshold (calc-hack implementation)
- `m-reel`: horizontal scroll with CSS snap

### Tier 0 stragglers (added before 0.1.1)

`m-frame`, `m-cover`. Detailed in `#a53b229`.

### Preset

- Constructive defaults (Kelp-school): rhythm margins, `box-sizing: border-box`,
  tokenized `:focus-visible` ring, `prefers-reduced-motion` guard, media block
  display, `font: inherit` on form controls
- All `:where()`-wrapped inside `@layer mica.preset`

### Elements — Tier 1 (styled native elements)

- **Buttons**: default, `.primary`, `.ghost`, `.danger` class variants; `.small`/`.large`
  sizes; disabled state. Focus ring from preset. (`#61c2ed7`)
- **Inputs / textarea / select**: single control family; `field-sizing: content` on
  textarea; `:user-invalid` via danger roles
- **Checkbox / radio / switch**: `appearance: none`, drawn via pseudo-elements,
  native semantics preserved
- **Fieldset / legend**: minimal, shadcn-style

- **Progress / meter**: thin bars, status-colored
- **Tables / lists / code**: zero-class styling

### Colors — token architecture

- Two-knob system: `--hue`, `--chroma`
- 12-step Radix-convention scales (neutral + accent), theme-relative via `light-dark()`
- Semantic roles derive from scale steps
- Status colors: `--danger-hue` (25), `--success-hue` (150), `--warn-hue` (75);
  `--status-chroma` (0.14). Roles not scales: 5 roles per status.
- Dark mode via `color-scheme: light dark` — no classes, no JS

### Tier-1 patterns (zero JS)

- **Dialog**: modal + drawer variants, `@starting-style` exit animations
- **Accordion**: `<details name>` exclusive groups, `::details-content` animation
- **Popover menus + tooltips**: invoker commands (`commandfor`/`command`), anchor
  positioning behind fallbacks
- **Toast display** (queueing is Tier 2)

### Tier 2 — opt-in JS modules (each standalone, no shared runtime)

- `field.js` — `<m-field>`/`<m-error match>` declarative validation; no-JS fallback
  via `:user-invalid`
- `select.js` — macOS-style `alignItemWithTrigger` overlay
- `tabs.js` — roving tabindex, arrow keys, `aria-selected` wiring
- `combobox.js` — first-match pre-highlight, hover moves highlight (cmdk UX)
- `toast.js` — queue management with timeouts and announcements

### Distribution

- npm: `@akonwi/mica@0.1.0` — `exports` map for CSS + JS modules, zero dependencies
- CDN: jsDelivr (gh + npm) and unpkg
- Vendoring: first-class (README `curl` line)
- First two production consumers: akonwi.io (custom Ard SSG) and www.letsngoh.com
  (static HTML)

### Docs

- Vision, tiers, roadmap documented
- `demo.html` — kitchen-sink testbed
- Paginated docs generated by `tools/build-docs.py`
- Skills: `mica-feedback-loop`, `mica-release`, `mockups`

### Infrastructure

- CSS `@layer` architecture: `mica.tokens, mica.preset, mica.elements, mica.layout`
- User CSS wins by spec (unlayered beats layered)
- Light DOM only — no shadow DOM, no JS runtime
- AGENTS.md with working rules, CSS conventions, gotchas
- Release skill with semver judgment, channel verification, downstream bumps
