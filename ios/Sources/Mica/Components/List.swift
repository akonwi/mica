import SwiftUI

/// A list of sections. The default uses inset grouped cards; choose `style: .plain`
/// for full-width sections on a continuous surface.
///
/// It is the system's `List`, so swipe, reordering, edit mode, selection and rows that grow
/// with Dynamic Type are the system's. Fill it with `MicaSection`s:
///
///     MicaList {
///         MicaSection("General", footer: "The name and defaults your team sees.") {
///             MicaRow("Fieldwork Studio")
///             MicaRow("Weekly digest", accessory: .upDown) { MicaTrailingText("Every Monday") }
///         }
///     }
public struct MicaList<Content: View>: View {
    let spacing: CGFloat
    let style: MicaSectionStyle?
    @Environment(\.micaSectionStyle) private var inheritedStyle
    let content: Content
    @Environment(\.micaIsOnGlass) private var isOnGlass

    /// - Parameter spacing: The room between one section and the next.
    public init(style: MicaSectionStyle? = nil, spacing: CGFloat = 22, @ViewBuilder content: () -> Content) {
        self.style = style
        self.spacing = spacing
        self.content = content()
    }

    public var body: some View {
        let resolvedStyle = style ?? inheritedStyle
        return List {
            content
        }
        .listStyle(.plain)
        .listSectionSpacing(0)
        .environment(\.defaultMinListRowHeight, 0)
        .environment(\.micaSectionSpacing, spacing)
        .environment(\.micaSectionStyle, resolvedStyle)
        .scrollContentBackground(.hidden)
        .background(isOnGlass ? AnyShapeStyle(.clear) : AnyShapeStyle(.mica(resolvedStyle == .plain ? .surface : .grouped)))
    }
}

extension EnvironmentValues {
    @Entry var micaSuppressRowPressFill = false
    @Entry var micaSectionSpacing: CGFloat = 22
    @Entry var micaSectionStyle: MicaSectionStyle = .insetGrouped
}

/// How a section of a `MicaList` draws its rows.
public enum MicaSectionStyle: Sendable {
    /// A card 16 in from the list's sides: `$ios-cell`, bordered, its corners `$radius-lg`.
    case insetGrouped
    /// Rows from edge to edge on `$color-surface`, with no card: no fill, border or corners,
    /// the header and the footer 16 in (IOSSection, `kind: plain`).
    case plain
}

extension View {
    /// Sets how the sections in here draw their rows. A list can mix the two.
    public func micaSectionStyle(_ style: MicaSectionStyle) -> some View {
        environment(\.micaSectionStyle, style)
    }
}

/// Where a row is in its section's card, which decides its corners, its edges and whether a
/// divider follows it.
enum MicaRowPosition: Sendable {
    case only, first, middle, last

    init(index: Int, count: Int) {
        self = count == 1 ? .only : index == 0 ? .first : index == count - 1 ? .last : .middle
    }

    var isFirst: Bool { self == .first || self == .only }
    var isLast: Bool { self == .last || self == .only }

    /// The card's outline along this row: its corners on the first and the last, or none in
    /// a plain section.
    func shape(_ style: MicaSectionStyle = .insetGrouped) -> UnevenRoundedRectangle {
        let top: CGFloat = isFirst && style == .insetGrouped ? MicaRadius.lg : 0
        let bottom: CGFloat = isLast && style == .insetGrouped ? MicaRadius.lg : 0
        return UnevenRoundedRectangle(topLeadingRadius: top, bottomLeadingRadius: bottom, bottomTrailingRadius: bottom, topTrailingRadius: top, style: .continuous)
    }
}

/// Where the divider under a row starts, from the card's edge. A row says; the section draws.
struct MicaDividerAppearance: PreferenceKey {
    struct Value: Equatable, Sendable {
        var inset: CGFloat? = nil
        var opacity: Double = 1
    }

