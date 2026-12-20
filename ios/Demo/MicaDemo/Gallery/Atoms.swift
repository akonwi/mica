import Mica
import SwiftUI

struct ButtonPage: View {
    var body: some View {
        Stage {
            ForEach(MicaButtonStyle.Kind.allCases, id: \.self) { kind in
                VStack(alignment: .leading, spacing: 12) {
                    ForEach(MicaButtonStyle.Variant.allCases, id: \.self) { variant in
                        HStack(spacing: 10) {
                            Button(variant.isDestructive ? "Delete" : "Save") {}
                                .buttonStyle(.mica(kind, variant: variant))
                            Button(variant.isDestructive ? "Delete" : "Save") {}
                                .buttonStyle(.mica(kind, variant: variant))
                                .disabled(true)
                            Button(variant.isDestructive ? "Delete" : "Save") {}
                                .buttonStyle(.mica(kind, variant: variant))
                                .micaLoading(true)
                            Button {} label: {
                                Label(variant.isDestructive ? "Delete" : "Done", mica: variant.isDestructive ? .trash : .check)
                            }
                            .buttonStyle(.micaCircle(kind, variant: variant))
                        }
                    }
                }
                .stageRow()
            }
            HStack(spacing: 10) {
                Button("Save") {}.buttonStyle(.mica(size: .small))
                Button("Save") {}.buttonStyle(.mica(size: .regular))
                Button("Save") {}.buttonStyle(.mica(size: .large))
                Button { } label: { Label("New", mica: .plus) }.buttonStyle(.mica(.glass, size: .small))
                Button { } label: { Label("New", mica: .plus) }.buttonStyle(.mica(variant: .primary))
            }
            .stageRow()
            Button("Continue") {}
                .buttonStyle(.mica(variant: .primary, size: .extraLarge))
                .stageRow()
        }
    }
}

extension MicaButtonStyle.Variant {
    var isDestructive: Bool { self == .destructive || self == .destructivePrimary }
}

struct BadgePage: View {
    var body: some View {
        Stage {
            HStack(spacing: 12) {
                MicaBadge(1)
                MicaBadge(12)
                MicaBadge(120)
                MicaBadge(3, variant: .primary)
                MicaBadge(3, variant: .muted)
            }
            .stageRow()
            MicaSection {
                MicaRow("Inbox", icon: .tray, accessory: .chevron) { MicaTrailingText("12") }
                MicaRow("Mentions", icon: .bell, accessory: .chevron) { MicaTrailingText("3") }
            }
        }
    }
}

struct LabelPage: View {
    var body: some View {
        Stage {
            MicaSection {
                MicaRow("Brand refresh", icon: .folder, lead: .icon)
                MicaRow("Due Sep 24", icon: .calendar, lead: .icon, variant: .secondary)
                MicaRow("Project lead") { MicaTrailingText("Alex Morgan") }
            }
            HStack(spacing: 20) {
                ForEach([MicaIcon.folder, .calendar, .people, .flag, .note, .gear], id: \.self) { icon in
                    MicaIconView(icon, size: 20).foregroundStyle(.mica(.text))
                }
            }
            .stageRow()
        }
    }
}

struct TogglePage: View {
    @State private var updates = true
    @State private var mentions = false
    @State private var digest = true
    @State private var summaries = true
    @State private var pinned = true

    var body: some View {
        Stage {
            MicaSection("Notifications") {
                MicaRow("Project updates") { MicaSwitch(isOn: $updates) }
                MicaRow("Team mentions") { MicaSwitch(isOn: $mentions) }
                MicaRow("Weekly digest", detail: "A summary of the week's activity, every Monday.") { MicaSwitch(isOn: $digest) }
                MicaRow("Activity summaries") { MicaSwitch(isOn: $summaries) }.disabled(true)
            }
            StageCaption("As a button")
            HStack(spacing: 12) {
                Toggle(isOn: .constant(false)) { Label("Pinned", mica: .pin) }
                Toggle(isOn: $pinned) { Label("Pinned", mica: pinned ? .pinFill : .pin) }
            }
            .toggleStyle(.micaButton)
            .stageRow()
            // The switch disabled by itself, off and on, as the board's examples have it.
            HStack(spacing: 24) {
                MicaSwitch(isOn: .constant(false))
                MicaSwitch(isOn: .constant(true))
            }
            .disabled(true)
            .stageRow()
        }
    }
}

