import SwiftUI

/// Mica's button: a kind (ghost, default or glass) in a variant, at one of four sizes, as a
/// capsule or, for a symbol alone, a circle.
///
///     Button("Save") { }.buttonStyle(.mica(.default, variant: .primary))
///     Button { } label: { Label("New", mica: .plus) }.buttonStyle(.mica(.glass))
///     Button { } label: { Label("Close", mica: .xmark) }.buttonStyle(.micaCircle(.glass))
///
/// `.disabled(true)` draws it as iOS draws a disabled button, without its style, and
/// `.micaLoading(true)` puts a spinner before the label and stops it taking taps.
public struct MicaButtonStyle: ButtonStyle {
    /// What the button is drawn on.
    public enum Kind: Sendable, CaseIterable {
        /// The label alone.
        case ghost
        /// A `$color-fill-active` capsule: what a button is unless it asks.
        case `default`
        /// Liquid Glass, for a button over content: in a bar, on a picture, floating.
        case glass
    }

    /// What the button means.
    public enum Variant: Sendable, CaseIterable {
        case `default`
        /// The one action a screen is for. `$color-primary`, with the label at 600.
        case primary
        /// An action that removes something: a `$color-danger` label.
        case destructive
        /// The destructive action a screen is for: a `$color-danger` fill.
        case destructivePrimary
    }

    /// The height: 36, 44, 50 or 56. `extraLarge` is also as wide as it is given room for.
    public enum Size: Sendable, CaseIterable {
        case small, regular, large, extraLarge
    }

    enum Outline: Sendable {
        case capsule, circle
    }

    var kind: Kind
    var variant: Variant
    var size: Size
    var outline: Outline = .capsule
    /// The size of the label's symbol, where it isn't the one the button's size gives.
    var iconSize: CGFloat?

    public func makeBody(configuration: Configuration) -> some View {
        MicaButtonBody(style: self, configuration: configuration)
    }
}

extension ButtonStyle where Self == MicaButtonStyle {
    /// Mica's button, as a capsule.
    public static func mica(
        _ kind: MicaButtonStyle.Kind = .default,
        variant: MicaButtonStyle.Variant = .default,
        size: MicaButtonStyle.Size = .regular
    ) -> MicaButtonStyle {
        MicaButtonStyle(kind: kind, variant: variant, size: size)
    }

    /// Mica's button for a symbol alone: a circle as tall as a button of its size. Give it a
    /// `Label`, whose title VoiceOver reads.
    public static func micaCircle(
        _ kind: MicaButtonStyle.Kind = .default,
        variant: MicaButtonStyle.Variant = .default,
        size: MicaButtonStyle.Size = .regular
    ) -> MicaButtonStyle {
        MicaButtonStyle(kind: kind, variant: variant, size: size, outline: .circle)
    }
}

extension EnvironmentValues {
    /// Whether the buttons in here are waiting on what they started.
    @Entry public var micaLoading: Bool = false
}

extension View {
    /// Shows Mica's buttons in here as waiting on what they started: a spinner before the
    /// label, the width kept, and no taps taken.
    public func micaLoading(_ loading: Bool) -> some View {
        environment(\.micaLoading, loading)
    }
}

