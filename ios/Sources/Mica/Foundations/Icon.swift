import SwiftUI
import UIKit

/// One of Mica's icons, by name. The design draws with Mica's own line icons (Phosphor), not
/// SF Symbols; `MicaIcon.folder`, `.folderFill` and the rest are in `Generated/Icons.swift`.
public struct MicaIcon: Hashable, Sendable {
    public let name: String

    public init(_ name: String) {
        self.name = name
    }

    /// The filled drawing of the icon, which the design uses for what is chosen or on.
    public var filled: MicaIcon {
        name.hasSuffix(".fill") ? self : MicaIcon(name + ".fill")
    }

    /// The icon as a template image, 20 points square: what a toolbar's item takes, which
    /// draws an image at its own size whatever frame it is given.
    public var image: Image {
        Image(name, bundle: .module)
    }

    /// The icon as a template image, 24 points square: what a tab takes, which draws an
    /// image at its own size too.
    public var tabImage: Image {
        Image(uiImage: uiImage(size: 24) ?? UIImage())
    }
}

extension Image {
    /// One of Mica's icons, as a template image.
    public init(mica icon: MicaIcon) {
        self.init(icon.name, bundle: .module)
    }
}

/// An icon drawn in the foreground style around it. Left without a size it takes the one the
/// view it is in gives its icons: 17 in a button, 20 in a row. The size grows with Dynamic
/// Type as body text does.
public struct MicaIconView: View {
    let icon: MicaIcon
    let size: CGFloat?
    @Environment(\.micaIconSize) private var inherited
    @Environment(\.micaIconIsFilled) private var isFilled
    @ScaledMetric(relativeTo: .body) private var scale: CGFloat = 1

    /// - Parameter size: The side of its square, in points at the default text size.
    public init(_ icon: MicaIcon, size: CGFloat? = nil) {
        self.icon = icon
        self.size = size
    }

    public var body: some View {
        let side = (size ?? inherited) * scale
        (isFilled ? icon.filled : icon).image
            .resizable()
            .renderingMode(.template)
            .frame(width: side, height: side)
            .accessibilityHidden(true)
    }
}

extension EnvironmentValues {
    /// The size of a `MicaIconView` that names none. A button, a row and a bar item each set it.
    @Entry public var micaIconSize: CGFloat = 20
    /// Whether a `MicaIconView` draws its icon's filled drawing: what is chosen or on does.
    @Entry public var micaIconIsFilled: Bool = false
}

@MainActor
extension Label where Title == Text, Icon == MicaIconView {
    /// A label with one of Mica's icons, sized by the view it is in.
    public init(_ title: LocalizedStringKey, mica icon: MicaIcon) {
        self.init { Text(title) } icon: { MicaIconView(icon) }
    }

    /// A label with one of Mica's icons, sized by the view it is in.
    @_disfavoredOverload
    public init<S: StringProtocol>(_ title: S, mica icon: MicaIcon) {
        self.init { Text(title) } icon: { MicaIconView(icon) }
    }
}
