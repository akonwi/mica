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

Built and in the demo's gallery, looked at beside its board in the simulator. None has been
compared with its board pixel by pixel yet; a box is ticked when one has.

- [ ] Button: `MicaButtonStyle` (`.mica`, `.micaCircle`), `.micaLoading`
- [ ] Badge: `MicaBadge`
- [ ] Label: `Label(_:mica:)`, `MicaIconView`, a `.secondary` row
- [ ] Toggle: `MicaSwitch`, `.toggleStyle(.mica)`, `.toggleStyle(.micaButton)`
- [ ] Slider: the system's, `.micaTint(.primary)`
- [ ] Stepper: the system's, untouched
- [ ] Progress: `.progressViewStyle(.mica)`, `MicaSpinner`
- [ ] Gauge: `.gaugeStyle(.micaCircular)`, `.micaLinear`
- [ ] List: `MicaList`, `MicaSection`, `MicaRow`, `MicaTrailingText`, `.buttonStyle(.micaRow)`
- [ ] Form: `MicaTextRow`, `MicaPickerRow`, `MicaFieldError`
- [ ] Card: `.groupBoxStyle(.mica)`, `.micaCard()`, `MicaStat`, `MicaSkeleton`
- [ ] Empty state: `MicaEmptyState`
- [ ] Text field: `MicaField`
- [ ] Text editor: `MicaTextEditor`
- [ ] Picker: `MicaPickerRow`, check rows, `MicaSwatchPicker`
- [ ] Segmented control: `MicaSegmentedControl`
- [ ] Date picker: the system's, `.micaTint(.accent)`. The chosen day is drawn black, not
      the accent, on iOS 27.2: not yet looked into.
- [ ] Page control: `MicaPageControl`
- [ ] Tab bar: the system's `TabView`, with Mica's icons and the theme's tint

Not built:

- [ ] Swipe actions (the design's plain actions need a gesture of our own)
- [ ] Pull to refresh
- [ ] Navigation bar: the title's tracking, the glass back circle without a label
- [ ] Toolbar: bar items, the "on" state, the prominent confirm
- [ ] Search
- [ ] Disclosure
- [ ] Alert and confirmation dialog (copy and roles only; the system draws them)
- [ ] Sheet: the header of ✕, title and ✓
- [ ] Popover
- [ ] Tip
- [ ] Menu and context menu (the accent checkmark needs a popover in place of `Menu`)

Known gaps in what is built:

- The switch is the system's own size: its track measures 188×81 pixels at 3 a point in the
  simulator, about 63×27 points, where the design has 64×28.
- The switch's off track draws `#616163` in light, where `$ios-switch-off` is `#717171`: the
  system's own off track is translucent and darkens the colour put behind it.
- The switch's tap animation was checked frame by frame in the simulator
  (`ios/tools/sim.sh drive`), not on a device.
- Dynamic Type: text and icons scale; row and control heights are minimums and grow with
  them. Not yet looked at in the accessibility sizes.
- Dark is checked for the list, the switch and the tab bar only.

## Demo app (Fieldwork)

- [x] Component gallery, one page a board's "In use" stage (`-gallery NAME` shows one alone)
- [x] Appearance: every theme, applied to the whole app
- [ ] Welcome, Sign in
- [ ] Overview, Projects, Project detail, Notes
- [ ] Settings, Edit project, Add a note
