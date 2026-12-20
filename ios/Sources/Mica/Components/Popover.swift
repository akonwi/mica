import SwiftUI

/// What a popover is padded as.
public enum MicaPopoverKind: Sendable {
    /// A few controls: padded 16, about 300 wide, its rows 4 apart.
    case panel
    /// A list of `MicaMenuRow`s: 260 wide, padded 8 above and below, as a menu is.
    case menu
}

extension View {
    /// Shows a popover from this view, and keeps it a popover on iPhone, where the system
    /// would make it a sheet. The arrow, the glass and the placement are the system's; there
    /// is no border, the glass is the edge. Fill it with `MicaPopoverTitle` and
    /// `MicaPopoverRow`s, or as a `.menu` with `MicaMenuRow`s.
    public func micaPopover<Content: View>(
        isPresented: Binding<Bool>,
        kind: MicaPopoverKind = .panel,
        arrowEdge: Edge? = nil,
        @ViewBuilder content: @escaping () -> Content
    ) -> some View {
        modifier(MicaPopoverModifier(isPresented: isPresented, kind: kind, arrowEdge: arrowEdge, popover: content))
    }
}

private struct MicaPopoverModifier<Popover: View>: ViewModifier {
    @Binding var isPresented: Bool
    let kind: MicaPopoverKind
    let arrowEdge: Edge?
    let popover: () -> Popover
    @Environment(\.micaTheme) private var theme

    func body(content: Content) -> some View {
        content.popover(isPresented: $isPresented, arrowEdge: arrowEdge) {
            VStack(alignment: .leading, spacing: kind == .panel ? 4 : 0) {
                popover()
            }
            .padding(.horizontal, kind == .panel ? 16 : 0)
            .padding(.vertical, kind == .panel ? 16 : 8)
            .frame(width: kind == .panel ? 300 : 260)
            .environment(\.micaIsOnGlass, true)
            .micaTheme(theme)
            .presentationCompactAdaptation(.popover)
        }
    }
}

/// The line over a popover's rows that says what they are: 15/600.
public struct MicaPopoverTitle: View {
    let title: Text

    public init(_ title: LocalizedStringKey) {
        self.title = Text(title)
    }

    public var body: some View {
        title
            .micaText(.sm, weight: .semibold)
            .foregroundStyle(.mica(.text))
            .accessibilityAddTraits(.isHeader)
            .frame(maxWidth: .infinity, minHeight: 20, alignment: .leading)
    }
}

/// A row of a popover: a 15 label and, at its end, a control or a value. 44 tall.
public struct MicaPopoverRow<Trailing: View>: View {
    let label: Text
    let trailing: Trailing

    public init(_ label: LocalizedStringKey, @ViewBuilder trailing: () -> Trailing) {
        self.label = Text(label)
        self.trailing = trailing()
    }

    public var body: some View {
        HStack(spacing: 6) {
            label
                .micaText(.sm)
                .foregroundStyle(.mica(.text))
                .lineLimit(1)
                .frame(maxWidth: .infinity, alignment: .leading)
            trailing
                .micaText(.sm)
                .foregroundStyle(.mica(.textMuted))
        }
        .frame(minHeight: 44)
    }
}
