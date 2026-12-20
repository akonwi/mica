import SwiftUI
import UIKit

extension Text {
    /// A result of a search, with each place it matches what was typed at 600: weight, not
    /// colour, shows the match. Case and accents are not told apart.
    public init<S: StringProtocol>(_ string: S, micaMatching query: String) {
        let string = String(string)
        var text = Text(verbatim: "")
        var rest = string.startIndex
        if !query.isEmpty {
            while let match = string.range(of: query, options: [.caseInsensitive, .diacriticInsensitive], range: rest..<string.endIndex) {
                let before = Text(verbatim: String(string[rest..<match.lowerBound]))
                let matched = Text(verbatim: String(string[match])).fontWeight(.semibold)
                text = Text("\(text)\(before)\(matched)")
                rest = match.upperBound
            }
        }
        self = Text("\(text)\(Text(verbatim: String(string[rest...])))")
    }
}

extension View {
    /// Draws the search field of the screen this view is in as the design does: the
    /// magnifier and the placeholder in `$color-text-muted`, what is typed in `$color-text`,
    /// the caret and the selection in `$color-accent`. Put it beside `.searchable`; the field
    /// stays the system's, with its glass, its place, its clear and close.
    public func micaSearchField() -> some View {
        modifier(MicaSearchFieldModifier())
    }
}

private struct MicaSearchFieldModifier: ViewModifier {
    @Environment(\.micaTheme) private var theme

    func body(content: Content) -> some View {
        content.background {
            MicaSearchStyler(theme: theme)
                .frame(width: 0, height: 0)
                .accessibilityHidden(true)
        }
    }
}

/// A view controller with nothing to show, there to find the search field of its screen.
private struct MicaSearchStyler: UIViewControllerRepresentable {
    let theme: MicaTheme

    func makeUIViewController(context: Context) -> Controller {
        Controller()
    }

    func updateUIViewController(_ controller: Controller, context: Context) {
        controller.theme = theme
        controller.apply()
    }

    final class Controller: UIViewController {
        var theme = MicaTheme.standard
        private var look: Look?

        /// What the field's pictures are drawn from.
        private struct Look: Equatable {
            let theme: MicaTheme
            let style: UIUserInterfaceStyle
            let contrast: UIAccessibilityContrast
        }

        override func viewDidLoad() {
            super.viewDidLoad()
            registerForTraitChanges(UITraitCollection.systemTraitsAffectingColorAppearance) { (controller: Controller, _) in
                controller.apply()
            }
        }

        private func clear(_ circle: UIColor, _ mark: UIColor) -> UIImage {
            let (side, markSide): (CGFloat, CGFloat) = (20, 11)
            return UIGraphicsImageRenderer(size: CGSize(width: side, height: side)).image { _ in
                circle.setFill()
                UIBezierPath(ovalIn: CGRect(x: 0, y: 0, width: side, height: side)).fill()
                let inset = (side - markSide) / 2
                MicaIcon.xmark.uiImage(size: markSide)?.withTintColor(mark, renderingMode: .alwaysOriginal)
                    .draw(in: CGRect(x: inset, y: inset, width: markSide, height: markSide))
            }
            .withRenderingMode(.alwaysOriginal)
        }

        override func didMove(toParent parent: UIViewController?) {
            super.didMove(toParent: parent)
            apply()
        }

        override func viewIsAppearing(_ animated: Bool) {
            super.viewIsAppearing(animated)
            apply()
        }

        override func viewDidAppear(_ animated: Bool) {
            super.viewDidAppear(animated)
            apply()
        }

        func apply() {
            // The screen is the controller the stack holds: the one whose parent is the stack.
            var screen: UIViewController? = parent
            while let next = screen?.parent, !(next is UINavigationController) {
                screen = next
            }
            guard let bar = screen?.navigationItem.searchController?.searchBar else { return }
            let field = bar.searchTextField
            // The scopes are the system's segmented control, set as Mica's is: 15, the chosen one at 600.
            let metrics = UIFontMetrics(forTextStyle: .subheadline)
            bar.setScopeBarButtonTitleTextAttributes([
                .font: metrics.scaledFont(for: .systemFont(ofSize: MicaTextSize.sm, weight: .regular)),
                .foregroundColor: theme.uiColor(.text),
            ], for: .normal)
            bar.setScopeBarButtonTitleTextAttributes([
                .font: metrics.scaledFont(for: .systemFont(ofSize: MicaTextSize.sm, weight: .semibold)),
                .foregroundColor: theme.uiColor(.text),
            ], for: .selected)
            let muted = theme.uiColor(.textMuted)
            field.tintColor = theme.uiColor(.accent)
            field.textColor = theme.uiColor(.text)
            field.leftView?.tintColor = muted
            // Mica's magnifier at 18, and its clear: an 11 ✕ in `$color-surface` on a 20
            // `$color-text-muted` circle. Both pictures in their own colours for the traits
            // they are drawn in, so only when the theme or the traits change.
            let look = Look(theme: theme, style: traitCollection.userInterfaceStyle, contrast: traitCollection.accessibilityContrast)
            if look != self.look {
                self.look = look
                let glass = MicaIcon.magnifyingglass.uiImage(size: 18)?.withTintColor(muted.resolvedColor(with: traitCollection), renderingMode: .alwaysOriginal)
                bar.setImage(glass, for: .search, state: .normal)
                bar.setImage(clear(muted.resolvedColor(with: traitCollection), theme.uiColor(.surface).resolvedColor(with: traitCollection)), for: .clear, state: .normal)
            }
            if let placeholder = field.placeholder {
                field.attributedPlaceholder = NSAttributedString(string: placeholder, attributes: [.foregroundColor: muted])
            }
        }
    }
}