    static let defaultValue = Value()
    static func reduce(value: inout Value, nextValue: () -> Value) {
        let next = nextValue()
        value.inset = next.inset ?? value.inset
        value.opacity = min(value.opacity, next.opacity)
    }
}

/// A section of a `MicaList`: a header in sentence case, a card of rows, and a footer.
///
/// Each view in it is one row of the card. `MicaRow` and `MicaTextRow` are made for it; any
/// other view is a row too, and pads itself.
public struct MicaSection<Content: View, Footer: View>: View {
    let header: Text?
    let content: Content
    let footer: Footer
    @State private var dividerOpacities: [AnyHashable: Double] = [:]
    @Environment(\.micaSectionSpacing) private var spacing
    @Environment(\.micaSectionStyle) private var style

    /// A section whose footer is a view: an error's line, a note with a link.
    public init(_ header: LocalizedStringKey? = nil, @ViewBuilder content: () -> Content, @ViewBuilder footer: () -> Footer) {
        self.header = header.map { Text($0) }
        self.content = content()
        self.footer = footer()
    }

    /// How far in from the list's sides the rows are.
    private var inset: CGFloat { style == .plain ? 0 : 16 }

    public var body: some View {
        Section {
            if let header {
                header
                    .micaText(.md, weight: .semibold)
                    .foregroundStyle(.mica(.text))
                    .accessibilityAddTraits(.isHeader)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .micaListRow(style == .plain ? EdgeInsets(top: 0, leading: 16, bottom: 4, trailing: 16) : EdgeInsets(top: 0, leading: 32, bottom: 8, trailing: 32))
            }
            Group(subviews: content) { subviews in
                ForEach(Array(subviews.enumerated()), id: \.element.id) { index, subview in
                    let position = MicaRowPosition(index: index, count: subviews.count)
                    let rowID = AnyHashable(subview.id)
                    let nextOpacity = position.isLast ? 1 : dividerOpacities[AnyHashable(subviews[index + 1].id), default: 1]
                    // The section draws everything of the card that depends on where a row is
                    // in it, so a row needs to know nothing: the fill behind it, the divider
                    // under it, and the border over it, which a pressed row's fill stays under.
                    subview
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .onPreferenceChange(MicaDividerAppearance.self) { divider in
                            if divider.opacity == 1 { dividerOpacities.removeValue(forKey: rowID) }
                            else { dividerOpacities[rowID] = divider.opacity }
                        }
                        .onDisappear { dividerOpacities.removeValue(forKey: rowID) }
                        .overlayPreferenceValue(MicaDividerAppearance.self, alignment: .bottom) { divider in
                            if !position.isLast {
                                Rectangle().fill(.mica(.border))
                                    .frame(height: 1)
                                    .padding(.leading, divider.inset ?? 16)
                                    .padding(.trailing, 16)
                                    .opacity(min(divider.opacity, nextOpacity))
                                    .allowsHitTesting(false)
                            }
                        }
                        .clipShape(position.shape(style))
                        .overlay { if style == .insetGrouped { MicaCardBorder(position: position, style: style).allowsHitTesting(false) } }
                        .navigationLinkIndicatorVisibility(.hidden)
                        .listRowInsets(EdgeInsets(top: 0, leading: inset, bottom: 0, trailing: inset))
                        .listRowSeparator(.hidden)
                        .listRowBackground(position.shape(style).fill(.mica(style == .plain ? .surface : .cell)).padding(.horizontal, inset))
                }
            }
            footer
                .micaText(.xs)
                .foregroundStyle(.mica(.textMuted))
                .frame(maxWidth: .infinity, alignment: .leading)
                .micaListRow(style == .plain ? EdgeInsets(top: 4, leading: 16, bottom: 0, trailing: 16) : EdgeInsets(top: 8, leading: 32, bottom: 0, trailing: 32))
            // The room between one section and the next.
            Color.clear.frame(height: spacing).micaListRow(EdgeInsets()).accessibilityHidden(true)
        }
    }
}

