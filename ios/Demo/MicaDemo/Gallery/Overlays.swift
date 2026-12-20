import Mica
import SwiftUI
import TipKit

struct AlertPage: View {
    @State private var shown: String?
    @State private var name = "Brand refresh 2026"

    private func isShown(_ kind: String) -> Binding<Bool> {
        Binding { shown == kind } set: { if !$0 { shown = nil } }
    }

    var body: some View {
        MicaList {
            MicaSection(footer: "An alert is the system's. Mica gives it its copy and its roles: sentence case, and a verb on the button.") {
                Button { shown = "two" } label: { MicaRow("Delete this note", variant: .button) }.buttonStyle(.micaRow)
                Button { shown = "three" } label: { MicaRow("Leave without saving", variant: .button) }.buttonStyle(.micaRow)
                Button { shown = "field" } label: { MicaRow("Rename project", variant: .button) }.buttonStyle(.micaRow)
            }
        }
        .contentMargins(.top, 14, for: .scrollContent)
        .navigationTitle("Alert")
        .navigationBarTitleDisplayMode(.inline)
        .alert("Delete this note?", isPresented: isShown("two")) {
            Button("Cancel", role: .cancel) {}
            Button("Delete", role: .destructive) {}
        } message: {
            Text("It's removed for everyone on the project.")
        }
        .alert("Leave without saving?", isPresented: isShown("three")) {
            Button("Save and leave") {}
            Button("Discard changes", role: .destructive) {}
            Button("Keep editing", role: .cancel) {}
        } message: {
            Text("Your changes to this note will be lost.")
        }
        .alert("Rename project", isPresented: isShown("field")) {
            TextField("Name", text: $name)
            Button("Cancel", role: .cancel) {}
            Button("Rename") {}.keyboardShortcut(.defaultAction)
        }
        .task { shown = await Launch.mode() }
    }
}

struct ConfirmationDialogPage: View {
    @State private var isShown = false

    var body: some View {
        MicaList {
            MicaSection("Projects") {
                MicaRow("Brand refresh", detail: "Design · Updated 2 hours ago")
                MicaRow("Customer onboarding", detail: "Product · Updated yesterday")
            }
        }
        .contentMargins(.top, 14, for: .scrollContent)
        .task { isShown = await Launch.mode() == "shown" }
        .navigationTitle("Confirmation dialog")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button { isShown = true } label: { Label("More", mica: .ellipsis) }
                    .confirmationDialog("Brand refresh has 12 notes and 3 files.", isPresented: $isShown, titleVisibility: .visible) {
                        Button("Duplicate") {}
                        Button("Archive project") {}
                        Button("Delete project", role: .destructive) {}
                    }
            }
        }
    }
}

struct SheetPage: View {
    @State private var isAdding = Launch.value("mode") != nil
    @State private var note = Launch.value("mode") == "empty" ? "" : "Let's keep the warmer palette for the next review."
    @State private var notify = true

    var body: some View {
        MicaList {
            MicaSection {
                Button { isAdding = true } label: { MicaRow("Add a note", variant: .button) }.buttonStyle(.micaRow)
            }
        }
        .contentMargins(.top, 14, for: .scrollContent)
        .navigationTitle("Sheet")
        .navigationBarTitleDisplayMode(.inline)
        .sheet(isPresented: $isAdding) {
            MicaSheet("Add a note", canConfirm: !note.isEmpty, hasEdits: !note.isEmpty) {
                isAdding = false
            } content: {
                MicaList {
                    MicaSection {
                        MicaTextEditor(text: $note, prompt: "Write a note", minHeight: 96)
                    }
                    MicaSection {
                        MicaRow("Notify the team") { MicaSwitch(isOn: $notify) }
                    }
                }
                .contentMargins(.top, 8, for: .scrollContent)
            }
            .presentationDetents(Launch.value("mode") == "large" ? [.large] : [.medium, .large])
        }
    }
}

struct PopoverPage: View {
    @State private var isShown = false
    @State private var onlyMine = true
    @State private var archived = false
    @State private var status = "Active"

    var body: some View {
        MicaList {
            MicaSection("Projects") {
                MicaRow("Brand refresh", detail: "Design · Updated 2 hours ago")
                MicaRow("Customer onboarding", detail: "Product · Updated yesterday")
            }
        }
        .contentMargins(.top, 14, for: .scrollContent)
        .task { isShown = await Launch.mode() == "shown" }
        .navigationTitle("Popover")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItemGroup(placement: .topBarTrailing) {
                MicaBarToggle("Filter", icon: .filter, isOn: $isShown)
                    .micaPopover(isPresented: $isShown) {
                        MicaPopoverTitle("Show")
                        MicaPopoverRow("Only mine") { MicaSwitch(isOn: $onlyMine) }
                        MicaPopoverRow("Include archived") { MicaSwitch(isOn: $archived) }
                        MicaPopoverRow("Status") {
                            Menu {
                                ForEach(["Active", "Review", "Done"], id: \.self) { name in
                                    MicaMenuChoice(LocalizedStringKey(name), isChosen: status == name) { status = name }
                                }
                            } label: {
                                HStack(spacing: 6) {
                                    Text(status)
                                    MicaIconView(.chevronUpdown, size: 14)
                                }
                            }
                        }
                    }
                Button {} label: { Label("More", mica: .ellipsis) }
            }
        }
    }
}

struct InviteTip: Tip {
    var title: Text { Text("Invite your team") }
    var message: Text? { Text("Projects move faster with reviewers. Add them from a project's details.") }
    var image: Image? { MicaIcon.personPlus.image }
    var actions: [Action] { [Action(id: "invite", title: "Invite people")] }
}

