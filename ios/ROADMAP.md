# Mica for iOS: roadmap

The design is the Vellum project **Mica**, pages `ios/*`. Each board's rules say what stays
the system's ("Keep native") and what is Mica's ("As decided"); the code follows them. A box
is ticked when the component is built, shown in the demo and compared with its board.

## Foundations

- [x] Colour tokens in every theme, generated from the design (`tools/generate.py`)
- [x] Spacing, radius, control height and text size tokens
- [x] Type: the design's sizes as Dynamic Type styles (`MicaText`)
- [x] Icons: the design's Phosphor set as template images (`MicaIcon`)
- [x] Themes: standard (light and dark), slate, grove, rose (`MicaTheme`)

## Components

Atoms
- [ ] Button (`MicaButtonStyle`): built, not yet compared
- [ ] Badge
- [ ] Label
- [ ] Toggle: switch and button
- [ ] Slider
- [ ] Stepper
- [ ] Progress
- [ ] Gauge

Compounds
- [ ] List: `MicaList`, `MicaSection`, `MicaRow`: built, not yet compared
- [ ] Form: text row, picker row, date chip
- [ ] Card and stat
- [ ] Empty state
- [ ] Text field (boxed)
- [ ] Text editor
- [ ] Picker (menu, inline, palette)
- [ ] Segmented control
- [ ] Date picker
- [ ] Page control
- [ ] Swipe actions
- [ ] Pull to refresh

Navigation
- [ ] Navigation bar
- [ ] Tab bar
- [ ] Toolbar
- [ ] Search
- [ ] Disclosure

Overlays
- [ ] Alert and confirmation dialog
- [ ] Sheet
- [ ] Popover
- [ ] Tip
- [ ] Menu and context menu

## Demo app (Fieldwork)

- [ ] Component gallery, one page a board
- [ ] Welcome, Sign in
- [ ] Overview, Projects, Project detail, Notes
- [ ] Settings, Appearance, Edit project, Add a note
