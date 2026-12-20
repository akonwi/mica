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

Built and in the demo's gallery. Each page was shot in the simulator (iPhone 18 Pro, iOS
27.2, light, 3 pixels a point) and laid over its board's "In use" stage: the figure is the
share of pixels more than 24 of 255 apart, over the stage's whole area. Text is never pixel
for pixel (the board's is Vellum's shaping of SF, the app's is the system's), which is most
of what is left under 2%. A box is ticked when what is left is that, or is named below.

- [ ] Button: `MicaButtonStyle` (`.mica`, `.micaCircle`), `.micaLoading`. Not laid over its
      board: there was no picture of its stage to lay it over this round.
- [x] Badge: `MicaBadge`. 1.48%
- [x] Label: `Label(_:mica:)`, `MicaIconView`, a `.secondary` row. 0.83%
- [x] Toggle: `MicaSwitch`, `.toggleStyle(.mica)`, `.toggleStyle(.micaButton)`. 2.55%, the
      switch's thumb and the disabled row (below)
- [x] Slider: the system's, `.micaTint(.primary)`. 1.12%
- [x] Stepper: the system's, untouched. 1.56%
- [x] Progress: `.progressViewStyle(.mica)`, `MicaSpinner`. 1.52%
- [x] Gauge: `.gaugeStyle(.micaCircular)`, `.micaLinear`. 1.81%
- [x] List: `MicaList`, `MicaSection` (`.micaSectionStyle(.insetGrouped)` or `.plain`),
      `MicaRow`, `MicaTrailingText`, `.buttonStyle(.micaRow)`. 0.77%
- [x] Form: `MicaTextRow`, `MicaPickerRow`, `MicaFieldError`. 0.66%
- [x] Card: `.groupBoxStyle(.mica)`, `.micaCard()`, `MicaStat`, `MicaSkeleton`. 1.75%
- [ ] Empty state: `MicaEmptyState`. 6.57%: it is `ContentUnavailableView`, whose spacing the
      board says to keep, and the board draws its own: 6 from title to message where the
      system has 2.5, 20 from message to action where it has 30, and the text 40 in from
      the sides where the system lets it run wider. One or the other has to give.
- [x] Text field: `MicaField`. 1.97%
- [x] Text editor: `MicaTextEditor` (`minHeight:` 120, or 96 in a sheet). 0.71%
- [x] Picker: `MicaPickerRow`, check rows, `MicaSwatchPicker`. 0.52%
- [x] Segmented control: `MicaSegmentedControl`. 2.99%, the labels. Tapped through with
      `sim.sh drive`: the thumb moves and the chosen label is 600.
- [ ] Date picker: the system's, `.micaTint(.accent)`. 10.05%: the board draws the calendar
      as the chip's popover, the page shows it inline, wider. The chosen day is black, not
      the accent: iOS 27.2 gives its circle the label colour itself (a bare `UIDatePicker`
      with a red `tintColor` draws it black too), so only the arrows and today take the tint.
- [x] Page control: `MicaPageControl`. The dots are 8, as drawn, and 17⅓ apart centre to
      centre where the board has 16: `UIPageControl`'s. The page round them is laid out
      differently from the stage (5.09% whole), so only the dots were measured.
- [ ] Tab bar: the system's `TabView`, a tab's icon `MicaIcon.tabImage` (24). The current
      tab is its filled symbol and label in `$color-text` (decided against the accent), as
      the `IOSTab` component now draws. Not laid over its board.
- [x] Navigation bar: `.micaNavigationBar()`, `.micaNavigationSubtitle(_:)`. The large bar
      with a subtitle, 386×117: 2.09%. The glyphs are the board's size and place to a third
      of a point; the trailing group is 12 narrower than drawn, the system's.
- [x] Toolbar: `MicaBarToggle`, `.micaProminentBarItem()`. The top bar, 386×45: 1.91%.
      A bar item's glyph is 20, as drawn: `MicaIcon.image` is 20 points, which is what a
      toolbar draws it at whatever frame it is given (it was 24).
- [ ] Search: `.micaSearchField()` on a `.searchable` view. 6.71% whole: the page shows one state where the stage
      stacks three. Its regions haven't been laid over one by one.
- [x] Disclosure: `.disclosureGroupStyle(.mica)`. 0.60%
- [x] Sheet: `MicaSheet`. The system draws a sheet at the medium detent at 386/402 of its
      size, and its glass grey over the dimmed screen, so it can't be laid over the board
      (45%). Measured instead: the cards are 16 in from the sheet, the editor 96 and the row
      52 before that scaling, the first card 75 under the sheet's top where the board has
      76. The title sits 5 higher than drawn: the system's bar.
- [x] Popover: `.micaPopover`, `MicaPopoverTitle`, `MicaPopoverRow`. The panel, 300×198: 1.65%
- [x] Tip: `.micaTip()`, `.tipViewStyle(.micaPopover)`. The cards 1.08% and 1.59%, the
      popover 2.68%
- [ ] Menu and context menu: `MicaMenuChoice`, `MicaMenuRow`, `MicaMenuTitle`, `MicaMenuRule`. 8.97% whole; not gone through region by region.
- [ ] Alert and confirmation dialog: the system's, with the theme's ink as the window's
      tint. Not laid over their boards.

Not built:

- [ ] Swipe actions (the design's plain actions need a gesture of our own)
- [ ] Pull to refresh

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
- Dark is checked for the list, the switch and the tab bar only. Every figure above is light.
- Text is on the design's lines: `micaText` sets a line's height and puts the letters in the
  middle of it, as Vellum does, where the system alone hangs them from the top. It is in
  every component; the figures above are with it.

## Demo app (MicaUI)

The screens below are the design's, which are of an app it calls Fieldwork.

- [x] Component gallery, one page a board's "In use" stage (`-gallery NAME` shows one alone)
- [x] Appearance: every theme, applied to the whole app
- [ ] Welcome, Sign in
- [ ] Overview, Projects, Project detail, Notes
- [ ] Settings, Edit project, Add a note
