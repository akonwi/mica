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
- [x] **Phase 3a — JS-enhanced.** `Tabs` (string values, controlled),
      `Menu` (+ submenus via nested `Popover`), `CommandPalette`,
      `Combobox`, `Breadcrumbs`, `useToast()`.
- [x] **Phase 3b — navigation shell.** `Header`, `HeaderNav`,
      `NavigationMenu`, `HeaderMenuButton`, `SidebarLayout` (+ `onToggle`,
      `useSidebar`), `Sidebar`, `SidebarToggle`, and the header/sidebar
      parts.
- Module prerequisites (additive, useful without React):
  - [x] Change events: `tabs.js` `m-on-change`, `sidebar.js` `m-on-toggle`.
        Audit done: header groups and menus report through native
        `toggle`; combobox already fired `m-on-change`.
  - [x] Hydration gate: `data-m-pending` on tabs, combobox, command,
        menu, header, sidebar.
  - [x] Re-rendered anatomy: tabs and header rescan; sidebar finds
        toggles at click time and re-enhances when its panel or main
        region is replaced.
  - [x] Re-parenting removed: no module moves authored markup. The
        combobox popup shows a copy of the status (which stays the live
        region); the mobile sidebar makes the panel itself the modal
        (`dialog-label`; the old `<dialog data-sidebar-dialog>` is
        accepted and ignored). PROGRESSIVE.md § Framework adapters,
        rule 3.
- [x] **Phase 4 — docs.** A permanent React edition (`docs/react/`):
      every component page and example app has a React version, with
      live examples server-rendered and hydrated as islands, and a
      JSX | HTML switch on every code block. The HTML page stays the
      source of prose and API tables. `tools/react-docs-check.ts` holds
      the editions together: pixel-identical examples, matching
      behavior step by step, in Chromium and WebKit. Guide pages
      (index, accessibility, preset, tokens, theme builder) stay
      HTML-only.
  - [x] React getting-started page (`docs/react.html`): install, CSS
        import, a first component and the markup it renders, server
        components and modules, plain tags. Its snippets are files in
        `docs-src/react/_guide/`, typechecked against the installed
        package.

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
