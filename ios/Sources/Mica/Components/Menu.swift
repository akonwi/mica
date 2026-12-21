import SwiftUI
import UIKit

/// A row of a menu Mica draws itself, in a `micaPopover(kind: .menu)`: a symbol or a ✓, a
/// label, and a chevron if it opens more. Put it in a `Button` with `.buttonStyle(.micaMenuRow)`.
///
/// The system's `Menu` is the menu to use: this is for the choice the design draws in
/// `$color-accent`, ✓ and label both, which `Menu` can't (see `MicaMenuChoice`), and for a
/// list in a popover.
public struct MicaMenuRow: View {
    /// What is before the label.
    public enum Lead: Sendable, Hashable {
        /// Nothing: the label starts the row.
        case none
        /// Room for a symbol, kept empty, so the label lines up with its neighbours'.
        case space
        /// A symbol.
        case icon(MicaIcon)
        /// The ✓ of the one chosen: it and the label in `$color-accent`.
        case check
    }

    public enum Variant: Sendable {
        case `default`
        /// An item that removes something: symbol and label in `$color-danger`.
        case danger
    }

    let label: Text
    let lead: Lead
    let variant: Variant
    let opensMore: Bool
    @Environment(\.isEnabled) private var isEnabled

    public init(_ label: LocalizedStringKey, lead: Lead = .none, variant: Variant = .default, opensMore: Bool = false) {
        self.label = Text(label)
        self.lead = lead
        self.variant = variant
        self.opensMore = opensMore
    }

    @_disfavoredOverload
    public init<S: StringProtocol>(_ label: S, lead: Lead = .none, variant: Variant = .default, opensMore: Bool = false) {
        self.label = Text(label)
        self.lead = lead
        self.variant = variant
        self.opensMore = opensMore
    }

    private var ink: MicaColor {
        if lead == .check { return .accent }
        return variant == .danger ? .danger : .text
    }

    public var body: some View {
        HStack(spacing: 12) {
            if lead != .none {
                Group {
                    switch lead {
                    case .icon(let icon): MicaIconView(icon, size: 18)
                    case .check: MicaIconView(.check, size: 16)
                    default: Color.clear
                    }
                }
                .frame(width: 20, height: 20)
            }
            label
                .micaText(.md)
                .lineLimit(1)
                .frame(maxWidth: .infinity, alignment: .leading)
            if opensMore {
                MicaIconView(.chevronRight, size: 14).foregroundStyle(.mica(.textMuted))
            }
        }
        .foregroundStyle(.mica(ink))
        .padding(.horizontal, 20)
        .frame(minHeight: 44)
        .opacity(isEnabled ? 1 : 0.4)
        .accessibilityAddTraits(lead == .check ? .isSelected : [])
    }
}

/// Makes a `Button` whose label is a `MicaMenuRow` the row: a `$color-text/8` capsule while pressed.
public struct MicaMenuRowButtonStyle: ButtonStyle {
    public func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .contentShape(Capsule())
            .background(.mica(.text).opacity(configuration.isPressed ? 0.08 : 0), in: Capsule())
            .padding(.horizontal, 8)
    }
}

extension ButtonStyle where Self == MicaMenuRowButtonStyle {
    /// A `MicaMenuRow` as a target.
    public static var micaMenuRow: MicaMenuRowButtonStyle { MicaMenuRowButtonStyle() }
}

/// The title of a section of a menu Mica draws: 13/600 muted, in sentence case.
public struct MicaMenuTitle: View {
    let title: Text

    public init(_ title: LocalizedStringKey) {
        self.title = Text(title)
    }

    public var body: some View {
        title
            .micaText(.xs, weight: .semibold)
            .foregroundStyle(.mica(.textMuted))
            .accessibilityAddTraits(.isHeader)
            .frame(maxWidth: .infinity, minHeight: 18, alignment: .leading)
            .padding(EdgeInsets(top: 8, leading: 28, bottom: 4, trailing: 28))
    }
}

/// The hairline between the sections of a menu Mica draws.
public struct MicaMenuRule: View {
    public init() {}

    public var body: some View {
        Rectangle()
            .fill(.mica(.text).opacity(0.1))
            .frame(height: 1)
            .padding(.horizontal, 28)
            .padding(.vertical, 6)
            .accessibilityHidden(true)
    }
}

/// A choice in the system's `Menu`: the one chosen has a ✓ in `$color-accent` before it.
///
///     Menu {
///         Section("Sort by") {
///             MicaMenuChoice("Name", isChosen: sort == .name) { sort = .name }
///             MicaMenuChoice("Updated", isChosen: sort == .updated) { sort = .updated }
///         }
///     } label: { Label("More", mica: .ellipsis) }
///
/// The design has the label in the accent too. A `Menu` draws its labels in its own colour,
/// whatever their style, so here only the ✓ is: a picture in its own colour is the one thing
/// a `Menu` leaves alone. For both, draw the menu with `MicaMenuRow`s in a `micaPopover`.
public struct MicaMenuChoice: View {
    let title: Text
    let isChosen: Bool
    let action: () -> Void
    @Environment(\.micaTheme) private var theme
    @Environment(\.colorScheme) private var colorScheme

    public init(_ title: LocalizedStringKey, isChosen: Bool, action: @escaping () -> Void) {
        self.title = Text(title)
        self.isChosen = isChosen
        self.action = action
    }

    public var body: some View {
        Button(action: action) {
            Label { title } icon: {
                Image(uiImage: isChosen ? check : Self.emptyCheck).renderingMode(.original)
            }
        }
        .accessibilityAddTraits(isChosen ? .isSelected : [])
    }

    // Menu measures the image slot per row, so unchecked choices also need an image.
    private static let emptyCheck = UIGraphicsImageRenderer(size: CGSize(width: 18, height: 18))
        .image { _ in }
        .withRenderingMode(.alwaysOriginal)

    private var check: UIImage {
        let traits = UITraitCollection(userInterfaceStyle: colorScheme == .dark ? .dark : .light)
        let color = theme.uiColor(.accent).resolvedColor(with: traits)
        return MicaIcon.check.uiImage(size: 18)?.withTintColor(color, renderingMode: .alwaysOriginal) ?? UIImage()
    }
}