extension MicaSection where Footer == Text? {
    /// A section with a header and a footer of plain words, or neither.
    public init(_ header: LocalizedStringKey? = nil, footer: LocalizedStringKey? = nil, @ViewBuilder content: () -> Content) {
        self.header = header.map { Text($0) }
        self.content = content()
        self.footer = footer.map { Text($0) }
    }
}

extension View {
    /// Makes the view a row of a `MicaList` that is not in a card: a line of buttons, a
    /// picture, a card of its own. It is 16 in from the list's sides unless `insets` says
    /// otherwise, and the room under it is its own to give.
    public func micaListRow(_ insets: EdgeInsets = EdgeInsets(top: 0, leading: 16, bottom: 0, trailing: 16)) -> some View {
        listRowInsets(insets)
            .listRowSeparator(.hidden)
            .listRowBackground(Color.clear)
    }
}

/// One row's stretch of its section's border: left and right, the top on the first row and
/// the bottom on the last.
struct MicaCardBorder: View {
    let position: MicaRowPosition
    var style: MicaSectionStyle = .insetGrouped

    var body: some View {
        // The whole card's border, with the ends a row in the middle doesn't have pushed
        // out of sight: and the sides too, in a plain section.
        position.shape(style)
            .strokeBorder(.mica(.border), lineWidth: 1)
            .padding(.top, position.isFirst ? 0 : -MicaRadius.lg - 1)
            .padding(.bottom, position.isLast ? 0 : -MicaRadius.lg - 1)
            .padding(.horizontal, style == .plain ? -1 : 0)
            .clipped()
    }
}

/// A compact message in an empty section. Unlike a row title, it wraps.
public struct MicaSectionEmpty: View {
    private let message: Text

    public init(_ message: LocalizedStringKey) {
        self.message = Text(message)
    }

    public var body: some View {
        message
            .micaText(.md)
            .foregroundStyle(.mica(.textMuted))
            .fixedSize(horizontal: false, vertical: true)
            .padding(.horizontal, 16)
            .padding(.vertical, 10)
            .frame(maxWidth: .infinity, minHeight: MicaMetric.rowHeight, alignment: .leading)
    }
}

/// A row of a list: a label, with a detail under it, a symbol before it, and at its end what
/// it reads or does and a mark of what a tap will do.
///
///     MicaRow("Members", icon: .people, accessory: .chevron) { MicaTrailingText("8") }
///     MicaRow("Sync", detail: "Last synced 2 minutes ago", icon: .cloudCheck, status: .success)
///
/// It is the row's content, not a control: put it in a `Button` or a `NavigationLink` with
/// `.buttonStyle(.micaRow)` to make the row a target.
public struct MicaRow<Trailing: View>: View {
    /// How the symbol before the label is drawn.
    public enum Lead: Sendable {
        /// On a 28-point `$color-fill-active` tile.
        case tile
        /// The glyph alone.
        case icon
    }

    /// The mark at the row's end.
    public enum Accessory: Sendable {
        case none
        /// The row opens something.
        case chevron
        /// The row is the one chosen, in `$color-accent`.
        case check
        /// The row opens a menu of values.
        case upDown
    }

    public enum Variant: Sendable {
        case `default`
        /// A row that is a button: its label at 500, in `$color-text`, not blue.
        case button
        /// A row that removes something: its label in `$color-danger`.
        case danger
        /// A row that is secondary to the ones round it: its label and symbol muted.
        case secondary
    }

    /// What the row reports, which colours its symbol and its tile.
    public enum Status: Sendable {
        case none, success, warn, danger
    }

