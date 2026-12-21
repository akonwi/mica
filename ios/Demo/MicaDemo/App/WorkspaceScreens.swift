import Mica
import SwiftUI

struct WorkspaceOverview: View {
    @Environment(Workspace.self) private var workspace
    let openSettings: () -> Void

    var body: some View {
        MicaList {
            ViewThatFits(in: .horizontal) {
                HStack(spacing: MicaSpace.xs) { stats }
                VStack(spacing: MicaSpace.xs) { stats }
            }
            .micaListRow(EdgeInsets(top: MicaSpace.md, leading: MicaSpace.md, bottom: MicaSpace.lg, trailing: MicaSpace.md))

            GroupBox {
                VStack(spacing: MicaSpace.md) {
                    ForEach(workspace.projects.filter { $0.status != .done }.prefix(3)) { project in
                        NavigationLink { WorkspaceProjectDetail(id: project.id) } label: {
                            ProgressView(value: project.progress) {
                                Text(project.name)
                            } currentValueLabel: {
                                Text("\(project.completed) of \(project.milestones.count)")
                            }
                            .progressViewStyle(.mica)
                            .contentShape(Rectangle())
                        }
                        .buttonStyle(.plain)
                        .navigationLinkIndicatorVisibility(.hidden)
                    }
                }
                .padding(.top, MicaSpace.xs)
            } label: {
                Label("In progress", mica: .chart)
                    .accessibilityAddTraits(.isHeader)
            }
            .groupBoxStyle(.mica)
            .micaListRow(EdgeInsets(top: 0, leading: MicaSpace.md, bottom: MicaSpace.lg, trailing: MicaSpace.md))

            MicaSection("Recent activity") {
                ForEach(workspace.notes.prefix(2)) { note in
                    NavigationLink { WorkspaceNoteDetail(id: note.id) } label: {
                        MicaRow("\(note.author) added a note", detail: note.title, icon: .note, accessory: .chevron)
                    }
                    .buttonStyle(.micaRow)
                }
            }
        }
        .navigationTitle("Good morning, Alex")
        .micaNavigationSubtitle(Date.now.formatted(.dateTime.weekday(.wide).month(.wide).day()))
        .micaNavigationBar()
        .toolbar {
            Button("Settings", systemImage: "person.crop.circle", action: openSettings)
        }
    }

    @ViewBuilder private var stats: some View {
        stat(workspace.projects.filter { $0.status == .active }.count, "Active")
        stat(workspace.projects.filter { $0.status == .review }.count, "Review")
        stat(workspace.projects.filter { $0.status == .done }.count, "Done")
    }

    private func stat(_ value: Int, _ label: String) -> some View {
        MicaStat(String(value), label: label)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(12)
            .micaCard()
    }
}

struct WorkspaceProjects: View {
    @Environment(Workspace.self) private var workspace
    @State private var status: WorkspaceProject.Status?
    @ScaledMetric(relativeTo: .body) private var searchControlHeight = 44.0
    @State private var searchOpen = false
    @FocusState private var searchFocused: Bool
    @State private var query = ""
    @State private var draft: WorkspaceProject?
    @State private var sortByName = false

    private var projects: [WorkspaceProject] {
        let matches = workspace.projects.filter {
            (status == nil || $0.status == status) && (query.isEmpty || $0.name.localizedStandardContains(query) || $0.team.localizedStandardContains(query))
        }
        return sortByName ? matches.sorted { $0.name.localizedStandardCompare($1.name) == .orderedAscending } : matches
    }

    var body: some View {
        MicaList {
            Picker("Status", selection: $status) {
                    Text("All").tag(nil as WorkspaceProject.Status?)
                    ForEach(WorkspaceProject.Status.allCases, id: \.self) { Text($0.rawValue).tag(Optional($0)) }
                }
                .pickerStyle(.segmented)
                .micaListRow(EdgeInsets(top: 8, leading: 16, bottom: 16, trailing: 16))
            if projects.isEmpty {
                MicaSection {
                    MicaEmptyState("No matching projects", message: "Try a different search or status.", icon: .magnifyingglass)
                }
            } else {
                MicaSection {
                    ForEach(projects) { project in
                        NavigationLink { WorkspaceProjectDetail(id: project.id) } label: {
                            MicaRow(Text(project.name, micaMatching: query), detail: Text(project.team), accessory: .chevron) {
                                MicaTrailingText(project.status.rawValue)
                            }
                        }
                        .buttonStyle(.micaRow)
                    }
                }
            }
        }
        .navigationTitle("Projects")
        .navigationBarTitleDisplayMode(searchOpen ? .inline : .large)
        .micaNavigationBar()
        .toolbar {
            if !searchOpen { Button("Search", systemImage: "magnifyingglass") { searchOpen = true } }
            Menu("Sort projects", systemImage: "line.3.horizontal.decrease") {
                Picker("Sort by", selection: $sortByName) {
                    Text("Workspace order").tag(false)
                    Text("Name").tag(true)
                }
            }
            Button("New project", systemImage: "plus") { draft = WorkspaceProject() }
        }
        .safeAreaInset(edge: .top, spacing: 0) {
            if searchOpen {
                HStack(spacing: 10) {
                    HStack(spacing: MicaSpace.xs) {
                        MicaIconView(.magnifyingglass).foregroundStyle(.mica(.textMuted)).accessibilityHidden(true)
                        TextField("Search projects", text: $query, prompt: Text("Search projects").foregroundStyle(.mica(.textMuted)))
                            .foregroundStyle(.mica(.text))
                            .micaTint(.accent)
                            .focused($searchFocused)
                            .submitLabel(.search)
                            .onSubmit { searchFocused = false }
                    }
                    .padding(.horizontal, MicaSpace.sm)
                    .frame(minHeight: searchControlHeight)
                    .micaCard()
                    Button {
                        searchFocused = false
                        searchOpen = false
                        query = ""
                    } label: {
                        Image(systemName: "xmark")
                            .font(.body.weight(.medium))
                            .frame(width: searchControlHeight, height: searchControlHeight)
                            .contentShape(Circle())
                    }
                    .buttonStyle(.plain)
                    .glassEffect(.regular.interactive(), in: .circle)
                    .accessibilityLabel("Close search")
                }
                .padding(.horizontal, MicaSpace.md)
                .padding(.vertical, MicaSpace.xs)
                .background(.mica(.grouped))
                .task { searchFocused = true }
            }
        }
        .sheet(item: $draft) { WorkspaceProjectEditor(project: $0) }
    }
}

