# Mica for iOS

Mica's design system as SwiftUI, for iOS 26. Most of it is styles on the system's own
controls, so a `Toggle`, a `List` or a `TabView` keeps its behaviour, its accessibility and
its Liquid Glass, and takes Mica's colour, type and shape.

## Use it

Add this repository as a package (in Xcode, File › Add Package Dependencies, or a local path
while it is unreleased) and import `Mica`.

```swift
import Mica
import SwiftUI

struct SettingsView: View {
    @State private var updates = true

    var body: some View {
        MicaList {
            MicaSection("Notifications", footer: "Sent to everyone on the project.") {
                MicaRow("Project updates") { MicaSwitch(isOn: $updates) }
                NavigationLink(value: Route.members) {
                    MicaRow("Members", icon: .people, accessory: .chevron) { MicaTrailingText("8") }
                }
                .buttonStyle(.micaRow)
            }
            Button("Save") { }
                .buttonStyle(.mica(variant: .primary, size: .extraLarge))
                .micaListRow()
        }
        .navigationTitle("Settings")
    }
}
```

Set the theme once, at the app's root:

```swift
ContentView()
    .micaTheme(theme)                              // .standard, .light, .dark, .slate, .grove, .rose
    .preferredColorScheme(theme.colorScheme)       // slate, grove and rose are light themes
```

`.standard` follows the system's light and dark. Colours are `.mica(.textMuted)` wherever a
style goes, sizes are `MicaSpace`, `MicaRadius` and `MicaControlHeight`, text is
`.micaText(.sm, weight: .semibold)`, and icons are `MicaIconView(.folder)` or
`Label("Projects", mica: .folder)`.

## What is here

[ROADMAP.md](ROADMAP.md) lists every component, what is built and what isn't.

## Work on it

```sh
ios/tools/sim.sh build                     # build the demo and install it in a simulator of its own
ios/tools/sim.sh test                      # the package's tests
ios/tools/sim.sh shot button -gallery Button   # ios/out/button.png: one gallery page alone
ios/tools/sim.sh shot grove -theme grove       # the app in a theme
ios/tools/sim.sh drive toggle "tap switch 1; wait 2; tap switch 0; wait 2" -gallery Toggle   # ios/out/toggle.mov: a UI test taps, and it is filmed
swift ios/tools/frames.swift ios/out/toggle.mov ios/out/frames   # the film's frames as pictures
ios/tools/sim.sh dark                      # the simulator's appearance; light puts it back
ios/tools/sim.sh stop
```

The design is the Vellum project **Mica**, pages `ios/*`. Each board's rules say what stays
the system's and what is Mica's. After a change to the design's tokens or icons:

```sh
/Applications/Vellum.app/Contents/MacOS/vellum export Mica /tmp/mica-design
ios/tools/generate.py /tmp/mica-design
```

which writes `Sources/Mica/Generated/` and `Sources/Mica/Resources/Icons.xcassets`.

### List styles and swipe actions

Use `MicaList(style: .plain)` for full-width sections on a continuous surface.
The default, `.insetGrouped`, uses inset cards on the grouped background.
For a mixed list, apply `.micaSectionStyle(.plain)` to an individual section;
that overrides its geometry and fill without changing the page background.
Use `MicaSectionEmpty("No to-dos yet.")` for a short, wrapping message inside
an empty section, especially when the heading already provides an Add action.

The outer swipe action is primary; the inner action is tap-only. Set
`allowsFullSwipe: false` on a primary action that should require a tap. When
full swipe is enabled, it calls the same handler as tapping, so the app can
present a confirmation instead of immediately mutating data.
