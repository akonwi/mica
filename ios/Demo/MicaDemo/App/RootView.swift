import Mica
import SwiftUI

struct RootView: View {
    enum Tab: Hashable { case overview, projects, notes, settings }
    @State private var tab = Tab.overview
    @State private var workspace = Workspace()

    var body: some View {
        TabView(selection: $tab) {
            SwiftUI.Tab(value: Tab.overview) {
                NavigationStack { WorkspaceOverview(openSettings: { tab = .settings }) }
            } label: { tabLabel("Overview", .house, .overview) }
            SwiftUI.Tab(value: Tab.projects) {
                NavigationStack { WorkspaceProjects() }
            } label: { tabLabel("Projects", .folder, .projects) }
            SwiftUI.Tab(value: Tab.notes) {
                NavigationStack { WorkspaceNotes() }
            } label: { tabLabel("Notes", .note, .notes) }
            SwiftUI.Tab(value: Tab.settings) {
                NavigationStack { WorkspaceSettings() }
            } label: { tabLabel("Settings", .gear, .settings) }
        }
        .environment(workspace)
    }

    private func tabLabel(_ title: LocalizedStringKey, _ icon: MicaIcon, _ destination: Tab) -> some View {
        Label { Text(title) } icon: { (tab == destination ? icon.filled : icon).tabImage }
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

        }
        .contentMargins(.top, 14, for: .scrollContent)
        .navigationTitle("Appearance")
        .micaNavigationBar()
    }
}
