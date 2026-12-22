import SwiftUI

/// A passing message on glass (Mica, ios/components › IOSToast; ios/compounds › Toast): a
/// 44-high capsule, a 17/500 message, an optional 17/600 action 8 further on, and an optional
/// 16 glyph before it. A warning or an error is tinted with its surface, its words in its text
/// colour; the action stays `$color-text`.
///
/// Put one centred, 12 above the bar or the keyboard, one at a time:
/// `.safeAreaInset(edge: .bottom) { MicaToast("Moved to Archive", action: "Undo") { … } }`.
/// How long it stays is the app's: the board's rules give a neutral toast 4 seconds, 6 with an
/// action, and keep a warning or an error until it is acted on or the cause goes.
public struct MicaToast: View {
    public enum Tone: Sendable {
        case neutral
        case warn
        case danger
    }

    let message: Text
    let glyph: Image?
    let tone: Tone
    let action: Text?
    let perform: (() -> Void)?

    /// - Parameters:
    ///   - glyph: A symbol before the message, such as `Image(systemName: "wifi.slash")`.
    ///   - action: The button's words, and what it does.
    public init(_ message: Text, glyph: Image? = nil, tone: Tone = .neutral, action: Text? = nil, perform: (() -> Void)? = nil) {
        self.message = message
        self.glyph = glyph
        self.tone = tone
        self.action = action
        self.perform = perform
    }

    public init<S: StringProtocol>(_ message: S, glyph: Image? = nil, tone: Tone = .neutral, action: String? = nil, perform: (() -> Void)? = nil) {
        self.init(Text(message), glyph: glyph, tone: tone, action: action.map { Text($0) }, perform: perform)
    }

    @Environment(\.micaTheme) private var theme
    @ScaledMetric(relativeTo: .body) private var height: CGFloat = 44
    @ScaledMetric(relativeTo: .body) private var glyphSize: CGFloat = 16

    public var body: some View {
        HStack(spacing: 8) {
            glyph?
                .font(.system(size: glyphSize))
                .foregroundStyle(tone == .neutral ? .mica(.textMuted) : words)
                .accessibilityHidden(true)
            message
                .micaText(.md, weight: .medium, lineHeight: 20)
                .foregroundStyle(words)
                .lineLimit(1)
                .truncationMode(.tail)
            if let action, let perform {
                Button(action: perform) {
                    action
                        .micaText(.md, weight: .semibold, lineHeight: 20)
                        .foregroundStyle(.mica(.text))
                        .frame(minHeight: height)
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .padding(.leading, 8)
            }
        }
        .padding(.horizontal, 18)
        .frame(minHeight: height)
        .glassEffect(glass, in: .capsule)
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isStaticText)
    }

    private var words: MicaColorStyle {
        switch tone {
        case .neutral: .mica(.text)
        case .warn: .mica(.warnText)
        case .danger: .mica(.dangerText)
        }
    }

    private var glass: Glass {
        switch tone {
        case .neutral: .regular
        case .warn: .regular.tint(theme.color(.warnSurface))
        case .danger: .regular.tint(theme.color(.dangerSurface))
        }
    }
}