struct WorkspaceProjectDetail: View {
    @Environment(Workspace.self) private var workspace
    let id: UUID
    @State private var editing: WorkspaceProject?
    @State private var addingNote = false
    @State private var milestonesOpen = true

    var body: some View {
        if let project = workspace.projects.first(where: { $0.id == id }) {
            MicaList {
                MicaSection("Details") {
                    MicaRow("Project lead") { MicaTrailingText(project.lead) }
                    MicaRow("Due date") { Text(project.due, format: .dateTime.month(.abbreviated).day()).foregroundStyle(.mica(.textMuted)) }
                    if !project.milestones.isEmpty {
                        ProgressView(value: project.progress) {
                            Text("\(project.completed) of \(project.milestones.count) milestones")
                        }
                        .progressViewStyle(.mica)
                        .padding(MicaSpace.md)
                    }
                }
                if !project.milestones.isEmpty {
                    MicaSection {
                        DisclosureGroup("Milestones", isExpanded: $milestonesOpen) {
                            ForEach(project.milestones) { milestone in
                                Toggle(milestone.name, isOn: Binding(get: { milestone.done }, set: { done in
                                    guard var updated = workspace.projects.first(where: { $0.id == id }),
                                          let index = updated.milestones.firstIndex(where: { $0.id == milestone.id }) else { return }
                                    updated.milestones[index].done = done
                                    workspace.save(updated)
                                }))
                                .toggleStyle(.micaCheckbox)
                            }
                        }
                        .disclosureGroupStyle(.mica)
                    }
                }
                MicaSection("Notes") {
                    ForEach(workspace.notes.filter { $0.projectID == id }) { note in
                        WorkspaceNoteLink(note: note, detail: note.author)
                    }
                    Button { addingNote = true } label: { MicaRow("Add a note", icon: .plus, lead: .icon) }
                        .buttonStyle(.micaRow)
                }
            }
            .navigationTitle(project.name)
            .navigationBarTitleDisplayMode(.large)
            .micaNavigationSubtitle("\(project.team) · \(project.status.rawValue)")
            .micaNavigationBar()
            .toolbar {
                ShareLink(item: "\(project.name) · \(project.team) · \(project.status.rawValue)")
                Button("Edit") { editing = project }
            }
            .sheet(item: $editing) { WorkspaceProjectEditor(project: $0) }
            .sheet(isPresented: $addingNote) { WorkspaceNoteEditor(projectID: id) }
        }
    }
}

private struct WorkspaceProjectEditor: View {
    @Environment(Workspace.self) private var workspace
    @Environment(\.dismiss) private var dismiss
    @State var project: WorkspaceProject
    private var name: String { project.name.trimmingCharacters(in: .whitespacesAndNewlines) }

    var body: some View {
        NavigationStack {
            MicaList {
                MicaSection("Project") {
                    MicaTextRow("Project name", text: $project.name)
                    MicaTextRow("Team", text: $project.team)
                    MicaTextRow("Project lead", text: $project.lead)
                }
                MicaSection("Status") {
                    ForEach(WorkspaceProject.Status.allCases, id: \.self) { status in
                        MicaRadioRow(value: status, selection: $project.status) { Text(status.rawValue) }
                    }
                }
                MicaSection("Schedule") {
                    DatePicker("Due date", selection: $project.due, displayedComponents: .date)
                        .padding(.horizontal, MicaSpace.md)
                        .frame(minHeight: MicaMetric.rowHeight)
                }
            }
            .navigationTitle(workspace.projects.contains { $0.id == project.id } ? "Edit project" : "New project")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") {
                        project.name = name
                        workspace.save(project)
                        dismiss()
                    }
                    .disabled(name.isEmpty)
                }
            }
        }
    }
}
