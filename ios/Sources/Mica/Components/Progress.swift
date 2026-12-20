import SwiftUI

/// Mica's progress bar: a 4-point `$color-fill-active` track filled with `$color-primary`,
/// under a label and the value where the `ProgressView` has them.
///
///     ProgressView(value: 8, total: 12) { Text("8 of 12 tasks") } currentValueLabel: { Text("67%") }
///         .progressViewStyle(.mica)
public struct MicaProgressViewStyle: ProgressViewStyle {
    public func makeBody(configuration: Configuration) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            if configuration.label != nil || configuration.currentValueLabel != nil {
                HStack(alignment: .firstTextBaseline) {
                    configuration.label?
                        .micaText(.sm)
                        .foregroundStyle(.mica(.text))
                        .frame(maxWidth: .infinity, alignment: .leading)
                    configuration.currentValueLabel?
                        .micaText(.xs)
                        .monospacedDigit()
                        .foregroundStyle(.mica(.textMuted))
                }
            }
            Capsule()
                .fill(.mica(.fillActive))
                .frame(height: 4)
                .overlay(alignment: .leading) {
                    GeometryReader { proxy in
                        Capsule()
                            .fill(.mica(.primary))
                            .frame(width: proxy.size.width * (configuration.fractionCompleted ?? 0))
                            .animation(.easeOut(duration: 0.25), value: configuration.fractionCompleted)
                    }
                }
                .clipShape(.capsule)
        }
    }
}

extension ProgressViewStyle where Self == MicaProgressViewStyle {
    /// Mica's bar, for progress that has a value.
    public static var mica: MicaProgressViewStyle { MicaProgressViewStyle() }
}

/// The system's spinner in `$color-text-muted`, with no words: what the design shows wherever
/// something is waited on.
public struct MicaSpinner: View {
    let size: ControlSize
    @Environment(\.micaTheme) private var theme

    /// - Parameter size: `.regular` is 20 points, `.large` 32.
    public init(size: ControlSize = .regular) {
        self.size = size
    }

    public var body: some View {
        ProgressView()
            .controlSize(size)
            .tint(theme.color(.textMuted))
    }
}

/// Mica's circular gauge: a `$color-primary` arc on a `$color-fill-active` ring, 56 points
/// across, with the value in the middle over the label.
///
///     Gauge(value: 8, in: 0...12) { Text("Tasks") } currentValueLabel: { Text("8") }
///         .gaugeStyle(.micaCircular)
public struct MicaCircularGaugeStyle: GaugeStyle {
    public func makeBody(configuration: Configuration) -> some View {
        MicaCircularGauge(configuration: configuration)
    }
}

private struct MicaCircularGauge: View {
    let configuration: GaugeStyleConfiguration
    @ScaledMetric(relativeTo: .body) private var size: CGFloat = 56

    var body: some View {
        // The design draws a ring of radius 21, stroked 4.5, in a box of 48.
        let stroke = size * 4.5 / 48
        ZStack {
            Circle().stroke(.mica(.fillActive), lineWidth: stroke)
            Circle()
                .trim(from: 0, to: configuration.value)
                .stroke(.mica(.primary), style: StrokeStyle(lineWidth: stroke, lineCap: .round))
                .rotationEffect(.degrees(-90))
        }
        .padding(size * 3 / 48)
        .frame(width: size, height: size)
        .overlay {
            VStack(spacing: 0) {
                // Each on a line shorter than its font's own, which a frame alone would
                // shrink the text to fit.
                configuration.currentValueLabel?
                    .font(.system(size: size * 17 / 56, weight: .semibold))
                    .micaLine(size: size * 17 / 56, height: size * 18 / 56)
                    .monospacedDigit()
                    .foregroundStyle(.mica(.text))
                configuration.label
                    .font(.system(size: size * 9 / 56, weight: .medium))
                    .micaLine(size: size * 9 / 56, height: size * 10 / 56)
                    .foregroundStyle(.mica(.textMuted))
            }
            .lineLimit(1)
            .minimumScaleFactor(0.7)
            .padding(.horizontal, stroke * 2)
        }
    }
}

/// Mica's linear gauge: the bar of `MicaProgressViewStyle` under the label and the value.
public struct MicaLinearGaugeStyle: GaugeStyle {
    public func makeBody(configuration: Configuration) -> some View {
        ProgressView(value: configuration.value) {
            configuration.label
        } currentValueLabel: {
            configuration.currentValueLabel
        }
        .progressViewStyle(.mica)
    }
}

extension GaugeStyle where Self == MicaCircularGaugeStyle {
    /// Mica's ring, for a widget or a row of figures.
    public static var micaCircular: MicaCircularGaugeStyle { MicaCircularGaugeStyle() }
}

extension GaugeStyle where Self == MicaLinearGaugeStyle {
    /// Mica's bar, for a capacity.
    public static var micaLinear: MicaLinearGaugeStyle { MicaLinearGaugeStyle() }
}

extension View {
    /// Tints the system's controls in here with one of the design's colours: a `Slider`'s
    /// filled track takes `.primary`, a `DatePicker`'s chosen day `.accent`.
    public func micaTint(_ color: MicaColor) -> some View {
        modifier(MicaTint(color: color))
    }
}

private struct MicaTint: ViewModifier {
    let color: MicaColor
    @Environment(\.micaTheme) private var theme

    func body(content: Content) -> some View {
        content.tint(theme.color(color))
    }
}
