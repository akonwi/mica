import SwiftUI
import UIKit

/// The values of every `MicaColor` in one theme of the design.
struct MicaPalette: Hashable, Sendable {
    /// sRGB `0xRRGGBBAA`, in the order of `MicaColor`.
    let values: [UInt32]

    init(_ values: [UInt32]) {
        precondition(values.count == MicaColor.allCases.count, "A palette has a value for every MicaColor")
        self.values = values
    }

    func components(_ color: MicaColor) -> (red: CGFloat, green: CGFloat, blue: CGFloat, alpha: CGFloat) {
        let v = values[color.rawValue]
        return (CGFloat(v >> 24 & 0xFF) / 255, CGFloat(v >> 16 & 0xFF) / 255, CGFloat(v >> 8 & 0xFF) / 255, CGFloat(v & 0xFF) / 255)
    }
}

/// A theme: a value for every colour of the design, in light and in dark.
///
/// Set one for a whole app with `.micaTheme(_:)`. Mica's views read it from the environment, so
/// a theme set on a view reaches everything inside it.
///
/// `standard` follows the system's light and dark. `slate`, `grove` and `rose` are light
/// themes with their own neutrals and primary colour: an app that offers them sets
/// `.preferredColorScheme(theme.colorScheme)` beside the theme.
public struct MicaTheme: Hashable, Sendable, Identifiable {
    public let id: String
    /// The scheme the theme is drawn in, or nil for one that follows the system's.
    public let colorScheme: ColorScheme?
    let light: MicaPalette
    let dark: MicaPalette

    /// Mica's own ink on paper, light and dark.
    public static let standard = MicaTheme(id: "standard", colorScheme: nil, light: .light, dark: .dark)
    /// `standard`, held in light.
    public static let light = MicaTheme(id: "light", colorScheme: .light, light: .light, dark: .light)
    /// `standard`, held in dark.
    public static let dark = MicaTheme(id: "dark", colorScheme: .dark, light: .dark, dark: .dark)
    /// Cool neutrals and a blue primary.
    public static let slate = MicaTheme(id: "slate", colorScheme: .light, light: .slate, dark: .slate)
    /// Green neutrals and a green primary.
    public static let grove = MicaTheme(id: "grove", colorScheme: .light, light: .grove, dark: .grove)
    /// Warm neutrals and a rose primary.
    public static let rose = MicaTheme(id: "rose", colorScheme: .light, light: .rose, dark: .rose)

    /// A colour of the theme, which changes with the system's light and dark where the theme does.
    public func uiColor(_ color: MicaColor) -> UIColor {
        if light == dark {
            let c = light.components(color)
            return UIColor(red: c.red, green: c.green, blue: c.blue, alpha: c.alpha)
        }
        let (l, d) = (light.components(color), dark.components(color))
        return UIColor { traits in
            let c = traits.userInterfaceStyle == .dark ? d : l
            return UIColor(red: c.red, green: c.green, blue: c.blue, alpha: c.alpha)
        }
    }

    /// A colour of the theme, for where a `Color` is asked for (a tint, a shadow). To fill or
    /// draw with one, `.mica(_:)` is shorter and follows the theme by itself.
    public func color(_ color: MicaColor) -> Color {
        Color(uiColor: uiColor(color))
    }
}

extension EnvironmentValues {
    /// The theme Mica's views draw in.
    @Entry public var micaTheme: MicaTheme = .standard
}

extension View {
    /// Draws Mica's views in here in a theme, and tints the system's own (a bar's items, an
    /// alert's buttons, a menu's labels and symbols) with its ink, `$color-text`. What is a
    /// selection takes the accent where it is: `.micaTint(.accent)` on a date picker.
    /// Mica's fields set their own caret.
    ///
    /// Outermost in a window, as on an app's root view, it tints the window too: an alert
    /// and a confirmation dialog are the window's, not a view's, and take their tint there.
    public func micaTheme(_ theme: MicaTheme) -> some View {
        modifier(MicaThemeModifier(theme: theme))
    }
}

extension EnvironmentValues {
    /// Whether a theme is already set around a view, and so has the window's tint.
    @Entry var micaThemeIsSet = false
}

private struct MicaThemeModifier: ViewModifier {
    let theme: MicaTheme
    @Environment(\.micaThemeIsSet) private var isNested

    func body(content: Content) -> some View {
        content
            .environment(\.micaTheme, theme)
            .environment(\.micaThemeIsSet, true)
            .tint(theme.color(.text))
            .background {
                if !isNested {
                    MicaWindowTint(color: theme.uiColor(.text))
                        .frame(width: 0, height: 0)
                        .accessibilityHidden(true)
                }
            }
    }
}

/// A view with nothing to show, there to give the window it is in a tint.
private struct MicaWindowTint: UIViewRepresentable {
    let color: UIColor

    func makeUIView(context: Context) -> Tinter {
        Tinter()
    }

    func updateUIView(_ view: Tinter, context: Context) {
        view.color = color
        view.window?.tintColor = color
    }

    final class Tinter: UIView {
        var color: UIColor?

        override func didMoveToWindow() {
            super.didMoveToWindow()
            window?.tintColor = color
        }
    }
}

/// A colour of the design as a style, resolved in the theme around the view it draws.
public struct MicaColorStyle: ShapeStyle, Hashable, Sendable {
    let color: MicaColor
    var opacity: Double = 1

    public func resolve(in environment: EnvironmentValues) -> Color.Resolved {
        var resolved = environment.micaTheme.color(color).resolve(in: environment)
        resolved.opacity *= Float(opacity)
        return resolved
    }

    /// The colour at an opacity from 0 to 1, as the design's `$color-text/25` is 0.25.
    public func opacity(_ opacity: Double) -> MicaColorStyle {
        MicaColorStyle(color: color, opacity: self.opacity * opacity)
    }
}

extension ShapeStyle where Self == MicaColorStyle {
    /// A colour of the design: `.foregroundStyle(.mica(.textMuted))`, `.background(.mica(.cell))`.
    public static func mica(_ color: MicaColor) -> MicaColorStyle {
        MicaColorStyle(color: color)
    }
}
