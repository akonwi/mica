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

- The switch is the system's, 63×28 on iOS 26, stretched a sixty-third wider to the design's
  64×28. Its thumb is the system's 37×24 so stretched, 37.6 wide where the design has 38, and
  has no shadow at rest where the design has one (1 down, 3 of blur, black at 15%).
- The switch's off track is the system's translucent one over a colour worked out to come to
  `$ios-switch-off` under it. With Increase Contrast on in dark, no colour is dark enough to:
  it comes to about `#818181` where the token is `#7A7A7A`. Worked out, not looked at.
- The switch's colours were measured in the simulator in light, dark, slate, grove and rose
  (off), and in light and dark (on, disabled); its tap animation frame by frame there
  (`ios/tools/sim.sh drive`). On an iPhone 15 Pro the owner looked at it and passed it;
  nothing was measured there.
- The board's "In use" stage draws a disabled row's switch with a `$color-surface` thumb. The
  app's is the disabled switch the board's rules give, a `$color-fill-strong` thumb, once at
  0.55 with its row.
- Dynamic Type: text and icons scale; row and control heights are minimums and grow with
  them. Not yet looked at in the accessibility sizes.
- Dark is checked for the list, the switch and the tab bar only.

## Demo app (MicaUI)

The screens below are the design's, which are of an app it calls Fieldwork.

- [x] Component gallery, one page a board's "In use" stage (`-gallery NAME` shows one alone)
- [x] Appearance: every theme, applied to the whole app
- [ ] Welcome, Sign in
- [ ] Overview, Projects, Project detail, Notes
- [ ] Settings, Edit project, Add a note
