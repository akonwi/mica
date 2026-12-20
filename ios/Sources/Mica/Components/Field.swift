import SwiftUI

/// A text field on its own, as in sign in: a 15/600 label over a 44-point box of `$ios-cell`
/// with a 1-point `$color-border`. Focused, the border and the caret are `$color-accent`; with
/// an error, the border is `$color-danger` and the error is a line under the box.
///
///     MicaField("Email", text: $email, prompt: "name@company.com", error: emailError)
///         .textContentType(.emailAddress)
///         .keyboardType(.emailAddress)
///
/// In a form a field is not this but a row of its section: `MicaTextRow`.
public struct MicaField: View {
    let label: Text?
    @Binding var text: String
    let prompt: Text?
    let error: Text?
    let isSecure: Bool

    @State private var isRevealed = false
    @FocusState private var isFocused: Bool
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.micaTheme) private var theme

    /// - Parameters:
    ///   - label: What the field is, over the box. Without one, give the field an
    ///     accessibility label.
    ///   - prompt: What goes in it, shown muted while it is empty.
    ///   - error: What is wrong with what is in it, or nil.
    ///   - isSecure: Whether it hides what is typed, with an eye at its end to show it.
    public init(_ label: LocalizedStringKey? = nil, text: Binding<String>, prompt: LocalizedStringKey? = nil, error: LocalizedStringKey? = nil, isSecure: Bool = false) {
        self.label = label.map { Text($0) }
        _text = text
        self.prompt = prompt.map { Text($0) }
        self.error = error.map { Text($0) }
        self.isSecure = isSecure
    }

    private var border: (color: MicaColor, width: CGFloat) {
        if error != nil { return (.danger, 1.5) }
        if isFocused { return (.accent, 1.5) }
        return (.border, 1)
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            label?
                .micaText(.sm, weight: .semibold)
                .foregroundStyle(.mica(.text))
            HStack(spacing: 8) {
                Group {
                    if isSecure && !isRevealed {
                        SecureField(text: $text, prompt: styledPrompt) { label ?? Text(verbatim: "") }
                    } else {
                        TextField(text: $text, prompt: styledPrompt) { label ?? Text(verbatim: "") }
                    }
                }
                .focused($isFocused)
                .micaText(.md)
                .foregroundStyle(.mica(.text))
                .tint(theme.color(.accent))
                if isSecure {
                    Button {
                        isRevealed.toggle()
                    } label: {
                        MicaIconView(isRevealed ? .eye : .eyeSlash, size: 18)
                            .foregroundStyle(.mica(.textMuted))
                            .frame(width: 28, height: 44)
                            .contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                    .padding(.trailing, -5)
                    .accessibilityLabel(isRevealed ? "Hide" : "Show")
                }
                if error != nil {
                    MicaIconView(.exclamationCircle, size: 18)
                        .foregroundStyle(.mica(.danger))
                }
            }
            .padding(.horizontal, 12)
            .frame(minHeight: MicaControlHeight.regular)
            .background(.mica(.cell), in: RoundedRectangle(cornerRadius: MicaRadius.md, style: .continuous))
            .overlay {
                RoundedRectangle(cornerRadius: MicaRadius.md, style: .continuous)
                    .strokeBorder(.mica(border.color), lineWidth: border.width)
            }
            .contentShape(Rectangle())
            .onTapGesture { isFocused = true }
            error?
                .micaText(.xs)
                .foregroundStyle(.mica(.dangerText))
                .fixedSize(horizontal: false, vertical: true)
        }
        .opacity(isEnabled ? 1 : 0.55)
        .animation(.easeOut(duration: 0.15), value: isFocused)
    }

    private var styledPrompt: Text? {
        prompt?.foregroundStyle(.mica(.textMuted))
    }
}

