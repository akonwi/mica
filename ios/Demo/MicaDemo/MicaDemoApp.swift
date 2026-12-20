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
                if let page = Launch.galleryPage, page.isScreen {
                    // A page that is a screen, pushed, so that it has a way back.
                    NavigationStack(path: .constant(Launch.value("mode") == "pushed" ? [Launch.Screen.gallery(page), .details] : [.gallery(page)])) {
                        Color.clear.navigationTitle("Components").navigationDestination(for: Launch.Screen.self) { screen in
                                switch screen {
                                case .gallery(let page): page.view.micaNavigationBar()
                                case .details: ProjectDetailsPage().micaNavigationBar()
                                }
                            }
                    }
                } else if let page = Launch.galleryPage {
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
    /// A screen a launch can start on.
    enum Screen: Hashable {
        case gallery(GalleryPage)
        case details
    }

    static func value(_ name: String) -> String? {
        let arguments = CommandLine.arguments
        guard let index = arguments.firstIndex(of: "-" + name), arguments.indices.contains(index + 1) else { return nil }
        return arguments[index + 1]
    }

    /// `-mode`, once the screen has had time to be on screen: what an alert or a popover
    /// needs before it can be shown over it.
    static func mode() async -> String? {
        guard let mode = value("mode") else { return nil }
        try? await Task.sleep(for: .milliseconds(700))
        return mode
    }

    static var galleryPage: GalleryPage? {
        // A hyphen stands for a space, for where an argument can't hold one: `-gallery Text-field`.
        value("gallery").map { $0.replacingOccurrences(of: "-", with: " ") }.flatMap { name in
            GalleryPage.allCases.first { $0.rawValue.caseInsensitiveCompare(name) == .orderedSame }
        }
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
