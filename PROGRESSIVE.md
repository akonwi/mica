# Progressive by design

Mica is a **progressive component library** — progressive as in progressive
enhancement. Every component starts from markup that works, and each layer
added — CSS, the browser's native behavior, an optional JS module — enhances
it. Remove a layer and things get plainer, never broken.

Every component states what it needs. The level is determined by one
question: **where does the behavior come from?** Not how complex the
component is — where the behavior lives.

A component coming to need *less* as the platform improves is a release
highlight. The levels are a map of the platform's progress.

## CSS-only — the behavior is CSS itself

**Test:** could this work as an unregistered custom tag with a stylesheet
and nothing else, with no behavioral claims being faked?

Components whose entire job is visual/spatial: layout, spacing, decoration.
There is no interaction contract, so there is nothing to fake. With JS
disabled, nothing degrades because there was nothing to degrade.

Lives here:

- The stacks: `m-vstack`, `m-hstack`, `m-zstack`
- `m-center`, `m-box`, `m-grid`, `m-sidecar`, `m-switcher`, `m-reel`,
  `m-frame`, `m-cover`, badges, avatars, skeletons — anything that is
  "a styled box"
- Boundary note: `m-reel` scrolls and snaps, which *feels* behavioral —
  but scrolling is the browser's and snap is CSS. CSS-only.
- **Cards** (`m-card` and header/body/footer parts) — CSS-only shells.
  Native `ul/ol[data-list]` retains list semantics, with optional authored
  links and controls. Neither pattern owns interaction or data behavior.
- **Callouts** (`m-callout`) — static inline messages with status tints.
  Icons, actions, dismissal, and live announcements are authored by the app;
  variants add no behavior or ARIA roles.
- Avatar initials and native images are complete CSS-only content. The
  optional `avatar.js` module changes initials paint to a locally generated,
  seed-deterministic face; it adds no behavior or semantics, so it does not
  move the component into the JS-enhanced level.

## Native behavior — the behavior is a native element's

**Test:** does the browser ship the interactive behavior, such that mica
contributes only CSS plus a documented markup pattern?

The component here is often not a custom element at all — it is a recipe:
"write this native markup, mica's CSS makes it good." A custom tag may
appear as a styling wrapper, but it is inert. Delete mica's stylesheet and
the thing still functions, just plainer.

Lives here:

- **Dialog/modal** — `<dialog>`: focus trap, Esc, `::backdrop`, top layer
- **Accordion/disclosure** — `<details>`/`<summary>`, exclusive via `name`
- **Menus, tooltips, toast display** — `popover` + invoker commands,
  anchor positioning behind fallbacks
- **All form controls** — button, input, textarea (`field-sizing`),
  checkbox, radio, switch (restyled checkbox), range, progress, meter
- **Select** — `appearance: base-select` where available, graceful native
  select elsewhere
- **Data tables and pagination** — native tables, filters, selection toolbar,
  collection states, and page links. Application code owns data operations.
  Optional `table.js` adds visual scroll-edge indicators only; it does not
  change semantics or implement sorting, selection, or pagination.
- **Nav patterns, tables, lists, typography** — bottom navigation is native
  links in `nav[data-bottom-nav]`; CSS adds equal sizing and current-page fill.
- Sneaky wins people assume need JS: validation styling (`:user-invalid`,
  `:has()`), segmented controls (restyled radio group)

The discipline: if the native element's keyboard/focus/ARIA behavior isn't
actually there, we do not paper over it with CSS that looks right. That is
the line into JS-enhanced.

## JS-enhanced — the behavior requires script, honestly

**Test:** does the *accessible* version of this pattern require JS —
roving tabindex, ARIA state wiring, live announcements, filtering logic?

Then it ships as a real registered custom element that **enhances working
light-DOM markup, never renders it**. Server HTML is complete and
meaningful before the definition loads; the JS upgrades it. Each
enhancement module is its own opt-in import. There is no shared runtime.

The list must stay embarrassingly short:

