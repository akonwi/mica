import SwiftUI

/// A count in a capsule: what waits on a tab, or beside a title.
///
/// A count at the end of a list row is not this: it stays as iOS draws it, `MicaTrailingText`.
public struct MicaBadge: View {
    public enum Variant: Sendable, CaseIterable {
        /// `$color-danger`: it needs you.
        case danger
        /// `$color-primary`.
        case primary
        /// `$color-fill-active`, with the count in `$color-text`.
        case muted
    }

    let text: Text
    let variant: Variant

    /// A count, written as iOS writes a badge's: past 99 it is "99+".
    public init(_ count: Int, variant: Variant = .danger) {
        self.text = Text(verbatim: count > 99 ? "99+" : String(count))
        self.variant = variant
    }

    /// Words in place of a count.
    public init(_ text: LocalizedStringKey, variant: Variant = .danger) {
        self.text = Text(text)
        self.variant = variant
    }

    private var colors: (fill: MicaColor, ink: MicaColor) {
        switch variant {
        case .danger: (.danger, .onDanger)
        case .primary: (.primary, .onPrimary)
        case .muted: (.fillActive, .text)
        }
    }

    public var body: some View {
        text
            .micaText(.xs, weight: .semibold)
            .monospacedDigit()
            .lineLimit(1)
            .foregroundStyle(.mica(colors.ink))
            .padding(.horizontal, 5)
            .frame(minWidth: 18, minHeight: 18)
            .background(.mica(colors.fill), in: .capsule)
    }
}
