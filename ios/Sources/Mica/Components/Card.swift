import SwiftUI

/// Mica's card, as a `GroupBox`: `$ios-cell` with a 1-point `$color-border` and `$radius-lg`
/// corners, padded 16, under a label of 15/600 with its symbol.
///
///     GroupBox { MicaStat("12", label: "Active") } label: { Label("Projects", mica: .folder) }
///         .groupBoxStyle(.mica)
public struct MicaGroupBoxStyle: GroupBoxStyle {
    public func makeBody(configuration: Configuration) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            configuration.label
                .labelStyle(MicaCardLabelStyle())
                .micaText(.sm, weight: .semibold)
                .foregroundStyle(.mica(.text))
                .environment(\.micaIconSize, 15)
            configuration.content
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(16)
        .micaCard()
    }
}

private struct MicaCardLabelStyle: LabelStyle {
    func makeBody(configuration: Configuration) -> some View {
        HStack(spacing: 6) {
            configuration.icon
            configuration.title
        }
    }
}

extension GroupBoxStyle where Self == MicaGroupBoxStyle {
    /// Mica's card.
    public static var mica: MicaGroupBoxStyle { MicaGroupBoxStyle() }
}

extension View {
    /// Draws the view on a card: `$ios-cell`, a 1-point `$color-border`, `$radius-lg` corners.
    /// A card is never glass.
    public func micaCard() -> some View {
        let shape = RoundedRectangle(cornerRadius: MicaRadius.lg, style: .continuous)
        return background(.mica(.cell), in: shape)
            .overlay { shape.strokeBorder(.mica(.border), lineWidth: 1) }
    }
}

/// A figure over what it counts: 28/700 over 13 muted.
public struct MicaStat: View {
    let value: Text
    let label: Text

    public init(_ value: LocalizedStringKey, label: LocalizedStringKey) {
        self.value = Text(value)
        self.label = Text(label)
    }

    @_disfavoredOverload
    public init<S: StringProtocol>(_ value: S, label: S) {
        self.value = Text(value)
        self.label = Text(label)
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            value
                .font(MicaText.xl.font(.bold))
                .tracking(MicaTextSize.xl * -0.04)
                .monospacedDigit()
                .foregroundStyle(.mica(.text))
            label
                .micaText(.xs)
                .foregroundStyle(.mica(.textMuted))
        }
        .accessibilityElement(children: .combine)
    }
}

/// A bar that stands where text will be while it loads.
public struct MicaSkeleton: View {
    let width: CGFloat?
    let height: CGFloat

    /// - Parameter width: Its width, or nil to take what it is given.
    public init(width: CGFloat? = 120, height: CGFloat = 12) {
        self.width = width
        self.height = height
    }

    public var body: some View {
        Capsule()
            .fill(.mica(.fillActive))
            .frame(width: width, height: height)
            .frame(maxWidth: width == nil ? .infinity : nil)
            .accessibilityHidden(true)
    }
}

/// What a screen shows when it has nothing to show: a symbol, a title, a line of help and at
/// most one action. It is `ContentUnavailableView`, so it centres and spaces itself as the
/// system's does.
public struct MicaEmptyState<Actions: View>: View {
    let icon: MicaIcon
    let title: Text
    let message: Text?
    let actions: Actions

    public init(_ title: LocalizedStringKey, message: LocalizedStringKey? = nil, icon: MicaIcon, @ViewBuilder actions: () -> Actions) {
        self.icon = icon
        self.title = Text(title)
        self.message = message.map { Text($0) }
        self.actions = actions()
    }

    public var body: some View {
        ContentUnavailableView {
            VStack(spacing: 16) {
                MicaIconView(icon, size: 48)
                    .foregroundStyle(.mica(.textMuted))
                title
                    .font(MicaText.lg.font(.semibold))
                    .tracking(MicaTextSize.lg * -0.02)
                    .foregroundStyle(.mica(.text))
            }
        } description: {
            message?
                .micaText(.sm)
                .foregroundStyle(.mica(.textMuted))
        } actions: {
            actions
        }
    }
}

extension MicaEmptyState where Actions == EmptyView {
    /// An empty state with nothing to do about it.
    public init(_ title: LocalizedStringKey, message: LocalizedStringKey? = nil, icon: MicaIcon) {
        self.init(title, message: message, icon: icon) { EmptyView() }
    }
}