struct SliderPage: View {
    @State private var days = 3.0
    @State private var size = 0.67
    @State private var disabled = 0.5

    var body: some View {
        Stage {
            MicaSection("Reminder") {
                VStack(spacing: 4) {
                    HStack {
                        Text("Days before").frame(maxWidth: .infinity, alignment: .leading)
                        Text("\(Int(days)) days").monospacedDigit()
                    }
                    .micaText(.sm)
                    .foregroundStyle(.mica(.text))
                    Slider(value: $days, in: 0...12, step: 1).frame(height: 36)
                }
                .padding(.horizontal, 16)
                .padding(.vertical, 12)
            }
            MicaSection("Text size") {
                HStack(spacing: 12) {
                    MicaIconView(.textformat, size: 14)
                    Slider(value: $size).frame(height: 36)
                    MicaIconView(.textformat, size: 22)
                }
                .foregroundStyle(.mica(.text))
                .padding(.horizontal, 16)
                .padding(.vertical, 8)
            }
            MicaSection("Disabled") {
                Slider(value: $disabled)
                    .frame(height: 36)
                    .disabled(true)
                    .padding(.horizontal, 16)
                    .padding(.vertical, 8)
            }
        }
        .micaTint(.primary)
    }
}

struct StepperPage: View {
    @State private var reviewers = 3
    @State private var copies = 1

    var body: some View {
        Stage {
            MicaSection {
                MicaRow("Reviewers") {
                    MicaTrailingText("\(reviewers)")
                    Stepper("Reviewers", value: $reviewers, in: 1...9).labelsHidden()
                }
                MicaRow("Copies") {
                    MicaTrailingText("\(copies)")
                    Stepper("Copies", value: $copies, in: 1...9).labelsHidden()
                }
            }
        }
    }
}

struct ProgressPage: View {
    var body: some View {
        Stage {
            VStack(spacing: 18) {
                ProgressView(value: 0) { Text("Uploading") } currentValueLabel: { Text("0%") }
                ProgressView(value: 0.25) { Text("Uploading") } currentValueLabel: { Text("25%") }
                ProgressView(value: 0.67) { Text("8 of 12 tasks") } currentValueLabel: { Text("67%") }
                ProgressView(value: 1) { Text("Done") } currentValueLabel: { Text("12 of 12") }
            }
            .progressViewStyle(.mica)
            .stageRow()
            MicaSection {
                MicaRow("Syncing notes") { MicaSpinner() }
            }
            HStack(spacing: 12) {
                Button("Saving") {}.buttonStyle(.mica(variant: .primary)).micaLoading(true)
                MicaSpinner(size: .large)
            }
            .stageRow()
        }
    }
}

struct GaugePage: View {
    var body: some View {
        Stage {
            HStack(spacing: 24) {
                Gauge(value: 3, in: 0...12) { Text("Tasks") } currentValueLabel: { Text("3") }
                Gauge(value: 8, in: 0...12) { Text("Tasks") } currentValueLabel: { Text("8") }
                Gauge(value: 11, in: 0...12) { Text("Tasks") } currentValueLabel: { Text("11") }
            }
            .gaugeStyle(.micaCircular)
            .stageRow()
            MicaSection("Storage") {
                Gauge(value: 4.2, in: 0...5) { Text("4.2 GB of 5 GB") } currentValueLabel: { Text("84%") }
                    .gaugeStyle(.micaLinear)
                    .padding(.horizontal, 16)
                    .padding(.vertical, 14)
            }
        }
    }
}
