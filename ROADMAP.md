# Roadmap

## React layer (`@akonwi/mica/react`)

An adapter over the documented markup; behavior stays in the platform
and the enhancement modules (PROGRESSIVE.md § Framework adapters).

- [x] **Phase 1 — foundation + CSS-only.** Build (`react-src/` → `react/`
      via `prepack`), export, vocabulary-vs-CSS test, docs-markup parity
      tests, SSR → hydrate browser check, lazy module registration
      (`MicaModule`). Layout primitives, badge, avatar, skeleton, card,
      callout, list.
- [x] **Phase 2a — native behavior.** `Button` (variants, `as` → `.btn`),
      `Checkbox` (`indeterminate`), `Switch`, `Segmented`, `Stepper`,
      `Field`/`FieldError` (+ `field.js`), `Dialog` family + `DrawerContent`
      (+ `drawer.js`, `invoker.js`), `Popover` family + `PopoverMenu`,
      `Accordion` family. Shared `useNativeOpen` reconciliation, tested in
      Chromium and WebKit incl. controlled rejection and pre-hydration
      adoption. No wrappers for pure native elements (AGENTS.md § React
      layer conventions).
- [x] **Phase 2b — recipe hooks.** Data table (+ `table.js`), toolbar and
      filters, pagination, bottom navigation, stat grid: thin polymorphic
      parts over their `data-*` hooks. Row/cell flags (`data-selected`,
      `data-table-sticky`) stay plain attributes.
- [ ] **Phase 3 — JS-enhanced.** Tabs, menu, command, combobox, sidebar,
      header, breadcrumbs, toast. Prerequisites in the modules
      themselves (additive, useful without React):
  - [ ] Change events where a controlled prop needs one (tabs selection,
        sidebar open/collapse; audit the rest).
  - [ ] Stop re-parenting React-owned nodes: `sidebar.js` moves the
        sidebar into a dialog on mobile; `combobox.js` moves the authored
        status element into its popup. Both throw on React reconcile.
- [ ] **Phase 4 — docs.** A React page, and a React snippet beside the
      markup on every component page.

## Backlog — feel-polish modules (heavier JS)

A proposed level *beyond* the current taxonomy. JS-enhanced spends JS
only where accessibility requires it and keeps modules tiny; these
would spend JS for premium *feel* — vaul/framer-grade polish — as an
explicit, opt-in trade against the near-zero-JS ethos. Each still
enhances working markup; without it you get the CSS-only experience
already shipped.

Surfaced while polishing the mobile drawer (the CSS-only version is
shipped and accepted; these are the "more" it can't cheaply reach):

- [ ] **Spring / inertia** on release instead of a fixed-duration
      transition; velocity-aware settle.
- [ ] **Snap points** (peek / half / full) for the bottom sheet.

Discipline to keep if this level happens: still degrade to the shipped
CSS experience with no module; still per-component, no shared runtime;
name the trade honestly (this is where mica stops being "nearly no JS").
