import SwiftUI
import UIKit

/// An action revealed behind a row. A full swipe invokes the same handler as tapping the action.
public struct MicaSwipeAction {
    let title: LocalizedStringKey
    let icon: MicaIcon
    let color: MicaColor
    let allowsFullSwipe: Bool
    let perform: () -> Void
    /// A menu the action opens in place of acting, such as Later's times.
    let menu: AnyView?

    public init(_ title: LocalizedStringKey, icon: MicaIcon, color: MicaColor = .text, allowsFullSwipe: Bool = true, perform: @escaping () -> Void) {
        self.title = title
        self.icon = icon
        self.color = color
        self.allowsFullSwipe = allowsFullSwipe
        self.perform = perform
        self.menu = nil
    }

    /// An action that opens a menu of choices. A full swipe can't choose for the person, so it
    /// never commits one, and VoiceOver reaches its choices through the row's own actions.
    public init<Menu: View>(_ title: LocalizedStringKey, icon: MicaIcon, color: MicaColor = .text, @ViewBuilder menu: () -> Menu) {
        self.title = title
        self.icon = icon
        self.color = color
        self.allowsFullSwipe = false
        self.perform = {}
        self.menu = AnyView(menu())
    }
}

extension View {
    /// Share `openRow` across the list so only one tray can be open at once.
    public func micaSwipeActions<ID: Hashable>(id: ID, openRow: Binding<ID?>, action: MicaSwipeAction? = nil, secondary: MicaSwipeAction? = nil, leading: MicaSwipeAction? = nil, leadingSecondary: MicaSwipeAction? = nil) -> some View {
        modifier(MicaSwipeRow(id: id, openRow: openRow, trailing: action, trailingSecondary: secondary, leading: leading, leadingSecondary: leadingSecondary))
    }
}

private struct MicaSwipeRow<ID: Hashable>: ViewModifier {
    let id: ID
    @Binding var openRow: ID?
    let trailing: MicaSwipeAction?
    let trailingSecondary: MicaSwipeAction?
    let leading: MicaSwipeAction?
    let leadingSecondary: MicaSwipeAction?
    @State private var leadingEdge = false
    private var showsLeading: Bool { trailing == nil || (leadingEdge && leading != nil) }
    private var action: MicaSwipeAction? { showsLeading ? leading : trailing }
    private var secondary: MicaSwipeAction? { showsLeading ? leadingSecondary : trailingSecondary }
    private var edge: Alignment { showsLeading ? .leading : .trailing }
    @Environment(\.layoutDirection) private var direction
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var dragReveal: CGFloat?
    @Environment(\.dynamicTypeSize) private var textSize
    @State private var rowWidth: CGFloat = 0

    private var accessibleActions: [MicaSwipeAction?] {
        [leading, leading == nil ? nil : leadingSecondary, trailing, trailing == nil ? nil : trailingSecondary]
    }
    private var sign: CGFloat { (direction == .leftToRight) == showsLeading ? 1 : -1 }
    private var isOpen: Bool { openRow == id && action != nil }
    private var width: CGFloat { min(secondary == nil ? 80 : 160, rowWidth) }
    private var reveal: CGFloat { dragReveal ?? (isOpen ? width : 0) }

    private var fullSwipe: CGFloat { max(width + 32, rowWidth * 0.6) }
    private var isArmed: Bool { reveal >= fullSwipe }

    func body(content: Content) -> some View {
        if let action {
            content
                .environment(\.micaSuppressRowPressFill, true)
                .overlay(alignment: edge) {
                    if isOpen {
                        Color.clear.contentShape(Rectangle()).onTapGesture { setOpen(false) }
                            .accessibilityHidden(true)
                    }
                }
                .contentShape(Rectangle())
                .overlay(alignment: edge) {
                    // Keep the seam attached to the moving row throughout the close animation.
                    Rectangle().fill(.mica(.border)).frame(width: 1)
                        .shadow(color: .black.opacity(0.12), radius: 3)
                        .opacity(min(1, reveal / 4))
                        .allowsHitTesting(false)
                }
                .offset(x: reveal * sign)
                .overlay(alignment: edge) {
                    tray(action)
                        .frame(width: reveal, alignment: edge).clipped()
                        .allowsHitTesting(isOpen && dragReveal == nil)
                        .accessibilityHidden(true)
                }
                .clipped()
                .transformPreference(MicaDividerAppearance.self) { divider in
                    divider.opacity = width > 0 ? Double(max(0, 1 - reveal / min(24, width))) : 1
                }
                .contentShape(Rectangle())
                .sensoryFeedback(.impact(weight: .medium), trigger: isArmed) { _, armed in armed }
                .gesture(SwipePan(update: updatePan))
                .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { rowWidth = $0 }
                .accessibilityActions {
                    ForEach(accessibleActions.indices, id: \.self) { index in
                        if let item = accessibleActions[index], item.menu == nil { Button(item.title) { activate(item) } }
                    }
                }
        } else {
            content
        }
    }