    let label: Text
    let detail: Text?
    let icon: MicaIcon?
    let lead: Lead
    let accessory: Accessory
    let variant: Variant
    let status: Status
    let trailing: Trailing

    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.micaRowIndent) private var indent
    @Environment(\.micaDisclosureLabel) private var disclosure

    public init(
        _ label: LocalizedStringKey,
        detail: LocalizedStringKey? = nil,
        icon: MicaIcon? = nil,
        lead: Lead = .tile,
        accessory: Accessory = .none,
        variant: Variant = .default,
        status: Status = .none,
        @ViewBuilder trailing: () -> Trailing
    ) {
        self.label = Text(label)
        self.detail = detail.map { Text($0) }
        self.icon = icon
        self.lead = lead
        self.accessory = accessory
        self.variant = variant
        self.status = status
        self.trailing = trailing()
    }

    /// A row whose label and detail are `Text` already: a search result with its match marked.
    public init(
        _ label: Text,
        detail: Text? = nil,
        icon: MicaIcon? = nil,
        lead: Lead = .tile,
        accessory: Accessory = .none,
        variant: Variant = .default,
        status: Status = .none,
        @ViewBuilder trailing: () -> Trailing
    ) {
        self.label = label
        self.detail = detail
        self.icon = icon
        self.lead = lead
        self.accessory = accessory
        self.variant = variant
        self.status = status
        self.trailing = trailing()
    }

    /// A row whose label and detail are text as it is, not a key to look up.
    @_disfavoredOverload
    public init<S: StringProtocol>(
        _ label: S,
        detail: S? = nil,
        icon: MicaIcon? = nil,
        lead: Lead = .tile,
        accessory: Accessory = .none,
        variant: Variant = .default,
        status: Status = .none,
        @ViewBuilder trailing: () -> Trailing
    ) {
        self.label = Text(label)
        self.detail = detail.map { Text($0) }
        self.icon = icon
        self.lead = lead
        self.accessory = accessory
        self.variant = variant
        self.status = status
        self.trailing = trailing()
    }

    private var labelColor: MicaColor {
        switch variant {
        case .default, .button: .text
        case .danger: .danger
        case .secondary: .textMuted
        }
    }

    private var glyphColor: MicaColor {
        switch status {
        case .none: variant == .secondary ? .textMuted : .text
        case .success: .successText
        case .warn: .warnText
        case .danger: .dangerText
        }
    }

    private var tileColor: MicaColor {
        switch status {
        case .none: .fillActive
        case .success: .successSurface
        case .warn: .warnSurface
        case .danger: .dangerSurface
        }
    }

    /// Where the divider under the row starts: where its text does.
    private var dividerInset: CGFloat {
        let text: CGFloat = icon == nil ? 16 : lead == .tile ? 56 : 52
        return text + indent
    }

    public var body: some View {
        HStack(spacing: 12) {
            if let icon {
                MicaIconView(icon, size: 17)
                    .foregroundStyle(.mica(glyphColor))
                    .frame(width: lead == .tile ? 28 : 24, height: 28)
                    .background {
                        if lead == .tile {
                            RoundedRectangle(cornerRadius: MicaRadius.md, style: .continuous).fill(.mica(tileColor))
                        }
                    }
            }
            VStack(alignment: .leading, spacing: 1) {
                label
                    .micaText(.md, weight: disclosure == .open ? .semibold : variant == .button ? .medium : .regular)
                    .foregroundStyle(.mica(labelColor))
                    .lineLimit(1)
                if let detail {
                    detail
                        .micaText(.sm)
                        .foregroundStyle(.mica(.textMuted))
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            HStack(spacing: 6) {
                trailing
            }
            switch accessory {
            case .none: EmptyView()
            case .chevron: MicaIconView(.chevronRight, size: 14).foregroundStyle(.mica(.textMuted))
            case .check: MicaIconView(.check, size: 18).foregroundStyle(.mica(.accent))
            case .upDown: MicaIconView(.chevronUpdown, size: 15).foregroundStyle(.mica(.textMuted))
            }
        }
        // As the label of a disclosure group the row is inside that group's own row, which
        // pads it and says where its hairline starts.
        .padding(.leading, disclosure == nil ? 16 + indent : 0)
        .padding(.trailing, disclosure == nil ? 16 : 0)
        .padding(.vertical, detail == nil ? 0 : 10)
        .frame(minHeight: disclosure == nil ? MicaMetric.rowHeight : nil)
        // A disabled row is at 0.55, and what is in it with it: once, not again for itself.
        .environment(\.micaIsDimmed, !isEnabled)
        .opacity(isEnabled ? 1 : 0.55)
        .preference(key: MicaDividerAppearance.self, value: .init(inset: dividerInset))
    }
}

/// What a row reads at its end: a value, a count. 17, muted, in digits of one width.
public struct MicaTrailingText: View {
    let text: Text

    public init(_ text: LocalizedStringKey) {
        self.text = Text(text)
    }

    @_disfavoredOverload
    public init<S: StringProtocol>(_ text: S) {
        self.text = Text(text)
    }

    public var body: some View {
        text
            .micaText(.md)
            .monospacedDigit()
            .foregroundStyle(.mica(.textMuted))
            .lineLimit(1)
    }
}

/// Makes a `Button` or a `NavigationLink` whose label is a row the whole row: it fills with
/// `$color-fill-active` while pressed.
public struct MicaRowButtonStyle: ButtonStyle {
    public func makeBody(configuration: Configuration) -> some View {
        MicaRowButtonBody(configuration: configuration)
    }
}

extension ButtonStyle where Self == MicaRowButtonStyle {
    /// A row of a `MicaSection` as a target.
    public static var micaRow: MicaRowButtonStyle { MicaRowButtonStyle() }
}

private struct MicaRowButtonBody: View {
    let configuration: ButtonStyle.Configuration
    @Environment(\.micaSuppressRowPressFill) private var suppressPressFill

    var body: some View {
        configuration.label
            .frame(maxWidth: .infinity, alignment: .leading)
            .contentShape(Rectangle())
            .background(configuration.isPressed && !suppressPressFill ? AnyShapeStyle(.mica(.fillActive)) : AnyShapeStyle(.clear))
    }
}

extension MicaRow where Trailing == EmptyView {
    /// A row with nothing at its end but its accessory.
    public init(
        _ label: LocalizedStringKey,
        detail: LocalizedStringKey? = nil,
        icon: MicaIcon? = nil,
        lead: Lead = .tile,
        accessory: Accessory = .none,
        variant: Variant = .default,
        status: Status = .none
    ) {
        self.init(label, detail: detail, icon: icon, lead: lead, accessory: accessory, variant: variant, status: status) { EmptyView() }
    }

    /// A row with nothing at its end but its accessory, whose label is text as it is.
    @_disfavoredOverload
    public init<S: StringProtocol>(
        _ label: S,
        detail: S? = nil,
        icon: MicaIcon? = nil,
        lead: Lead = .tile,
        accessory: Accessory = .none,
        variant: Variant = .default,
        status: Status = .none
    ) {
        self.init(label, detail: detail, icon: icon, lead: lead, accessory: accessory, variant: variant, status: status) { EmptyView() }
    }
}

extension EnvironmentValues {
    /// Whether a view is inside one that is already drawn at 0.55 for being disabled. One
    /// that would draw itself at 0.55 for the same reason doesn't, or it would be at 0.3.
    @Entry var micaIsDimmed: Bool = false
    /// How far in from the card's edge a row starts, past the 16 every row has: 16 for each
    /// disclosure group it is inside.
    @Entry var micaRowIndent: CGFloat = 0
    /// Set for the label of a disclosure group: whether the group is open.
    @Entry var micaDisclosureLabel: MicaDisclosureState?
    /// Whether a `MicaList` is on glass (a sheet, a popover) and so draws no ground of its own.
    @Entry var micaIsOnGlass: Bool = false
}

/// Whether a disclosure group is open, for a row that is its label.
enum MicaDisclosureState: Sendable {
    case closed, open
}
