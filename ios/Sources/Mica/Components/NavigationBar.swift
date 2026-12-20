import SwiftUI
import UIKit

extension View {
    /// Draws the navigation bar of the stack this view is in as the design does: the large
    /// title at −0.03em and the inline one at −0.01em in `$color-text`, a subtitle in
    /// `$color-text-muted` (15 under a large title), and Mica's chevron in the back circle.
    ///
    /// Put it on the root view of a `NavigationStack`; it reaches every screen pushed on it.
    /// The bar itself stays the system's: the collapse on scroll, the scroll edge effect, the
    /// glass, the swipe back. Give a screen its title and subtitle as ever, with
    /// `.navigationTitle(_:)` and `.navigationSubtitle(_:)`.
    public func micaNavigationBar() -> some View {
        modifier(MicaNavigationBarModifier())
    }
}

extension View {
    /// A line under the screen's title in the navigation bar: 15 under a large title, 11
    /// under an inline one, in `$color-text-muted`. It is `.navigationSubtitle(_:)`, which
    /// alone would set the line under a large title at 11 too.
    public func micaNavigationSubtitle<S: StringProtocol>(_ subtitle: S) -> some View {
        navigationSubtitle(subtitle).background {
            MicaLargeSubtitle(subtitle: String(subtitle))
                .frame(width: 0, height: 0)
                .accessibilityHidden(true)
        }
    }
}

/// Gives the screen it is in its subtitle again as the one for under a large title, which
/// the bar sets in its own attributes.
private struct MicaLargeSubtitle: UIViewControllerRepresentable {
    let subtitle: String

    func makeUIViewController(context: Context) -> Controller {
        Controller()
    }

    func updateUIViewController(_ controller: Controller, context: Context) {
        controller.subtitle = subtitle
        controller.apply()
    }

    final class Controller: UIViewController {
        var subtitle = ""

        override func didMove(toParent parent: UIViewController?) {
            super.didMove(toParent: parent)
            apply()
        }

        override func viewIsAppearing(_ animated: Bool) {
            super.viewIsAppearing(animated)
            apply()
        }

        func apply() {
            // The screen is the controller the stack holds: the one whose parent is the stack.
            var screen: UIViewController? = parent
            while let next = screen?.parent, !(next is UINavigationController) {
                screen = next
            }
            guard screen?.parent is UINavigationController else { return }
            let font = UIFont.preferredFont(forTextStyle: .subheadline)
            // The bar sets the line 3⅓ points nearer the title than the design has it, at
            // the design's 15. A taller line is set lower.
            let paragraph = NSMutableParagraphStyle()
            paragraph.minimumLineHeight = font.lineHeight + font.pointSize * 2 / 9
            let large = NSAttributedString(string: subtitle, attributes: [.font: font, .paragraphStyle: paragraph])
            screen?.navigationItem.largeAttributedSubtitle = AttributedString(large)
        }
    }
}

private struct MicaNavigationBarModifier: ViewModifier {
    @Environment(\.micaTheme) private var theme
    @Environment(\.dynamicTypeSize) private var typeSize

    func body(content: Content) -> some View {
        content.background {
            MicaBarStyler(theme: theme, typeSize: typeSize)
                .frame(width: 0, height: 0)
                .accessibilityHidden(true)
        }
    }
}

/// A view controller with nothing to show, there to find the navigation bar it is under.
private struct MicaBarStyler: UIViewControllerRepresentable {
    let theme: MicaTheme
    /// Not read: a change of it is what has the bar's tracking worked out again.
    let typeSize: DynamicTypeSize

    func makeUIViewController(context: Context) -> Controller {
        Controller()
    }

    func updateUIViewController(_ controller: Controller, context: Context) {
        controller.theme = theme
        controller.apply()
    }

    final class Controller: UIViewController {
        var theme = MicaTheme.standard

        override func didMove(toParent parent: UIViewController?) {
            super.didMove(toParent: parent)
            apply()
        }

        override func viewIsAppearing(_ animated: Bool) {
            super.viewIsAppearing(animated)
            apply()
        }

        func apply() {
            guard let bar = navigationController?.navigationBar else { return }
            bar.standardAppearance = styled(bar.standardAppearance)
            bar.compactAppearance = styled(bar.compactAppearance ?? bar.standardAppearance)
            bar.scrollEdgeAppearance = styled(bar.scrollEdgeAppearance ?? bar.standardAppearance)
            bar.compactScrollEdgeAppearance = styled(bar.compactScrollEdgeAppearance ?? bar.standardAppearance)
        }

        private func styled(_ appearance: UINavigationBarAppearance) -> UINavigationBarAppearance {
            let appearance = appearance.copy()
            let text = theme.uiColor(.text)
            let muted = theme.uiColor(.textMuted)
            let chevron = MicaIcon.chevronLeft.uiImage(size: 20)
            appearance.largeTitleTextAttributes[.foregroundColor] = text
            appearance.largeTitleTextAttributes[.kern] = tracking(-0.03, of: .largeTitle)
            appearance.titleTextAttributes[.foregroundColor] = text
            appearance.titleTextAttributes[.kern] = tracking(-0.01, of: .headline)
            appearance.subtitleTextAttributes[.foregroundColor] = muted
            appearance.subtitleTextAttributes[.font] = UIFont.preferredFont(forTextStyle: .caption2)
            appearance.largeSubtitleTextAttributes[.foregroundColor] = muted
            appearance.largeSubtitleTextAttributes[.font] = UIFont.preferredFont(forTextStyle: .subheadline)
            appearance.setBackIndicatorImage(chevron, transitionMaskImage: chevron)
            return appearance
        }

        /// The design's letter spacing, a fraction of the size, at the size the bar sets a style in.
        private func tracking(_ fraction: CGFloat, of style: UIFont.TextStyle) -> CGFloat {
            UIFont.preferredFont(forTextStyle: style, compatibleWith: traitCollection).pointSize * fraction
        }
    }
}

extension MicaIcon {
    /// The icon as a template `UIImage` of a size, for where UIKit asks for one.
    func uiImage(size: CGFloat) -> UIImage? {
        guard let image = UIImage(named: name, in: .module, with: nil) else { return nil }
        let side = CGSize(width: size, height: size)
        return UIGraphicsImageRenderer(size: side).image { _ in
            image.draw(in: CGRect(origin: .zero, size: side))
        }
        .withRenderingMode(.alwaysTemplate)
    }
}
