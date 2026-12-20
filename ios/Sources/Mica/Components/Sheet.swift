import SwiftUI

/// What a sheet shows: a header of ✕, a centred title and a prominent ✓, over sections on
/// the sheet's glass. Present it with `.sheet`; the detents, the grabber, the drag to dismiss
/// and the glass are the system's.
///
///     .sheet(isPresented: $isAdding) {
///         MicaSheet("Add a note", canConfirm: !note.isEmpty, hasEdits: !note.isEmpty) {
///             save()
///             isAdding = false
///         } content: {
///             MicaList { MicaSection { MicaTextEditor(text: $note, prompt: "Write a note") } }
///         }
///         .presentationDetents([.medium, .large])
///     }
public struct MicaSheet<Content: View>: View {
    let title: Text
    let canConfirm: Bool
    let hasEdits: Bool
    let confirm: () -> Void
    let content: Content
    @Environment(\.dismiss) private var dismiss

    /// - Parameters:
    ///   - canConfirm: Whether the ✓ takes a tap: not while there is nothing to save.
    ///   - hasEdits: Whether a drag down is kept from dismissing the sheet, and what was typed with it.
    ///   - confirm: What the ✓ does. Closing the sheet after is the caller's to do.
    public init(_ title: LocalizedStringKey, canConfirm: Bool = true, hasEdits: Bool = false, confirm: @escaping () -> Void, @ViewBuilder content: () -> Content) {
        self.title = Text(title)
        self.canConfirm = canConfirm
        self.hasEdits = hasEdits
        self.confirm = confirm
        self.content = content()
    }

    public var body: some View {
        NavigationStack {
            content
                .environment(\.micaIsOnGlass, true)
                .navigationTitle(title)
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) {
                        Button { dismiss() } label: { Label("Close", mica: .xmark) }
                    }
                    ToolbarItem(placement: .confirmationAction) {
                        Button(action: confirm) { Label("Done", mica: .check) }
                            .micaProminentBarItem()
                            .disabled(!canConfirm)
                    }
                }
                .micaNavigationBar()
        }
        .presentationDragIndicator(.visible)
        .interactiveDismissDisabled(hasEdits)
    }
}
