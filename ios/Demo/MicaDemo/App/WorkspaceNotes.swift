import Mica
import SwiftUI

struct WorkspaceNotes: View {
    @Environment(Workspace.self) private var workspace
    @State private var pinnedOnly = false
    @State private var composing = false

    var body: some View {
        MicaList {
            let pinned = workspace.notes.filter(\.pinned)
            if !pinned.isEmpty {
                MicaSection("Pinned") { rows(pinned) }
            } else if pinnedOnly {
                MicaSection { MicaEmptyState("No pinned notes", message: "Pin a note to keep it here.", icon: .pin) }
            }
            if !pinnedOnly {
                MicaSection("Recent") { rows(workspace.notes.filter { !$0.pinned }) }
            }
        }
        .navigationTitle("Notes")
        .micaNavigationBar()
        .toolbar {
            Toggle(isOn: $pinnedOnly) { Label("Pinned only", systemImage: pinnedOnly ? "pin.fill" : "pin") }
                .toggleStyle(.button)
                .labelStyle(.iconOnly)
            Button("Add a note", systemImage: "square.and.pencil") { composing = true }
        }
        .sheet(isPresented: $composing) {
            if let project = workspace.projects.first { WorkspaceNoteEditor(projectID: project.id, chooseProject: true) }
        }
    }

    private func rows(_ notes: [WorkspaceNote]) -> some View {
        ForEach(notes) { note in
            WorkspaceNoteLink(note: note, detail: "\(workspace.projects.first { $0.id == note.projectID }?.name ?? "Project") · \(note.author)")
        }
    }
}

struct WorkspaceNoteLink: View {
    @Environment(Workspace.self) private var workspace
    let note: WorkspaceNote
    let detail: String

    var body: some View {
        NavigationLink { WorkspaceNoteDetail(id: note.id) } label: {
            MicaRow(note.title, detail: detail, icon: note.pinned ? .pin.filled : .note, lead: .icon, accessory: .chevron)
        }
        .buttonStyle(.micaRow)
        .contextMenu {
            Button(note.pinned ? "Unpin note" : "Pin note", systemImage: note.pinned ? "pin.slash" : "pin") {
                var updated = note
                updated.pinned.toggle()
                workspace.save(updated)
            }
        }
    }
}

struct WorkspaceNoteDetail: View {
    @Environment(Workspace.self) private var workspace
    let id: UUID

    var body: some View {
        if let note = workspace.notes.first(where: { $0.id == id }) {
            MicaList {
                MicaSection {
                    Text(note.text)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(MicaSpace.md)
                }
                if let project = workspace.projects.first(where: { $0.id == note.projectID }) {
                    MicaSection("Project") {
                        NavigationLink { WorkspaceProjectDetail(id: project.id) } label: {
                            MicaRow(project.name, detail: project.team, icon: .folder, accessory: .chevron)
                        }.buttonStyle(.micaRow)
                    }
                }
            }
            .navigationTitle(note.title)
            .navigationSubtitle(note.author)
            .micaNavigationBar()
            .toolbar { ShareLink(item: "\(note.title)\n\n\(note.text)") }
        }
    }
}

struct WorkspaceNoteEditor: View {
    @Environment(Workspace.self) private var workspace
    @Environment(\.dismiss) private var dismiss
    @State var projectID: UUID
    var chooseProject = false
    @State private var title = ""
    @State private var text = ""
    @State private var pinned = false

    var body: some View {
        NavigationStack {
            MicaList {
                MicaSection {
                    MicaTextRow("Title", text: $title)
                    MicaTextRow("Write a note", text: $text, axis: .vertical)
                        .lineLimit(4...10)
                }
                MicaSection {
                    if chooseProject {
                        MicaPickerRow("Project", selection: $projectID) {
                            ForEach(workspace.projects) { Text($0.name).tag($0.id) }
                        } value: { Text(workspace.projects.first { $0.id == projectID }?.name ?? "") }
                    }
                    MicaRow("Pin note") { MicaSwitch(isOn: $pinned).accessibilityLabel("Pin note") }
                }
            }
            .navigationTitle("Add a note")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") {
                        workspace.save(WorkspaceNote(projectID: projectID, title: trimmedTitle, text: trimmedText, pinned: pinned))
                        dismiss()
                    }.disabled(trimmedTitle.isEmpty || trimmedText.isEmpty)
                }
            }
        }
        .presentationDetents([.medium, .large])
    }

    private var trimmedTitle: String { title.trimmingCharacters(in: .whitespacesAndNewlines) }
    private var trimmedText: String { text.trimmingCharacters(in: .whitespacesAndNewlines) }
}

struct WorkspaceSettings: View {
    @State private var showingComponents = false
    @AppStorage("fieldwork.studioName") private var studioName = "Fieldwork Studio"
    @AppStorage("fieldwork.digest") private var digest = "Every Monday"
    @AppStorage("fieldwork.projectUpdates") private var updates = true
    @AppStorage("fieldwork.teamMentions") private var mentions = true

    var body: some View {
        MicaList {
            MicaSection("General") {
                MicaTextRow("Workspace name", text: $studioName)
                MicaPickerRow("Weekly digest", selection: $digest) {
                    Text("Every Monday").tag("Every Monday")
                    Text("Every Friday").tag("Every Friday")
                    Text("Off").tag("Off")
                } value: { Text(digest) }
            }
            MicaSection("Notifications", footer: "Preferences are saved on this device.") {
                MicaRow("Project updates") { MicaSwitch(isOn: $updates).accessibilityLabel("Project updates") }
                MicaRow("Team mentions") { MicaSwitch(isOn: $mentions).accessibilityLabel("Team mentions") }
            }
            MicaSection("Workspace") {
                NavigationLink { AppearanceView() } label: { MicaRow("Appearance", icon: .palette, accessory: .chevron) }
                    .buttonStyle(.micaRow)
                Button { showingComponents = true } label: { MicaRow("Components", icon: .grid, accessory: .chevron) }
                    .buttonStyle(.micaRow)
            }
        }
        .navigationTitle("Settings")
        .micaNavigationBar()
        .sheet(isPresented: $showingComponents) {
            NavigationStack {
                GalleryView()
                    .toolbar { Button("Done") { showingComponents = false } }
            }
        }
    }
}
