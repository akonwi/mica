import SwiftUI

/// A row of a `MicaSection` that opens to show the rows inside it: `DisclosureGroup` and
/// `OutlineGroup` in Mica's style. The label goes to 600 while open, the chevron is 14 in
/// `$color-text-muted` and turns, and the rows inside are 16 further in, their hairlines
/// with them.
///
///     MicaSection("Milestones") {
///         DisclosureGroup("Brand refresh") {
///             MicaRow("Palette")
///             MicaRow("Typography")
///         }
///         .disclosureGroupStyle(.mica)
///     }
///
/// The label is text, or a `MicaRow`, as an `OutlineGroup` gives every level the same view.
public struct MicaDisclosureGroupStyle: DisclosureGroupStyle {
    public func makeBody(configuration: Configuration) -> some View {
        MicaDisclosureBody(configuration: configuration)
    }
}

extension DisclosureGroupStyle where Self == MicaDisclosureGroupStyle {
    /// Mica's disclosure: rows of a section's card that open.
    public static var mica: MicaDisclosureGroupStyle { MicaDisclosureGroupStyle() }
}

private struct MicaDisclosureBody: View {
    let configuration: DisclosureGroupStyle.Configuration
    @Environment(\.micaRowIndent) private var indent
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    // The label and what is inside are rows of their own, one after the other, so the
    // section gives each its place in the card.
    var body: some View {
        Button {
            withAnimation(reduceMotion ? nil : .snappy(duration: 0.3)) {
                configuration.isExpanded.toggle()
            }
        } label: {
            HStack(spacing: 12) {
                configuration.label
                    .environment(\.micaDisclosureLabel, configuration.isExpanded ? .open : .closed)
                    .micaText(.md, weight: configuration.isExpanded ? .semibold : .regular)
                    .foregroundStyle(.mica(.text))
                    .lineLimit(1)
                    .frame(maxWidth: .infinity, alignment: .leading)
                MicaIconView(.chevronRight, size: 14)
                    .foregroundStyle(.mica(.textMuted))
                    .rotationEffect(.degrees(configuration.isExpanded ? 90 : 0))
            }
            .padding(.leading, 16 + indent)
            .padding(.trailing, 16)
            .frame(minHeight: MicaMetric.rowHeight)
            .preference(key: MicaDividerAppearance.self, value: .init(inset: 16 + indent))
        }
        .buttonStyle(.micaRow)
        .accessibilityValue(configuration.isExpanded ? Text("Expanded") : Text("Collapsed"))
        if configuration.isExpanded {
            configuration.content
                .environment(\.micaRowIndent, indent + 16)
        }
    }
}
