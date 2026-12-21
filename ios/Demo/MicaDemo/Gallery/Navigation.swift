import Mica
import SwiftUI

struct NavigationBarPage: View {
    @State private var filterOn = true
    var body: some View {
        MicaList {
            MicaSection("Tasks") {
                ForEach(0..<14) { i in
                    MicaRow("Task \(i + 1)", accessory: .chevron)
                }
            }
        }
        .contentMargins(.top, 14, for: .scrollContent)
        .navigationTitle("Brand refresh")
        .micaNavigationSubtitle("Design · Active")
        .navigationBarTitleDisplayMode(Launch.value("mode") == "inline" ? .inline : .large)
        .toolbar {
            ToolbarItemGroup(placement: .topBarTrailing) {
                Button {} label: { Label("Share", mica: .share) }
                Button {} label: { Label { Text("More") } icon: { MicaIcon.ellipsis.image } }
            }
        }
    }
}

struct ToolbarPage: View {
    @State private var isFiltered = Launch.value("mode") == "filter"
    @State private var isEditing = Launch.value("mode") == "sheet"

    var body: some View {
        MicaList {
            MicaSection {
                NavigationLink { ProjectDetailsPage() } label: { MicaRow("Project details", accessory: .chevron) }
                    .buttonStyle(.micaRow)
                Button { isEditing = true } label: { MicaRow("Edit project", variant: .button) }
                    .buttonStyle(.micaRow)
            } footer: {
                Text("A pushed screen confirms with a verb; a sheet with a ✓.")
            }
        }
        .contentMargins(.top, 14, for: .scrollContent)
        .navigationTitle("Notes")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItemGroup(placement: .topBarTrailing) {
                MicaBarToggle("Filter", icon: .filter, isOn: $isFiltered)
                Button {} label: { Label("More", mica: .ellipsis) }
            }
            ToolbarItem(placement: .bottomBar) {
                Button {} label: { Label("Move", mica: .folder) }
            }
            ToolbarSpacer(.flexible, placement: .bottomBar)
            ToolbarItem(placement: .bottomBar) {
                Button {} label: { Label("New note", mica: .pencil) }
            }
        }
        .sheet(isPresented: $isEditing) {
            NavigationStack {
                MicaList {
                    MicaSection("Name") { MicaRow("Brand refresh") }
                }
                .navigationTitle("Edit project")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) {
                        Button { isEditing = false } label: { Label("Close", mica: .xmark) }
                    }
                    ToolbarItem(placement: .confirmationAction) {
                        Button { isEditing = false } label: { Label("Done", mica: .check) }.micaProminentBarItem()
                    }
                }
                .micaNavigationBar()
            }
            .presentationDetents([.medium])
        }
    }
}

struct ProjectDetailsPage: View {
    var body: some View {
        MicaList {
            MicaSection("Name") { MicaRow("Brand refresh") }
        }
        .contentMargins(.top, 14, for: .scrollContent)
        .navigationTitle("Project details")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .confirmationAction) {
                Button("Save") {}.micaProminentBarItem()
            }
        }
    }
}

struct SearchPage: View {
    enum Scope: String, CaseIterable {
        case all = "All", projects = "Projects", notes = "Notes"
    }

    struct Item: Identifiable {
        let name: String
        let detail: String
        let scope: Scope
        var id: String { name }
    }

    @State private var query = Launch.value("query") ?? ""
    @State private var scope = Scope.all
    @State private var isSearchOpen = Launch.value("query") != nil
    @FocusState private var searchFocused: Bool

    private let items = [
        Item(name: "Brand refresh", detail: "Design · Active", scope: .projects),
        Item(name: "Brand guidelines", detail: "Design · Done", scope: .projects),
        Item(name: "Brainstorm notes", detail: "Note in Spring collection", scope: .notes),
        Item(name: "Customer onboarding", detail: "Product · Active", scope: .projects),
        Item(name: "Spring collection", detail: "Design · Review", scope: .projects),
        Item(name: "Annual report", detail: "Finance · Done", scope: .projects),
    ]

    private var results: [Item] {
        items.filter { item in
            (scope == .all || item.scope == scope)
                && (query.isEmpty || item.name.range(of: query, options: [.caseInsensitive, .diacriticInsensitive]) != nil)
        }
    }