- **Breadcrumb overflow** (`breadcrumbs.js`) — optional placement, Escape,
  outside-click, and focus-out dismissal for an authored native disclosure.
  The full breadcrumb trail needs no module.
- **Sidebar layout** (`sidebar.js`) — optional desktop icon collapse and a
  native mobile modal. Moves the same authored panel; manages focus and
  responsive state. Without it, the navigation remains visible.
- **Header collapse** (`header.js`) — switches authored navigation between inline
  links and a native popover, manages responsive focus and panel placement.
  Opt-in navigation disclosures add floating desktop panels, Escape and
  outside/focus-out dismissal; without JS they remain native details.
  Without the module, header navigation remains visible and wraps.
- **Tabs** (`tabs.js`) — roving tabindex, arrow keys, `aria-selected`
  wiring. The CSS-only radio hack looks like tabs and is a11y-broken;
  that is exactly the fake we refuse.
- **Action menu** (`menu.js`) — native popover content enhanced with menu keyboard navigation, context invocation, positioning, and nested menu focus. Authored native More buttons remain usable without JavaScript.
- **Command** (`command.js`) — filtering, grouped results, active-descendant keyboard selection, and native action activation. Authored links and buttons work without the enhancement; dialog opening and search data belong to applications.
- **Combobox** (`combobox.js`) — filtering, active-descendant,
  announcements
- **Field validation** (`field.js`) — declarative error placement
- **Toast queueing** (`toast.js`) — display is native behavior (popover);
  queue management, timeouts, and announcements are script
- **Select alignment** (`select.js`), **drawer gestures + managed scrim**
  (`drawer.js`)

## Why the boundaries earn their keep

- **CSS-only / native-behavior boundary** = "is there an interaction
  contract?" Keeps the CSS-only set honest: no CSS that simulates
  interactivity.
- **Native / JS-enhanced boundary** = "does accessibility require script?"
  The anti-fake line — and the platform's frontier. Invoker commands
  already moved menus from JS-enhanced to native; a native tabs element
  would nearly empty the JS-enhanced list.

Styled native elements are the product. CSS-only is the proof of concept,
JS-enhanced the honest appendix — and "delete the stylesheet and it still
works" is the claim that makes the whole thing progressive rather than
merely small.

## Framework adapters — the React layer

`@akonwi/mica/react` is not a fourth level. It adds no behavior; each
component inherits the level of the markup it renders.

- **CSS-only components** render their `m-*` element with the same
  attribute vocabulary, as server components (no `"use client"`, no
  hooks). The vocabulary is tested against `mica.css` in both directions.
- **Native-behavior components** render the native element; stateful
  props (`open`, `onOpenChange`) drive the browser's own API and events
  (`showModal()`, `close`, `toggle`). React does not re-implement them.
- **JS-enhanced components** render the authored markup the module
  enhances and register the module lazily on the client, after
  hydration — exactly as it would upgrade plain server HTML. Controlled
  props map onto the module's attributes and events. If a controlled
  API needs an event a module doesn't fire, the event is added to the
  *module* (useful to every consumer), never faked in React.

Three rules keep the adapter honest:

1. **Server-rendered output is complete before any module loads.**
2. **Modules never edit markup a framework is still hydrating.** A module
   that changes markup skips a host marked `data-m-pending` and enhances
   it when the attribute is removed. The React layer renders the
   attribute only during SSR and hydration (`internal/pending.tsx`), so a
   Suspense boundary that hydrates after its module loaded isn't rebuilt
   on the client. Plain HTML never sets it.
3. **A module that moves a node React owns keeps that node fixed.**
   `combobox.js` moves the status into its popup and `sidebar.js` moves
   the panel into the mobile dialog. React can't reconcile a moved node's
   old parent, so the React component renders it at a position React never
   inserts before or removes (combobox status first, for the component's
   life; `Sidebar` for the layout's life). Where a consumer can still break
   that, the component restores the node before React removes it and
   reports the misuse instead of letting React throw.

Modules also tolerate re-rendered anatomy: tabs, header, and sidebar
toggles are rescanned or found at use, so framework re-renders that add,
remove, or replace them work without remounting the host.
