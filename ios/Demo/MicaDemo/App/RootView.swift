import Mica
import SwiftUI

/// The app's tabs. The tab bar is the system's: the floating glass capsule, with the chosen
/// tab's filled symbol and label in the theme's ink, `$color-text`.
struct RootView: View {
    enum Tab: Hashable {
        case components, settings
    }

    @State private var tab = Tab.components

    var body: some View {
        TabView(selection: $tab) {
            SwiftUI.Tab(value: Tab.components) {
                NavigationStack { GalleryView() }
            } label: {
                Label { Text("Components") } icon: { (tab == .components ? MicaIcon.grid.filled : .grid).tabImage }
            }
            SwiftUI.Tab(value: Tab.settings) {
                NavigationStack { AppearanceView() }
            } label: {
                Label { Text("Appearance") } icon: { (tab == .settings ? MicaIcon.palette.filled : .palette).tabImage }
            }
        }
    }
}

/// The design's Appearance screen: an inline picker of themes, the chosen one's ✓ in the accent.
struct AppearanceView: View {
    @Environment(AppSettings.self) private var settings

    private let themes: [(name: String, theme: MicaTheme)] = [
        ("System", .standard), ("Light", .light), ("Dark", .dark), ("Slate", .slate), ("Grove", .grove), ("Rose", .rose),
    ]

    var body: some View {
        MicaList {
            MicaSection("Theme", footer: "Slate, Grove and Rose change the colours of the whole app.") {
                ForEach(themes, id: \.theme.id) { item in
                    Button {
                        settings.theme = item.theme
                    } label: {
                        MicaRow(item.name, accessory: settings.theme == item.theme ? .check : .none)
                    }
                    .buttonStyle(.micaRow)
                }
            }
            MicaSection("Preview") {
                MicaRow("Members", icon: .people, accessory: .chevron) { MicaTrailingText("8") }
                MicaRow("Notifications") { MicaSwitch(isOn: .constant(true)) }
                HStack(spacing: 10) {
                    Button("Save") {}.buttonStyle(.mica(variant: .primary))
                    Button("Cancel") {}.buttonStyle(.mica())
                    Button("Delete") {}.buttonStyle(.mica(variant: .destructive))
                }
                .padding(.horizontal, 16)
                .frame(minHeight: 68)
            }
        }
        .contentMargins(.top, 14, for: .scrollContent)
        .navigationTitle("Appearance")
        .micaNavigationBar()
    }
}
