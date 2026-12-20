import SwiftUI
import TipKit

/// A tip as the design draws it: the symbol in `$color-text` at 24, a 15/600 title over a
/// 15 muted message, the action a 15/600 text button, and a ✕ at the corner.
///
/// In the content it is a card like a section: `TipView(tip).micaTip()`. From a control it
/// is the same on the system's glass, with its arrow:
/// `.popoverTip(tip).tipViewStyle(.micaPopover)`.
///
/// Which tips show, how often, and what the ✕ does are TipKit's.
public struct MicaTipViewStyle: TipViewStyle {
    var isPopover = false

    public func makeBody(configuration: Configuration) -> some View {
        MicaTipBody(configuration: configuration, isPopover: isPopover)
    }
}

extension TipViewStyle where Self == MicaTipViewStyle {
    /// Mica's tip, for `TipView`. `.micaTip()` sets it, and takes away the background and
    /// the corners a `TipView` puts round any style's, which cut the card's off.
    public static var mica: MicaTipViewStyle { MicaTipViewStyle() }

    /// Mica's tip on the system's glass, for `popoverTip`: about 300 wide, with no card.
    public static var micaPopover: MicaTipViewStyle { MicaTipViewStyle(isPopover: true) }
}

extension View {
    /// Draws the `TipView`s in here as Mica's cards: `.tipViewStyle(.mica)`, without the
    /// background and the corners a `TipView` puts round any style's, which cut the card's
    /// corners and its border off.
    public func micaTip() -> some View {
        tipViewStyle(.mica)
            .tipBackground(Color.clear)
            .tipCornerRadius(MicaRadius.lg)
    }
}

private struct MicaTipBody: View {
    let configuration: TipViewStyle.Configuration
    let isPopover: Bool
    @ScaledMetric(relativeTo: .subheadline) private var glyph: CGFloat = 24

    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            configuration.image?
                .resizable()
                .renderingMode(.template)
                .frame(width: glyph, height: glyph)
                .foregroundStyle(.mica(.text))
                .accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 2) {
                configuration.title?
                    .micaText(.sm, weight: .semibold)
                    .foregroundStyle(.mica(.text))
                configuration.message?
                    .micaText(.sm)
                    .foregroundStyle(.mica(.textMuted))
                ForEach(configuration.actions) { action in
                    Button(action: action.handler) {
                        action.label()
                            .micaText(.sm, weight: .semibold)
                            .foregroundStyle(.mica(.text))
                    }
                    .buttonStyle(.plain)
                    .padding(.top, 6)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(EdgeInsets(top: 16, leading: 16, bottom: 16, trailing: 40))
        .overlay(alignment: .topTrailing) {
            Button {
                configuration.tip.invalidate(reason: .tipClosed)
            } label: {
                MicaIconView(.xmark, size: 14)
                    .foregroundStyle(.mica(.textMuted))
                    .frame(width: 44, height: 44)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Close")
            // The ✕ is 16 from the top and the side; its target is 44.
            .padding(1)
        }
        .frame(width: isPopover ? 300 : nil)
        .modifier(MicaTipCard(isCard: !isPopover))
    }
}

private struct MicaTipCard: ViewModifier {
    let isCard: Bool

    func body(content: Content) -> some View {
        if isCard {
            content.micaCard()
        } else {
            content
        }
    }
}
