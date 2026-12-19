import SwiftUI
import UIKit

/// Mica's switch: the system's, in Mica's colours. On, a `$color-primary` track; off, an
/// `$ios-switch-off` one; the thumb `$color-surface` in both.
///
/// It is `UISwitch`, so the drag, the thumb's stretch, the haptic and VoiceOver are the
/// system's. It has no label of its own: put it at the end of a `MicaRow`, or use a `Toggle`
/// with `.toggleStyle(.mica)` for a label beside it.
public struct MicaSwitch: View {
    @Binding var isOn: Bool
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.micaTheme) private var theme

    public init(isOn: Binding<Bool>) {
        _isOn = isOn
    }

    public var body: some View {
        MicaUISwitch(isOn: $isOn, theme: theme, isEnabled: isEnabled)
            .fixedSize()
            // The off track has no colour of its own to set: it is clear, so what is behind
            // it is its colour.
            .background(.mica(.switchOff), in: Capsule(style: .continuous))
            .opacity(isEnabled ? 1 : 0.55)
    }
}

private struct MicaUISwitch: UIViewRepresentable {
    @Binding var isOn: Bool
    let theme: MicaTheme
    let isEnabled: Bool

    func makeUIView(context: Context) -> UISwitch {
        let view = UISwitch()
        view.addTarget(context.coordinator, action: #selector(Coordinator.changed(_:)), for: .valueChanged)
        return view
    }

    func updateUIView(_ view: UISwitch, context: Context) {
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
    func sizeThatFits(_ proposal: ProposedViewSize, uiView: UISwitch, context: Context) -> CGSize? {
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