    private func tray(_ action: MicaSwipeAction) -> some View {
        let expansion = max(0, reveal - width) / (fullSwipe - width)
        let remaining = max(0, 1 - expansion)
        let innerWidth = secondary == nil ? 0 : min(width, reveal) / 2 * remaining
        return HStack(spacing: 0) {
            if showsLeading { trayButton(action, size: reveal - innerWidth, armed: isArmed) }
            if let secondary {
                trayButton(secondary, size: innerWidth, armed: false)
                    .opacity(remaining)
            }
            if !showsLeading { trayButton(action, size: reveal - innerWidth, armed: isArmed) }
        }
        .background(.mica(isArmed ? action.color : .fillHover))
    }

    @ViewBuilder
    private func trayButton(_ action: MicaSwipeAction, size: CGFloat, armed: Bool) -> some View {
        if let menu = action.menu {
            Menu { menu } label: { trayLabel(action, size: size, armed: armed) }
                .buttonStyle(.plain)
        } else {
            Button { activate(action) } label: { trayLabel(action, size: size, armed: armed) }
                .buttonStyle(.plain)
        }
    }

    private func trayLabel(_ action: MicaSwipeAction, size: CGFloat, armed: Bool) -> some View {
        VStack(spacing: 2) {
            MicaIconView(action.icon, size: 20).accessibilityHidden(true)
            if !textSize.isAccessibilitySize {
                Text(action.title).font(.caption2.weight(.semibold)).lineLimit(1)
            }
        }
        .foregroundStyle(.mica(armed ? (action.color == .danger ? .onDanger : .onPrimary) : action.color))
        .frame(width: 68)
        .frame(minHeight: 44)
        .frame(maxHeight: .infinity)
        .frame(width: size)
        .clipped()
        .contentShape(Rectangle())
    }

    private func updatePan(_ pan: UIPanGestureRecognizer) {
        // Lock the edge for the gesture so closing cannot activate the opposite action.
        if pan.state == .began && !isOpen {
            leadingEdge = (pan.velocity(in: nil).x > 0) == (direction == .leftToRight)
        }
        let travel = sign * pan.translation(in: nil).x
        let position = min(action?.allowsFullSwipe == true ? rowWidth : width, max(0, (isOpen ? width : 0) + travel))
        switch pan.state {
        case .began, .changed:
            dragReveal = position
        case .ended:
            // Velocity can reveal the button, but never commit a destructive action.
            if position >= fullSwipe, let action {
                activate(action)
            } else {
                let projected = position + sign * pan.velocity(in: nil).x * 0.12
                setOpen(position >= width || (position > 0 && projected >= width / 2))
            }
        case .cancelled, .failed:
            setOpen(isOpen)
        default:
            break
        }
    }

    private func setOpen(_ open: Bool) {
        // Release the drag and change the resting position in one transaction.
        withAnimation(reduceMotion ? nil : .smooth(duration: 0.24)) {
            dragReveal = nil
            if open { openRow = id }
            else if isOpen { openRow = nil }
        }
    }

    private func activate(_ action: MicaSwipeAction) {
        withAnimation(reduceMotion ? nil : .smooth(duration: 0.24)) {
            setOpen(false)
            action.perform()
        }
    }
}

/// Reject vertical pans before recognition; a recognized horizontal pan cancels the row's tap.
private struct SwipePan: UIGestureRecognizerRepresentable {
    let update: (UIPanGestureRecognizer) -> Void

    func makeCoordinator(converter: CoordinateSpaceConverter) -> Coordinator { Coordinator() }

    func makeUIGestureRecognizer(context: Context) -> UIPanGestureRecognizer {
        let pan = UIPanGestureRecognizer()
        pan.delegate = context.coordinator
        pan.cancelsTouchesInView = true
        return pan
    }

    func handleUIGestureRecognizerAction(_ recognizer: UIPanGestureRecognizer, context: Context) {
        update(recognizer)
    }

    final class Coordinator: NSObject, UIGestureRecognizerDelegate {
        func gestureRecognizerShouldBegin(_ gestureRecognizer: UIGestureRecognizer) -> Bool {
            guard let pan = gestureRecognizer as? UIPanGestureRecognizer else { return false }
            let velocity = pan.velocity(in: nil)
            return abs(velocity.x) > abs(velocity.y) * 1.25
        }
    }
}