    var body: some View {
        Group {
            if results.isEmpty {
                MicaEmptyState("No results for “\(query)”", message: "Check the spelling or try a new search.", icon: .magnifyingglass)
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .background(.mica(.grouped))
            } else {
                MicaList {
                    MicaSection {
                        ForEach(results) { item in
                            MicaRow(Text(item.name, micaMatching: query), detail: Text(item.detail), icon: .folder, lead: .icon) {}
                        }
                    }
                }
                .contentMargins(.top, 14, for: .scrollContent)
            }
        }
        .navigationTitle("Projects")
        // Keep dismissal independent of the system’s automatic search-toolbar
        // presentation, which can reactivate search inside the gallery’s TabView.
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                if !isSearchOpen {
                    Button("Search", systemImage: "magnifyingglass") {
                        isSearchOpen = true
                    }
                }
            }
        }
        .safeAreaInset(edge: .top, spacing: 0) {
            if isSearchOpen {
                Picker("Search scope", selection: $scope) {
                    ForEach(Scope.allCases, id: \.self) { Text($0.rawValue).tag($0) }
                }
                .pickerStyle(.segmented)
                .padding(.horizontal, 16)
                .padding(.vertical, 8)
            }
        }
        .safeAreaInset(edge: .bottom, spacing: 0) {
            if isSearchOpen {
                HStack(spacing: 8) {
                    HStack(spacing: 8) {
                        MicaIconView(.magnifyingglass)
                            .foregroundStyle(.mica(.textMuted))
                            .accessibilityHidden(true)
                        TextField("Search projects", text: $query)
                            .foregroundStyle(.mica(.text))
                            .micaTint(.accent)
                            .focused($searchFocused)
                            .submitLabel(.search)
                        if !query.isEmpty {
                            Button("Clear search", systemImage: "xmark.circle.fill") { query = "" }
                                .labelStyle(.iconOnly)
                                .foregroundStyle(.mica(.textMuted))
                        }
                    }
                    .padding(.horizontal, 14)
                    .frame(minHeight: 48)
                    .glassEffect(.regular, in: .capsule)
                    Button("Close search", systemImage: "xmark") {
                        searchFocused = false
                        isSearchOpen = false
                        query = ""
                        scope = .all
                    }
                    .labelStyle(.iconOnly)
                    .buttonStyle(.glass)
                    .controlSize(.large)
                }
                .padding(8)
                .task { searchFocused = true }
            }
        }
    }
}

struct DisclosurePage: View {
    struct Milestone: Identifiable {
        let name: String
        var parts: [Milestone]?
        var id: String { name }
    }

    // OutlineGroup can supply its own nested accessory inside List. Use explicit
    // disclosure groups so Mica owns the inset and chevron at every depth.
    private struct MilestoneRow: View {
        let milestone: Milestone

        var body: some View {
            if let parts = milestone.parts {
                DisclosureGroup(milestone.name) {
                    ForEach(parts) { MilestoneRow(milestone: $0) }
                }
                .disclosureGroupStyle(.mica)
            } else {
                MicaRow(milestone.name)
            }
        }
    }

    @State private var isOpen = true
    private let outline = [
        Milestone(name: "Customer onboarding", parts: [
            Milestone(name: "Research", parts: [Milestone(name: "Interviews"), Milestone(name: "Survey")]),
            Milestone(name: "Welcome flow"),
        ]),
        Milestone(name: "Spring collection", parts: [Milestone(name: "Lookbook"), Milestone(name: "Launch")]),
    ]

    var body: some View {
        MicaList {
            MicaSection("Milestones") {
                DisclosureGroup("Brand refresh", isExpanded: $isOpen) {
                    MicaRow("Palette")
                    MicaRow("Typography")
                    MicaRow("Logo")
                }
                ForEach(outline) { MilestoneRow(milestone: $0) }
            }
            .disclosureGroupStyle(.mica)
        }
        .contentMargins(.top, 14, for: .scrollContent)
        .navigationTitle("Disclosure")
        .navigationBarTitleDisplayMode(.inline)
    }
}
