import Mica
import SwiftUI

@main
struct MicaDemoApp: App {
    @State private var on = true
    @State private var items = ["Palette", "Typography", "Logo"]
    var body: some Scene {
        WindowGroup {
            NavigationStack {
                MicaList {
                    MicaSection("General", footer: "The name and defaults your team sees.") {
                        MicaRow("Fieldwork Studio")
                        MicaRow("Weekly digest", accessory: .upDown) { MicaTrailingText("Every Monday") }
                    }
                    MicaSection("Notifications") {
                        MicaRow("Project updates") { Toggle("", isOn: $on).labelsHidden() }
                        NavigationLink(value: 1) {
                            MicaRow("Members", icon: .people, accessory: .chevron) { MicaTrailingText("8") }
                        }.buttonStyle(.micaRow)
                        Button {} label: { MicaRow("Sync", detail: "Last synced 2 minutes ago", icon: .cloudCheck, status: .success) }.buttonStyle(.micaRow)
                        Button {} label: { MicaRow("Reset workspace", variant: .danger) }.buttonStyle(.micaRow)
                    }
                    MicaSection("Milestones") {
                        ForEach(items, id: \.self) { item in
                            MicaRow(item)
                        }
                        .onMove { from, to in items.move(fromOffsets: from, toOffset: to) }
                        .onDelete { items.remove(atOffsets: $0) }
                    }
                }
                .navigationTitle("Settings")
                .navigationDestination(for: Int.self) { _ in Text("Members") }
                .toolbar { EditButton() }
                .environment(\.editMode, .constant(CommandLine.arguments.contains("-edit") ? .active : .inactive))
            }
            .micaTheme(.standard)
        }
    }
}
