import Mica
import SwiftUI

/// MicaUI: Mica's demo app. A gallery with a page for each board of the design's components,
/// and Appearance, which sets the theme for all of it.
@main
struct MicaDemoApp: App {
    @State private var settings = AppSettings()

    var body: some Scene {
        WindowGroup {
            Group {
                if let page = Launch.galleryPage {
                    // One gallery page with nothing round it, for comparing with its board.
                    page.view
                        .statusBarHidden()
                        .persistentSystemOverlays(.hidden)
                } else {
                    RootView()
                }
            }
            .environment(settings)
            .micaTheme(settings.theme)
            .preferredColorScheme(settings.theme.colorScheme)
        }
    }
}

/// What the person chose in Appearance.
@Observable final class AppSettings {
    var theme: MicaTheme = Launch.theme ?? .standard
}

/// What the launch arguments ask for: `-gallery Button`, `-theme slate`.
enum Launch {
    static func value(_ name: String) -> String? {
        let arguments = CommandLine.arguments
        guard let index = arguments.firstIndex(of: "-" + name), arguments.indices.contains(index + 1) else { return nil }
        return arguments[index + 1]
    }

    static var galleryPage: GalleryPage? {
        value("gallery").flatMap { name in GalleryPage.allCases.first { $0.rawValue.caseInsensitiveCompare(name) == .orderedSame } }
    }

    static var theme: MicaTheme? {
        switch value("theme") {
        case "light": .light
        case "dark": .dark
        case "slate": .slate
        case "grove": .grove
        case "rose": .rose
        default: nil
        }
    }
}
