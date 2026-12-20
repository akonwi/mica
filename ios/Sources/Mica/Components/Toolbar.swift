import SwiftUI
import UIKit

/// A bar item that is on or off, as a filter is applied or not. On, it is its symbol in
/// `$color-accent` on a `$color-text/8` circle; off, a bar item like the ones beside it.
///
///     ToolbarItem(placement: .topBarTrailing) {
///         MicaBarToggle("Filter", icon: .filter, isOn: $isFiltered)
///     }
///
/// It is a `Button`, not a `Toggle`: a toolbar draws a `Toggle` that is on as its own filled
/// circle of the tint, whatever its style. And a toolbar draws an item's symbol as a template
/// in the tint, whatever its foreground style, so the one that is on is a picture in its own
/// colours.
public struct MicaBarToggle: View {
    let title: Text
    let icon: MicaIcon
    @Binding var isOn: Bool
    @Environment(\.micaTheme) private var theme
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.displayScale) private var displayScale

    public init(_ title: LocalizedStringKey, icon: MicaIcon, isOn: Binding<Bool>) {
        self.title = Text(title)
        self.icon = icon
        _isOn = isOn
    }

    public var body: some View {
        Button {
            isOn.toggle()
        } label: {
            Label { title } icon: {
                if isOn {
                    Image(uiImage: onImage).renderingMode(.original)
                } else {
                    icon.image
                }
            }
        }
        .accessibilityValue(isOn ? Text("On") : Text("Off"))
    }

    /// The symbol at 20 in `$color-accent`, in the middle of a 36-point `$color-text/8`
    /// circle: the design's is 40, and the bar draws a picture taller than 36 smaller. The
    /// picture says it is the symbol's 20 alone, so the bar gives it the room it gives the
    /// items beside it, and the circle lies over the bar's glass.
    private var onImage: UIImage {
        let traits = UITraitCollection(userInterfaceStyle: colorScheme == .dark ? .dark : .light)
        let (side, glyphSide): (CGFloat, CGFloat) = (36, 20)
        let inset = (side - glyphSide) / 2
        let format = UIGraphicsImageRendererFormat()
        format.scale = displayScale
        return UIGraphicsImageRenderer(size: CGSize(width: side, height: side), format: format).image { _ in
            theme.uiColor(.text).resolvedColor(with: traits).withAlphaComponent(0.08).setFill()
            UIBezierPath(ovalIn: CGRect(x: 0, y: 0, width: side, height: side)).fill()
            let glyph = icon.uiImage(size: glyphSide)?.withTintColor(theme.uiColor(.accent).resolvedColor(with: traits), renderingMode: .alwaysOriginal)
            glyph?.draw(in: CGRect(x: inset, y: inset, width: glyphSide, height: glyphSide))
        }
        .withAlignmentRectInsets(UIEdgeInsets(top: inset, left: inset, bottom: inset, right: inset))
        .withRenderingMode(.alwaysOriginal)
    }
}

extension View {
    /// Makes a `Button` in a toolbar the one prominent item of its bar: a `$color-primary`
    /// fill under a `$color-on-primary` label. In a sheet it is a ✓ opposite the ✕; on a
    /// pushed screen a verb, "Save", opposite the back button.
    public func micaProminentBarItem() -> some View {
        modifier(MicaProminentBarItem())
    }
}

private struct MicaProminentBarItem: ViewModifier {
    @Environment(\.micaTheme) private var theme

    func body(content: Content) -> some View {
        content
            .buttonStyle(.glassProminent)
            .tint(theme.color(.primary))
            .foregroundStyle(.mica(.onPrimary))
    }
}
