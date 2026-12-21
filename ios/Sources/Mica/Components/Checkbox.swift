import SwiftUI

/// A binary checkbox with a full-width, tappable label row.
public struct MicaCheckboxToggleStyle: ToggleStyle {
    public func makeBody(configuration: Configuration) -> some View {
        Row(configuration: configuration)
    }

    private struct Row: View {
        let configuration: Configuration
        @Environment(\.isEnabled) private var enabled
        @FocusState private var focused: Bool

        var body: some View {
            Button {
                configuration.isOn.toggle()
            } label: {
                HStack(spacing: MicaSpace.sm) {
                    configuration.label
                        .micaText(.md)
                        .foregroundStyle(.mica(enabled ? .text : .textMuted))
                        .frame(maxWidth: .infinity, alignment: .leading)
                    let box = RoundedRectangle(cornerRadius: 6, style: .continuous)
                    box.fill(.mica(configuration.isOn ? (enabled ? .primary : .derivedPrimaryDisabled) : .surface))
                        .overlay {
                            if configuration.isOn {
                                MicaIconView(.check, size: 16).foregroundStyle(.mica(.onPrimary))
                            } else {
                                box.strokeBorder(.mica(enabled ? .borderStrong : .border), lineWidth: 1)
                            }
                        }
                        .frame(width: 24, height: 24)
                        .overlay {
                            if focused {
                                RoundedRectangle(cornerRadius: 8).strokeBorder(.mica(.accent), lineWidth: 2).padding(-3)
                            }
                        }
                        .accessibilityHidden(true)
                }
                .padding(.horizontal, MicaSpace.md)
                .frame(minHeight: MicaMetric.rowHeight)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .focused($focused)
            .accessibilityRepresentation {
                Toggle(isOn: configuration.$isOn) { configuration.label }
                    .toggleStyle(.switch)
            }
        }
    }
}

extension ToggleStyle where Self == MicaCheckboxToggleStyle {
    public static var micaCheckbox: Self { Self() }
}