private struct MicaButtonBody: View {
    let style: MicaButtonStyle
    let configuration: ButtonStyle.Configuration
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.micaLoading) private var isLoading
    @Environment(\.micaTheme) private var theme

    private var height: CGFloat {
        switch style.size {
        case .small: MicaControlHeight.sm
        case .regular: MicaControlHeight.regular
        case .large: MicaControlHeight.lg
        case .extraLarge: MicaControlHeight.xl
        }
    }

    private var padding: CGFloat {
        switch style.size {
        case .small: 14
        case .regular: 18
        case .large: 22
        case .extraLarge: 24
        }
    }

    private var iconSize: CGFloat {
        if let size = style.iconSize { return size }
        if style.outline == .circle { return style.size == .small ? 17 : 20 }
        return style.size == .small ? 15 : 17
    }

    private var isProminent: Bool {
        style.variant == .primary || style.variant == .destructivePrimary
    }

    /// The label's colour.
    private var ink: MicaColor {
        guard isEnabled else { return .fillStrong }
        switch (style.kind, style.variant) {
        case (_, .default): return .text
        case (_, .destructive): return .danger
        case (.ghost, .primary): return .primary
        case (.ghost, .destructivePrimary): return .danger
        case (_, .primary): return .onPrimary
        case (_, .destructivePrimary): return .onDanger
        }
    }

    /// The solid colour under the label, where there is one. Glass is not a fill.
    private var fill: MicaColor? {
        guard isEnabled else { return style.kind == .ghost ? nil : .fillActive }
        guard style.kind == .default else { return nil }
        let pressed = configuration.isPressed
        switch style.variant {
        case .default: return .fillActive
        case .primary: return pressed ? .primaryActive : .primary
        case .destructive: return .dangerSurface
        case .destructivePrimary: return pressed ? .dangerActive : .danger
        }
    }

    /// The colour glass is tinted with, where it is.
    private var glassTint: MicaColor? {
        switch style.variant {
        case .primary: .primary
        case .destructivePrimary: .danger
        default: nil
        }
    }

    /// A press dims everything but the two solid prominent buttons, which darken instead, and
    /// glass, which answers a touch itself.
    private var opacity: Double {
        guard configuration.isPressed, isEnabled, style.kind != .glass else { return 1 }
        return style.kind == .default && isProminent ? 1 : 0.8
    }

    var body: some View {
        let circle = style.outline == .circle
        HStack(spacing: 6) {
            if isLoading && !circle {
                MicaButtonSpinner()
            }
            if circle {
                configuration.label.labelStyle(.iconOnly)
            } else {
                configuration.label.labelStyle(MicaButtonLabelStyle(hidesIcon: isLoading))
            }
        }
        .micaText(style.size == .small ? .sm : .md, weight: isProminent ? .semibold : .medium)
        .lineLimit(1)
        .environment(\.micaIconSize, iconSize)
        .foregroundStyle(.mica(ink))
        .padding(.horizontal, circle ? 0 : padding)
        .frame(minWidth: circle ? height : nil, maxWidth: style.size == .extraLarge && !circle ? .infinity : nil, minHeight: height)
        .background {
            if let fill {
                Capsule().fill(.mica(fill))
            }
        }
        .modifier(MicaButtonGlass(isOn: style.kind == .glass && isEnabled, tint: glassTint.map(theme.color)))
        .opacity(opacity)
        // A small button is 36 tall; its target is still 44.
        .contentShape(Capsule().inset(by: min(0, (height - 44) / 2)))
        .allowsHitTesting(!isLoading)
        .animation(.easeOut(duration: 0.12), value: configuration.isPressed)
    }
}

private struct MicaButtonGlass: ViewModifier {
    let isOn: Bool
    let tint: Color?

    func body(content: Content) -> some View {
        if isOn {
            content.glassEffect(.regular.tint(tint).interactive(), in: .capsule)
        } else {
            content
        }
    }
}

private struct MicaButtonLabelStyle: LabelStyle {
    let hidesIcon: Bool

    func makeBody(configuration: Configuration) -> some View {
        HStack(spacing: 6) {
            if !hidesIcon {
                configuration.icon
            }
            configuration.title
        }
    }
}

/// The arc a waiting button shows in place of its symbol, in the label's colour.
private struct MicaButtonSpinner: View {
    @ScaledMetric(relativeTo: .body) private var size: CGFloat = 18
    @State private var isTurning = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        // Three quarters of a circle of radius 9 in a box of 24, stroked 2.5, as the design draws it.
        Circle()
            .trim(from: 0, to: 0.75)
            .stroke(style: StrokeStyle(lineWidth: size * 2.5 / 24, lineCap: .round))
            .padding(size * 3 / 24)
            .frame(width: size, height: size)
            .rotationEffect(.degrees(isTurning ? 270 : -90))
            .animation(reduceMotion ? nil : .linear(duration: 0.8).repeatForever(autoreverses: false), value: isTurning)
            .onAppear { isTurning = true }
            .accessibilityLabel("Loading")
    }
}
