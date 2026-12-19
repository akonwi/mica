import SwiftUI

/// A text size of the design. Each is one of Dynamic Type's styles, so it is the design's
/// size at the default setting and grows and shrinks with the person's.
public enum MicaText: Sendable, CaseIterable {
    /// 34, `$ios-text-large-title`: a screen's large title.
    case largeTitle
    /// 28, `$text-xl`: a figure, a title.
    case xl
    /// 20, `$text-lg`: the title of an empty state.
    case lg
    /// 17, `$text-md`: a row's label, a button, body text.
    case md
    /// 15, `$text-sm`: a row's detail, a small button, a label over a field.
    case sm
    /// 13, `$text-xs`: a footer, an error, a count.
    case xs
    /// 11, `$text-2xs`: the label under a swipe action's glyph.
    case xxs

    var style: Font.TextStyle {
        switch self {
        case .largeTitle: .largeTitle
        case .xl: .title
        case .lg: .title3
        case .md: .body
        case .sm: .subheadline
        case .xs: .footnote
        case .xxs: .caption2
        }
    }

    /// The size at the default Dynamic Type setting.
    public var size: CGFloat {
        switch self {
        case .largeTitle: MicaTextSize.largeTitle
        case .xl: MicaTextSize.xl
        case .lg: MicaTextSize.lg
        case .md: MicaTextSize.md
        case .sm: MicaTextSize.sm
        case .xs: MicaTextSize.xs
        case .xxs: MicaTextSize.xxs
        }
    }

    /// The design's letter spacing as a fraction of the size: tight on the two largest.
    var trackingFraction: CGFloat {
        switch self {
        case .largeTitle: -0.03
        case .xl: -0.02
        default: 0
        }
    }

    /// The system's font at this size.
    public func font(_ weight: Font.Weight = .regular) -> Font {
        .system(style, weight: weight)
    }
}

extension View {
    /// Sets text in one of the design's sizes, with the tracking the design gives that size.
    public func micaText(_ text: MicaText, weight: Font.Weight = .regular) -> some View {
        modifier(MicaTextModifier(text: text, weight: weight))
    }
}

private struct MicaTextModifier: ViewModifier {
    let text: MicaText
    let weight: Font.Weight
    @ScaledMetric private var size: CGFloat

    init(text: MicaText, weight: Font.Weight) {
        self.text = text
        self.weight = weight
        _size = ScaledMetric(wrappedValue: text.size, relativeTo: text.style)
    }

    func body(content: Content) -> some View {
        content.font(text.font(weight)).tracking(size * text.trackingFraction)
    }
}
