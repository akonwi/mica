import SwiftUI
import UIKit

/// Mica's segmented control: 32 tall, a `$color-fill-active` track and an `$ios-segment-thumb`
/// thumb. The choice shows in the thumb and the label's weight, not in colour.
///
/// It is `UISegmentedControl`, so the sliding thumb, dragging across it, the equal widths and
/// the haptics are the system's.
///
///     MicaSegmentedControl(selection: $range) {
///         MicaSegment("Week", value: Range.week)
///         MicaSegment("Month", value: Range.month)
///     }
public struct MicaSegmentedControl<Value: Hashable>: View {
    @Binding var selection: Value
    let segments: [MicaSegment<Value>]
    @Environment(\.micaTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled

    public init(selection: Binding<Value>, @MicaSegmentBuilder<Value> segments: () -> [MicaSegment<Value>]) {
        _selection = selection
        self.segments = segments()
    }

    public var body: some View {
        MicaUISegmentedControl(selection: $selection, segments: segments, theme: theme, isEnabled: isEnabled)
            .frame(height: 32)
    }
}

/// One choice of a `MicaSegmentedControl`: a word, or a symbol with a name for VoiceOver.
public struct MicaSegment<Value: Hashable> {
    let title: String
    let icon: MicaIcon?
    let value: Value

    public init(_ title: String, value: Value) {
        self.title = title
        self.icon = nil
        self.value = value
    }

    /// A segment that shows a symbol. `title` is what VoiceOver reads.
    public init(_ title: String, icon: MicaIcon, value: Value) {
        self.title = title
        self.icon = icon
        self.value = value
    }
}

@resultBuilder
public enum MicaSegmentBuilder<Value: Hashable> {
    public static func buildBlock(_ segments: MicaSegment<Value>...) -> [MicaSegment<Value>] { segments }
    public static func buildArray(_ segments: [[MicaSegment<Value>]]) -> [MicaSegment<Value>] { segments.flatMap { $0 } }
    public static func buildExpression(_ segment: MicaSegment<Value>) -> [MicaSegment<Value>] { [segment] }
    public static func buildBlock(_ segments: [MicaSegment<Value>]...) -> [MicaSegment<Value>] { segments.flatMap { $0 } }
}

private struct MicaUISegmentedControl<Value: Hashable>: UIViewRepresentable {
    @Binding var selection: Value
    let segments: [MicaSegment<Value>]
    let theme: MicaTheme
    let isEnabled: Bool

    func makeUIView(context: Context) -> UISegmentedControl {
        let view = MicaSegmentedControlView()
        view.addTarget(context.coordinator, action: #selector(Coordinator.changed(_:)), for: .valueChanged)
        view.setContentHuggingPriority(.defaultLow, for: .horizontal)
        return view
    }

    func updateUIView(_ view: UISegmentedControl, context: Context) {
        context.coordinator.parent = self
        let titles = segments.map(\.title)
        if context.coordinator.titles != titles {
            context.coordinator.titles = titles
            view.removeAllSegments()
            for (index, segment) in segments.enumerated() {
                if let icon = segment.icon, let image = UIImage(named: icon.name, in: .module, with: nil) {
                    let sized = UIGraphicsImageRenderer(size: CGSize(width: 17, height: 17)).image { _ in
                        image.draw(in: CGRect(x: 0, y: 0, width: 17, height: 17))
                    }.withRenderingMode(.alwaysTemplate)
                    sized.accessibilityLabel = segment.title
                    view.insertSegment(with: sized, at: index, animated: false)
                } else {
                    view.insertSegment(withTitle: segment.title, at: index, animated: false)
                }
            }
        }
        view.selectedSegmentIndex = segments.firstIndex { $0.value == selection } ?? UISegmentedControl.noSegment
        view.isEnabled = isEnabled
        view.backgroundColor = theme.uiColor(.fillActive)
        view.selectedSegmentTintColor = theme.uiColor(.segmentThumb)
        view.tintColor = theme.uiColor(.text)
        let metrics = UIFontMetrics(forTextStyle: .subheadline)
        let size = MicaTextSize.sm
        view.setTitleTextAttributes([
            .font: metrics.scaledFont(for: .systemFont(ofSize: size, weight: .regular)),
            .foregroundColor: theme.uiColor(.text),
        ], for: .normal)
        view.setTitleTextAttributes([
            .font: metrics.scaledFont(for: .systemFont(ofSize: size, weight: .semibold)),
            .foregroundColor: theme.uiColor(.text),
        ], for: .selected)
    }

    func makeCoordinator() -> Coordinator {
        Coordinator(parent: self)
    }

    @MainActor final class Coordinator: NSObject {
        var parent: MicaUISegmentedControl
        var titles: [String] = []

        init(parent: MicaUISegmentedControl) {
            self.parent = parent
        }

        @objc func changed(_ sender: UISegmentedControl) {
            guard parent.segments.indices.contains(sender.selectedSegmentIndex) else { return }
            parent.selection = parent.segments[sender.selectedSegmentIndex].value
        }
    }
}

/// The system's segmented control without the system's track, so that the track is the
/// background colour it is given and no darker.
private final class MicaSegmentedControlView: UISegmentedControl {
    override func layoutSubviews() {
        super.layoutSubviews()
        // The track is drawn by the image views that are the control's own subviews, one
        // behind each segment, in a translucent grey over whatever is behind them. The
        // thumb and the labels are in plain views beside them.
        for view in subviews where view is UIImageView {
            view.isHidden = true
        }
    }
}

/// A colour to pick from a palette: one of the design's roles, which holds in every theme.
public enum MicaSwatch: String, Sendable, CaseIterable, Identifiable {
    case accent, success, warn, danger, neutral