/// A text field as a row of a form's section. It has no label: its prompt, muted, says what
/// goes in it ("Add a project name").
///
/// A field that can be invalid gets a section of its own, whose header names it and whose
/// footer carries the error; the row then shows the red mark:
///
///     MicaSection("Name") {
///         MicaTextRow("Add a project name", text: $name, isInvalid: nameError != nil)
///     } footer: {
///         if let nameError { MicaFieldError(nameError) }
///     }
public struct MicaTextRow: View {
    let prompt: Text
    @Binding var text: String
    let isInvalid: Bool
    let axis: Axis
    @Environment(\.micaTheme) private var theme

    /// - Parameter axis: `.vertical` lets the row grow to hold lines of text.
    public init(_ prompt: LocalizedStringKey, text: Binding<String>, isInvalid: Bool = false, axis: Axis = .horizontal) {
        self.prompt = Text(prompt)
        _text = text
        self.isInvalid = isInvalid
        self.axis = axis
    }

    public var body: some View {
        HStack(spacing: 8) {
            TextField(text: $text, prompt: prompt.foregroundStyle(.mica(.textMuted)), axis: axis) { prompt }
                .micaText(.md)
                .foregroundStyle(.mica(.text))
                .tint(theme.color(.accent))
            if isInvalid {
                MicaIconView(.exclamationCircle, size: 18)
                    .foregroundStyle(.mica(.danger))
                    .accessibilityLabel("Invalid")
                    .accessibilityHidden(false)
            }
        }
        .padding(.horizontal, 16)
        .padding(.vertical, axis == .vertical ? 15 : 0)
        .frame(minHeight: MicaMetric.rowHeight)
    }
}

/// The line under a field that says what is wrong with it: 13, `$color-danger-text`. In a
/// section's footer, or anywhere a field's error is shown.
public struct MicaFieldError: View {
    let text: Text

    public init(_ text: LocalizedStringKey) {
        self.text = Text(text)
    }

    @_disfavoredOverload
    public init<S: StringProtocol>(_ text: S) {
        self.text = Text(text)
    }

    public var body: some View {
        text.foregroundStyle(.mica(.dangerText))
    }
}

/// Text of many lines. `TextEditor` with what it lacks: a prompt while it is empty, and a
/// count against a limit at its bottom right.
public struct MicaTextEditor: View {
    @Binding var text: String
    let prompt: Text?
    let limit: Int?
    let minHeight: CGFloat
    @Environment(\.micaTheme) private var theme

    /// - Parameter minHeight: How tall it is before the text needs more: 120, about four
    ///   lines. A sheet with little room gives it 96.
    public init(text: Binding<String>, prompt: LocalizedStringKey? = nil, limit: Int? = nil, minHeight: CGFloat = 120) {
        _text = text
        self.prompt = prompt.map { Text($0) }
        self.limit = limit
        self.minHeight = minHeight
    }

    public var body: some View {
        TextEditor(text: $text)
            .scrollContentBackground(.hidden)
            .micaText(.md)
            .foregroundStyle(.mica(.text))
            .tint(theme.color(.accent))
            // TextEditor insets its text by 5 at the sides and 8 at the top and bottom: the
            // design has it 16 and 12 in.
            .padding(.horizontal, 11)
            .padding(.vertical, 4)
            .overlay(alignment: .topLeading) {
                if text.isEmpty, let prompt {
                    prompt
                        .micaText(.md)
                        .foregroundStyle(.mica(.textMuted))
                        .padding(.horizontal, 16)
                        .padding(.vertical, 12)
                        .allowsHitTesting(false)
                        .accessibilityHidden(true)
                }
            }
            .overlay(alignment: .bottomTrailing) {
                if let limit {
                    Text(verbatim: "\(text.count) / \(limit)")
                        .micaText(.xs)
                        .monospacedDigit()
                        .foregroundStyle(.mica(text.count > limit ? .dangerText : .textMuted))
                        .padding(.horizontal, 16)
                        .padding(.bottom, 12)
                        .allowsHitTesting(false)
                }
            }
            .frame(minHeight: minHeight)
    }
}