struct SwipeTip: Tip {
    var title: Text { Text("Swipe to archive") }
    var message: Text? { Text("Swipe a project to the left to archive it or delete it.") }
    var image: Image? { MicaIcon.handWave.image }
}

struct ShareTip: Tip {
    var title: Text { Text("Share a project") }
    var message: Text? { Text("Send a link to anyone on your team.") }
    var image: Image? { MicaIcon.share.image }
}

struct TipPage: View {
    private let share = ShareTip()

    var body: some View {
        MicaList(spacing: 12) {
            Group {
                TipView(InviteTip())
                TipView(SwipeTip())
            }
            .micaTip()
            .micaListRow(EdgeInsets(top: 0, leading: 16, bottom: 12, trailing: 16))
            HStack {
                Spacer()
                Button {} label: { Label("More", mica: .ellipsis) }
                    .buttonStyle(.micaCircle(.glass))
                    .popoverTip(share, arrowEdge: .top)
                    .tipViewStyle(.micaPopover)
            }
            .micaListRow()
        }
        .contentMargins(.top, 14, for: .scrollContent)
        .navigationTitle("Tip")
        .navigationBarTitleDisplayMode(.inline)
        .task {
            // The gallery shows every tip each time, whatever TipKit's rules would say.
            Tips.showAllTipsForTesting()
            try? Tips.configure([.displayFrequency(.immediate)])
        }
    }
}

struct MenuPage: View {
    enum Sort: String, CaseIterable {
        case name = "Name", updated = "Updated", due = "Due date"
    }

    @State private var sort = Sort.updated
    @State private var owner = "Anyone"
    @State private var isDrawn = false

    var body: some View {
        MicaList {
            MicaSection {
                MicaRow("Brand refresh")
                MicaRow("Customer onboarding")
                MicaRow("Spring collection")
                MicaRow("Annual report")
            }
            MicaSection(footer: "The system's menu draws a choice's ✓ in the accent and its label in ink. Drawn by Mica in a popover, both are the accent, as the design has them.") {
                Button { isDrawn = true } label: { MicaRow("Sort, as the design draws it", variant: .button) }
                    .buttonStyle(.micaRow)
                    .micaPopover(isPresented: $isDrawn, kind: .menu) {
                        MicaMenuTitle("Sort by")
                        ForEach(Sort.allCases, id: \.self) { choice in
                            Button {
                                sort = choice
                                isDrawn = false
                            } label: {
                                MicaMenuRow(choice.rawValue, lead: sort == choice ? .check : .space)
                            }
                            .buttonStyle(.micaMenuRow)
                        }
                        MicaMenuRule()
                        Button { isDrawn = false } label: { MicaMenuRow("Owner", lead: .icon(.person), opensMore: true) }
                            .buttonStyle(.micaMenuRow)
                        Button {} label: { MicaMenuRow("Archive completed", lead: .icon(.archive)) }
                            .buttonStyle(.micaMenuRow)
                            .disabled(true)
                        Button { isDrawn = false } label: { MicaMenuRow("Delete all", lead: .icon(.trash), variant: .danger) }
                            .buttonStyle(.micaMenuRow)
                    }
            }
        }
        .contentMargins(.top, 14, for: .scrollContent)
        .task { isDrawn = await Launch.mode() == "drawn" }
        .navigationTitle("Projects")
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Menu {
                    Button {} label: { Label("New project", mica: .plus) }
                    Button {} label: { Label("Import", mica: .tray) }
                    Section("Sort by") {
                        ForEach(Sort.allCases, id: \.self) { choice in
                            MicaMenuChoice(LocalizedStringKey(choice.rawValue), isChosen: sort == choice) { sort = choice }
                        }
                    }
                    Section {
                        Menu {
                            ForEach(["Anyone", "Alex Morgan", "Jordan Lee"], id: \.self) { name in
                                MicaMenuChoice(LocalizedStringKey(name), isChosen: owner == name) { owner = name }
                            }
                        } label: {
                            Label("Owner", mica: .person)
                        }
                        Button {} label: { Label("Archive completed", mica: .archive) }.disabled(true)
                        Button(role: .destructive) {} label: { Label("Delete all", mica: .trash) }
                    }
                } label: {
                    Label("More", mica: .ellipsis)
                }
            }
        }
    }
}

struct ContextMenuPage: View {
    var body: some View {
        MicaList {
            VStack(alignment: .leading, spacing: 6) {
                Text("Keep the warmer palette").micaText(.md, weight: .semibold).foregroundStyle(.mica(.text))
                Text("Sam · 2 hours ago").micaText(.xs).foregroundStyle(.mica(.textMuted))
                Text("Let's keep the warmer palette for the next review. It gives the product a more approachable feel.")
                    .micaText(.sm)
                    .foregroundStyle(.mica(.text))
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(16)
            .micaCard()
            .contentShape(.contextMenuPreview, RoundedRectangle(cornerRadius: MicaRadius.lg, style: .continuous))
            .contextMenu {
                Button {} label: { Label("Edit", mica: .pencil) }
                Button {} label: { Label("Copy", mica: .copy) }
                Button {} label: { Label("Share", mica: .share) }
                Button {} label: { Label("Pin", mica: .pin) }
                Divider()
                Button(role: .destructive) {} label: { Label("Delete", mica: .trash) }
            }
            .micaListRow()
        }
        .contentMargins(.top, 14, for: .scrollContent)
        .navigationTitle("Context menu")
        .navigationBarTitleDisplayMode(.inline)
    }
}
