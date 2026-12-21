import Mica
import SwiftUI

struct ListPage: View {
    var body: some View {
        Stage {
            MicaSection("Workspace") {
                MicaRow("Members", icon: .people, accessory: .chevron) { MicaTrailingText("8") }
                Button {} label: { MicaRow("Notifications", icon: .bell, accessory: .chevron) }.buttonStyle(.micaRow)
                MicaRow("Appearance", icon: .palette, accessory: .chevron) { MicaTrailingText("System") }
            }
            MicaSection("Projects", footer: "Projects you're a member of.") {
                MicaRow("Brand refresh", detail: "Design · Updated 2 hours ago", accessory: .chevron)
                MicaRow("Customer onboarding", detail: "Product · Updated yesterday", accessory: .chevron)
            }
            MicaSection {
                Button {} label: { MicaRow("Sign out", variant: .danger) }.buttonStyle(.micaRow)
            }
            StageCaption("Plain")
            MicaSection {
                MicaRow("Brand refresh", detail: "Design")
                MicaRow("Customer onboarding", detail: "Product")
            }
            .micaSectionStyle(.plain)
            MicaSection("To-dos") {
                MicaSectionEmpty("No to-dos yet.")
            }
            MicaSection("Status") {
                MicaRow("Synced", icon: .cloudCheck, status: .success)
                MicaRow("Storage almost full", icon: .warning, status: .warn)
                MicaRow("Offline", icon: .cloudSlash, lead: .icon, status: .danger)
            }
        }
    }
}

struct FormPage: View {
    @State private var name = ""
    @State private var lead = "Alex Morgan"
    @State private var due = Date(timeIntervalSince1970: 1_790_251_200)
    @State private var remind = true

    var body: some View {
        Stage {
            MicaSection("Name") {
                MicaTextRow("Add a project name", text: $name, isInvalid: name.isEmpty)
            } footer: {
                if name.isEmpty { MicaFieldError("A project needs a name.") }
            }
            MicaSection("Schedule") {
                MicaPickerRow("Project lead", selection: $lead) {
                    ForEach(["Alex Morgan", "Jordan Lee", "Sam Rivera"], id: \.self) { Text($0).tag($0) }
                } value: {
                    Text(lead)
                }
                MicaRow("Due date") {
                    DatePicker("Due date", selection: $due, displayedComponents: .date).labelsHidden().micaTint(.accent)
                }
                MicaRow("Remind me the day before") { MicaSwitch(isOn: $remind) }
            }
            MicaSection {
                Button {} label: { MicaRow("Invite people", variant: .button) }.buttonStyle(.micaRow)
                Button {} label: { MicaRow("Export as PDF", variant: .button) }.buttonStyle(.micaRow)
            }
            MicaSection {
                Button {} label: { MicaRow("Delete project", variant: .danger) }.buttonStyle(.micaRow)
            }
        }
    }
}

struct CardPage: View {
    var body: some View {
        Stage {
            HStack(spacing: 10) {
                stat("12", "Active", .folder)
                stat("38", "Done", .checkmarkCircle)
                stat("8", "Members", .people)
            }
            .stageRow()
            GroupBox {
                VStack(spacing: 8) {
                    ProgressView(value: 0.67) { Text("Brand refresh") } currentValueLabel: { Text("8 of 12") }
                    ProgressView(value: 0.25) { Text("Customer onboarding") } currentValueLabel: { Text("3 of 10") }
                }
                .progressViewStyle(.mica)
            } label: {
                Label("In progress", mica: .chart)
            }
            .groupBoxStyle(.mica)
            .stageRow()
        }
    }

    private func stat(_ value: String, _ label: String, _ icon: MicaIcon) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            MicaIconView(icon, size: 17).foregroundStyle(.mica(.text))
            MicaStat(value, label: label)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(16)
        .micaCard()
    }
}

struct EmptyStatePage: View {
    var body: some View {
        VStack(spacing: 0) {
            // Each as tall as it is, one over the other, as the board has them: alone on a
            // screen it fills it and sits in its middle.
            MicaEmptyState("No projects yet", message: "Projects you start or are invited to show up here.", icon: .folder) {
                Button {} label: { Label("New project", mica: .plus) }.buttonStyle(.mica(variant: .primary))
            }
            .fixedSize(horizontal: false, vertical: true)
            Rectangle().fill(.mica(.border)).frame(height: 1).padding(.horizontal, 16).padding(.vertical, 20)
            MicaEmptyState("Couldn't load projects", message: "Check your connection and try again.", icon: .cloudSlash) {
                Button("Try again") {}.buttonStyle(.mica(.glass))
            }
            .fixedSize(horizontal: false, vertical: true)
        }
        .padding(.top, 28)
        .frame(maxHeight: .infinity, alignment: .top)
        .background(.mica(.grouped))
    }
}

