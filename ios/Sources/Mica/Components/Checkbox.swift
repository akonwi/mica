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
                    MicaCheckboxMark(state: configuration.isOn ? .checked : .unchecked, isFocused: focused)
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

/// A decorative checkbox glyph. The enclosing control provides hit testing and accessibility.
public struct MicaCheckboxMark: View {
    public enum State { case unchecked, checked, mixed }

    @Environment(\.isEnabled) private var enabled
    private let state: State
    private let isPressed: Bool
    private let isFocused: Bool

    public init(state: State, isPressed: Bool = false, isFocused: Bool = false) {
        self.state = state
        self.isPressed = isPressed
        self.isFocused = isFocused
    }

    private var fill: MicaColor {
        if state == .unchecked { return enabled && isPressed ? .fillActive : .surface }
        if !enabled, state == .checked { return .derivedPrimaryDisabled }
        return enabled && isPressed ? .primaryActive : .primary
    }

    public var body: some View {
        let box = RoundedRectangle(cornerRadius: 6, style: .continuous)
        box.fill(.mica(fill))
            .overlay {
                switch state {
                case .checked:
                    MicaIconView(.check, size: 16).foregroundStyle(.mica(.onPrimary))
                case .mixed:
                    Capsule().fill(.mica(.onPrimary)).frame(width: 12, height: 1)
                case .unchecked:
                    box.strokeBorder(.mica(enabled ? .borderStrong : .border), lineWidth: 1)
                }
            }
            .frame(width: 24, height: 24)
            .overlay {
                if isFocused {
                    RoundedRectangle(cornerRadius: 8).strokeBorder(.mica(.accent), lineWidth: 2).padding(-3)
                }
            }
            .opacity(state == .mixed && !enabled ? 0.55 : 1)
            .accessibilityHidden(true)
    }
}

extension ToggleStyle where Self == MicaCheckboxToggleStyle {
    public static var micaCheckbox: Self { Self() }
}
