import SwiftUI
import UIKit

/// Mica's switch: the system's, in Mica's colours and at the design's 64×28. On, a
/// `$color-primary` track; off, an `$ios-switch-off` one; the thumb `$color-surface` in both.
/// Disabled, the thumb is `$color-fill-strong` and the whole switch is at 0.55.
///
/// It is `UISwitch`, so the drag, the thumb's stretch, the haptic and VoiceOver are the
/// system's. It has no label of its own: put it at the end of a `MicaRow`, or use a `Toggle`
/// with `.toggleStyle(.mica)` for a label beside it.
public struct MicaSwitch: View {
    @Binding var isOn: Bool
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.micaTheme) private var theme
    @Environment(\.micaIsDimmed) private var isDimmed

    /// The switch's size in the design.
    static let size = CGSize(width: 64, height: 28)

    public init(isOn: Binding<Bool>) {
        _isOn = isOn
    }

    public var body: some View {
        let stretch = SystemSwitch.stretch(to: Self.size)
        MicaUISwitch(isOn: $isOn, theme: theme, isEnabled: isEnabled)
            .fixedSize()
            .scaleEffect(x: stretch.width, y: stretch.height)
            .frame(width: SystemSwitch.size.width * stretch.width, height: SystemSwitch.size.height * stretch.height)
            // The off track has no colour of its own to set. The system draws it as a veil
            // over what is behind the switch, so what is behind is the colour that, under
            // the veil, comes to `$ios-switch-off`.
            .background(Color(uiColor: SystemSwitch.behindOffTrack(theme.uiColor(.switchOff))), in: Capsule())
            // One picture, so that 0.55 of it is 0.55 of the switch, not of each of its
            // layers over the others.
            .compositingGroup()
            .opacity(isEnabled || isDimmed ? 1 : 0.55)
    }
}

/// What the system's switch is before Mica colours it, read from one that is never shown.
@MainActor private enum SystemSwitch {
    private static let probe: UISwitch = {
        let view = UISwitch()
        view.layoutIfNeeded()
        return view
    }()

    /// Its size, which it keeps whatever frame it is given: 63×28 on iOS 26.
    static let size = probe.bounds.size

    /// The colour of its off track: translucent, and different in light, in dark and with
    /// Increase Contrast on. Nil if the switch has no view the size of its track with a
    /// translucent background, which is a switch built another way than iOS 26's.
    private static let veil: UIColor? = translucentTrack(in: probe)

    private static func translucentTrack(in view: UIView) -> UIColor? {
        for child in view.subviews {
            if child.bounds.size == size, let color = child.backgroundColor, (0.01..<1).contains(color.cgColor.alpha) {
                return color
            }
            if let found = translucentTrack(in: child) { return found }
        }
        return nil
    }

    /// How far to stretch the switch to make it a size. The design's is a point wider than
    /// iOS 26's. One, for a switch more than a tenth off: that is another switch than the
    /// design was drawn from, and stretching it would bend it.
    static func stretch(to wanted: CGSize) -> CGSize {
        guard size.width > 0, size.height > 0 else { return CGSize(width: 1, height: 1) }
        let stretch = CGSize(width: wanted.width / size.width, height: wanted.height / size.height)
        let near = 0.9...1.1
        return near.contains(stretch.width) && near.contains(stretch.height) ? stretch : CGSize(width: 1, height: 1)
    }

    /// The colour to put behind the switch for its off track to come to `wanted`: the one
    /// that, with the veil over it, is `wanted`. Where no colour is dark or light enough
    /// to be, the nearest.
    static func behindOffTrack(_ wanted: UIColor) -> UIColor {
        guard let veil else { return wanted }
        return UIColor { traits in
            let (want, over) = (components(wanted.resolvedColor(with: traits)), components(veil.resolvedColor(with: traits)))
            let alpha = over[3]
            guard alpha < 1 else { return wanted.resolvedColor(with: traits) }
            let behind = (0..<3).map { min(max((want[$0] - alpha * over[$0]) / (1 - alpha), 0), 1) }
            return UIColor(red: behind[0], green: behind[1], blue: behind[2], alpha: 1)
        }
    }

    private static func components(_ color: UIColor) -> [CGFloat] {
        var (red, green, blue, alpha): (CGFloat, CGFloat, CGFloat, CGFloat) = (0, 0, 0, 0)
        color.getRed(&red, green: &green, blue: &blue, alpha: &alpha)
        return [red, green, blue, alpha]
    }
}