struct TextFieldPage: View {
    @State private var project = "Brand refresh"
    @State private var studio = "Fieldwork Stu"
    @State private var description = ""
    @State private var empty = ""
    @State private var email = "alex@fieldwork"
    @State private var password = "password"
    @State private var workspace = "fieldwork.studio"

    var body: some View {
        Stage {
            MicaSection("Project") {
                MicaTextRow("Add a project name", text: $project)
                MicaTextRow("Add a studio", text: $studio)
                MicaTextRow("Add a description", text: $description)
            }
            VStack(spacing: 16) {
                MicaField("Email", text: $empty, prompt: "name@company.com")
                MicaField("Email", text: $email, prompt: "name@company.com")
                MicaField("Password", text: $password, prompt: "Password", error: "That password isn't right.", isSecure: true)
                MicaField("Workspace", text: $workspace).disabled(true)
            }
            .stageRow()
        }
    }
}

struct TextEditorPage: View {
    @State private var empty = ""
    @State private var note = "Let's keep the warmer palette for the next review. It gives the product a more approachable feel."

    var body: some View {
        Stage {
            MicaSection {
                MicaTextEditor(text: $empty, prompt: "Add details")
            }
            MicaSection {
                MicaTextEditor(text: $note, limit: 500)
            }
        }
    }
}

struct PickerPage: View {
    @State private var status = "Active"
    @State private var theme = "Light"
    @State private var swatch = MicaSwatch.accent

    var body: some View {
        Stage {
            MicaSection("Styles") {
                MicaPickerRow("Status", selection: $status) {
                    ForEach(["Active", "Review", "Done"], id: \.self) { Text($0).tag($0) }
                } value: {
                    Text(status)
                }
                MicaRow("Owner", accessory: .chevron) { MicaTrailingText("Alex Morgan") }
            }
            MicaSection("Theme") {
                ForEach(["System", "Light", "Dark"], id: \.self) { name in
                    Button { theme = name } label: {
                        MicaRow(name, accessory: theme == name ? .check : .none)
                    }
                    .buttonStyle(.micaRow)
                }
            }
            MicaSection("Label colour") {
                MicaSwatchPicker(selection: $swatch)
                    .padding(.horizontal, 16)
                    .padding(.vertical, 10)
            }
        }
    }
}

struct SegmentedPage: View {
    @State private var density = 0
    @State private var range = 1
    @State private var filter = 0
    @State private var layout = 0

    var body: some View {
        Stage {
            MicaSegmentedControl(selection: $density) {
                MicaSegment("Comfortable", value: 0)
                MicaSegment("Compact", value: 1)
            }
            .stageRow()
            MicaSegmentedControl(selection: $range) {
                MicaSegment("Day", value: 0)
                MicaSegment("Week", value: 1)
                MicaSegment("Month", value: 2)
            }
            .stageRow()
            MicaSegmentedControl(selection: $filter) {
                MicaSegment("All", value: 0)
                MicaSegment("Active", value: 1)
                MicaSegment("Review", value: 2)
                MicaSegment("Done", value: 3)
            }
            .stageRow()
            MicaSegmentedControl(selection: $layout) {
                MicaSegment("List", icon: .list, value: 0)
                MicaSegment("Grid", icon: .grid, value: 1)
            }
            .frame(width: 120)
            .frame(maxWidth: .infinity, alignment: .leading)
            .stageRow()
        }
    }
}

struct DatePickerPage: View {
    @State private var due = Date(timeIntervalSince1970: 1_790_251_200)

    var body: some View {
        Stage {
            MicaSection {
                MicaRow("Due date") {
                    DatePicker("Due date", selection: $due, displayedComponents: .date).labelsHidden()
                }
                MicaRow("Reminder") {
                    DatePicker("Reminder", selection: $due, displayedComponents: .hourAndMinute).labelsHidden()
                }
            }
            DatePicker("Due date", selection: $due, displayedComponents: .date)
                .datePickerStyle(.graphical)
                .stageRow()
        }
        .micaTint(.accent)
    }
}

struct PageControlPage: View {
    @State private var page = 1

    var body: some View {
        VStack(spacing: 24) {
            VStack(spacing: 8) {
                MicaIconView(.sparkle, size: 56).foregroundStyle(.mica(.text))
                Text("Plan together").micaText(.xl, weight: .bold).foregroundStyle(.mica(.text))
                Text("Every project's notes, files and reviews in one place.")
                    .micaText(.sm)
                    .foregroundStyle(.mica(.textMuted))
                    .multilineTextAlignment(.center)
            }
            .padding(.horizontal, 40)
            MicaPageControl(page: $page, count: 3)
            Button("Continue") { page = (page + 1) % 3 }
                .buttonStyle(.mica(variant: .primary, size: .extraLarge))
                .padding(.horizontal, 16)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(.mica(.grouped))
    }
}
