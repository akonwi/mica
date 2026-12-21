import SwiftUI

/// A single choice in a radio group. Bind every row in the group to the same selection.
public struct MicaRadioRow<Value: Hashable, Label: View>: View {
    @Binding private var selection: Value
    @Environment(\.isEnabled) private var isEnabled
    @FocusState private var isFocused: Bool
    private let value: Value
    private let label: Label

    public init(value: Value, selection: Binding<Value>, @ViewBuilder label: () -> Label) {
        self.value = value
        _selection = selection
        self.label = label()
    }

    private var selected: Bool { selection == value }

    public var body: some View {
        Button { selection = value } label: {
            HStack(spacing: MicaSpace.sm) {
                label.micaText(.md)
                    .foregroundStyle(.mica(.text))
                    .frame(maxWidth: .infinity, alignment: .leading)
                Circle()
                    .fill(.mica(selected ? .primary : .surface))
                    .overlay { Circle().strokeBorder(.mica(selected ? .primary : .borderStrong), lineWidth: 1) }
                    .overlay {
                        if selected {
                            Circle().fill(.mica(.onPrimary)).frame(width: 10, height: 10)
                        }
                    }
                    .frame(width: 24, height: 24)
                    .overlay {
                        if isFocused {
                            Circle().strokeBorder(.mica(.accent), lineWidth: 2).padding(-3)
                        }
                    }
                    .accessibilityHidden(true)
            }
            .padding(.horizontal, MicaSpace.md)
            .padding(.vertical, MicaSpace.xs)
            .frame(minHeight: MicaMetric.rowHeight)
            .contentShape(Rectangle())
            .opacity(isEnabled ? 1 : 0.55)
        }
        .buttonStyle(.plain)
        .focused($isFocused)
        .accessibilityAddTraits(selected ? .isSelected : [])
    }
}