/// The system's switch, which looks enabled when it isn't. Disabled, the system fades it to
/// half, and the design has it at 0.55, which `MicaSwitch` does. So the system's is never
/// told it is disabled, by this or by SwiftUI, which tells every control in a disabled
/// view: it is deaf to touches, and says it is disabled to whoever asks.
private final class MicaSwitchControl: UISwitch {
    private var isDimmed = false

    override var isEnabled: Bool {
        get { super.isEnabled }
        set {
            isDimmed = !newValue
            isUserInteractionEnabled = newValue
        }
    }

    override var accessibilityTraits: UIAccessibilityTraits {
        get { isDimmed ? super.accessibilityTraits.union(.notEnabled) : super.accessibilityTraits }
        set { super.accessibilityTraits = newValue }
    }
}

private struct MicaUISwitch: UIViewRepresentable {
    @Binding var isOn: Bool
    let theme: MicaTheme
    let isEnabled: Bool

    func makeUIView(context: Context) -> MicaSwitchControl {
        let view = MicaSwitchControl()
        view.addTarget(context.coordinator, action: #selector(Coordinator.changed(_:)), for: .valueChanged)
        return view
    }

    func updateUIView(_ view: MicaSwitchControl, context: Context) {
        context.coordinator.isOn = $isOn
        if view.isOn != isOn {
            view.setOn(isOn, animated: !context.transaction.disablesAnimations && context.coordinator.hasAppeared)
        }
        context.coordinator.hasAppeared = true
        // Only when they change. This runs as the value does, a moment into the thumb's
        // animation after a tap, and setting these then, even to what they are, breaks it:
        // the glass is cut to pieces and the thumb jumps to the end.
        let look = Look(theme: theme, isEnabled: isEnabled)
        if context.coordinator.look != look {
            context.coordinator.look = look
            view.isEnabled = isEnabled
            view.onTintColor = theme.uiColor(.primary)
            view.thumbTintColor = theme.uiColor(isEnabled ? .surface : .fillStrong)
        }
    }

    /// The switch's own size, which it keeps whatever frame it is given. SwiftUI asks for
    /// less otherwise, and the switch hangs out of its frame at the trailing end.
    func sizeThatFits(_ proposal: ProposedViewSize, uiView: MicaSwitchControl, context: Context) -> CGSize? {
        uiView.bounds.size
    }

    /// What the switch's colours come from, to set them only when it changes.
    struct Look: Equatable {
        let theme: MicaTheme
        let isEnabled: Bool
    }

    func makeCoordinator() -> Coordinator {
        Coordinator(isOn: $isOn)
    }

    @MainActor final class Coordinator: NSObject {
        var isOn: Binding<Bool>
        var hasAppeared = false
        var look: Look?

        init(isOn: Binding<Bool>) {
            self.isOn = isOn
        }

        @objc func changed(_ sender: UISwitch) {
            isOn.wrappedValue = sender.isOn
        }
    }
}

/// A toggle as its label with Mica's switch at the end.
public struct MicaSwitchToggleStyle: ToggleStyle {
    public func makeBody(configuration: Configuration) -> some View {
        HStack(spacing: 12) {
            configuration.label
                .micaText(.md)
                .foregroundStyle(.mica(.text))
                .frame(maxWidth: .infinity, alignment: .leading)
            MicaSwitch(isOn: configuration.$isOn)
        }
    }
}

/// A toggle as a button: glass when off, a `$color-primary` capsule when on.
///
///     Toggle(isOn: $pinned) { Label("Pinned", mica: pinned ? .pinFill : .pin) }
///         .toggleStyle(.micaButton)
public struct MicaButtonToggleStyle: ToggleStyle {
    public func makeBody(configuration: Configuration) -> some View {
        Button {
            configuration.isOn.toggle()
        } label: {
            configuration.label
        }
        .buttonStyle(.mica(configuration.isOn ? .default : .glass, variant: configuration.isOn ? .primary : .default, size: .small))
        .environment(\.micaIconSize, 16)
        .sensoryFeedback(.selection, trigger: configuration.isOn)
        .accessibilityAddTraits(configuration.isOn ? .isSelected : [])
    }
}

extension ToggleStyle where Self == MicaSwitchToggleStyle {
    /// The label, then Mica's switch.
    public static var mica: MicaSwitchToggleStyle { MicaSwitchToggleStyle() }
}

extension ToggleStyle where Self == MicaButtonToggleStyle {
    /// A capsule button that is filled while on.
    public static var micaButton: MicaButtonToggleStyle { MicaButtonToggleStyle() }
}