    public var id: String { rawValue }

    /// The token the swatch is filled with.
    public var color: MicaColor {
        switch self {
        case .accent: .accent
        case .success: .success
        case .warn: .warn
        case .danger: .danger
        case .neutral: .fillStrong
        }
    }

    var name: LocalizedStringKey {
        switch self {
        case .accent: "Blue"
        case .success: "Green"
        case .warn: "Orange"
        case .danger: "Red"
        case .neutral: "Grey"
        }
    }
}

/// A palette picker: a row of swatches, the chosen one ringed in `$color-text`.
public struct MicaSwatchPicker: View {
    @Binding var selection: MicaSwatch
    let swatches: [MicaSwatch]

    public init(selection: Binding<MicaSwatch>, swatches: [MicaSwatch] = MicaSwatch.allCases) {
        _selection = selection
        self.swatches = swatches
    }

    public var body: some View {
        HStack(spacing: 12) {
            ForEach(swatches) { swatch in
                Button {
                    selection = swatch
                } label: {
                    Circle()
                        .fill(.mica(swatch.color))
                        .frame(width: 26, height: 26)
                        .frame(width: 34, height: 34)
                        .overlay {
                            Circle().strokeBorder(.mica(.text), lineWidth: 2).opacity(selection == swatch ? 1 : 0)
                        }
                        .contentShape(Circle())
                }
                .buttonStyle(.plain)
                .accessibilityLabel(swatch.name)
                .accessibilityAddTraits(selection == swatch ? .isSelected : [])
            }
        }
        .sensoryFeedback(.selection, trigger: selection)
    }
}

/// The page dots of a paging view: the current one `$color-text`, the rest `$color-fill-strong`.
///
/// It is `UIPageControl`, so scrubbing along the dots and the shrinking of a long set are the
/// system's. Put it under a `TabView` with `.tabViewStyle(.page(indexDisplayMode: .never))`.
public struct MicaPageControl: View {
    @Binding var page: Int
    let count: Int
    @Environment(\.micaTheme) private var theme

    public init(page: Binding<Int>, count: Int) {
        _page = page
        self.count = count
    }

    public var body: some View {
        MicaUIPageControl(page: $page, count: count, theme: theme).fixedSize()
    }
}

private struct MicaUIPageControl: UIViewRepresentable {
    @Binding var page: Int
    let count: Int
    let theme: MicaTheme

    func makeUIView(context: Context) -> UIPageControl {
        let view = UIPageControl()
        view.addTarget(context.coordinator, action: #selector(Coordinator.changed(_:)), for: .valueChanged)
        return view
    }

    func updateUIView(_ view: UIPageControl, context: Context) {
        context.coordinator.page = $page
        view.numberOfPages = count
        view.currentPage = page
        view.currentPageIndicatorTintColor = theme.uiColor(.text)
        view.pageIndicatorTintColor = theme.uiColor(.fillStrong)
    }

    func makeCoordinator() -> Coordinator {
        Coordinator(page: $page)
    }

    @MainActor final class Coordinator: NSObject {
        var page: Binding<Int>

        init(page: Binding<Int>) {
            self.page = page
        }

        @objc func changed(_ sender: UIPageControl) {
            page.wrappedValue = sender.currentPage
        }
    }
}

/// A row that picks one of a few values from a menu: the label, then the chosen value muted
/// with the up-and-down mark. The menu is the system's, from the whole row.
///
///     MicaPickerRow("Status", selection: $status) {
///         ForEach(Status.allCases) { Text($0.name).tag($0) }
///     } value: {
///         Text(status.name)
///     }
public struct MicaPickerRow<Selection: Hashable, Options: View>: View {
    let label: Text
    @Binding var selection: Selection
    let options: Options
    let value: Text

    public init(_ label: LocalizedStringKey, selection: Binding<Selection>, @ViewBuilder options: () -> Options, value: () -> Text) {
        self.label = Text(label)
        _selection = selection
        self.options = options()
        self.value = value()
    }

    public var body: some View {
        Menu {
            Picker(selection: $selection) {
                options
            } label: {
                label
            }
        } label: {
            HStack(spacing: 12) {
                label
                    .micaText(.md)
                    .foregroundStyle(.mica(.text))
                    .frame(maxWidth: .infinity, alignment: .leading)
                value
                    .micaText(.md)
                    .foregroundStyle(.mica(.textMuted))
                MicaIconView(.chevronUpdown, size: 15)
                    .foregroundStyle(.mica(.textMuted))
            }
            .lineLimit(1)
            .padding(.horizontal, 16)
            .frame(minHeight: MicaMetric.rowHeight)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityElement(children: .combine)
    }
}
