import Mica
import SwiftUI

/// A page of the gallery: one board of the design's components, as its "In use" stage draws it.
enum GalleryPage: String, CaseIterable, Identifiable {
    case button = "Button"
    case badge = "Badge"
    case label = "Label"
    case toggle = "Toggle"
    case slider = "Slider"
    case stepper = "Stepper"
    case progress = "Progress"
    case gauge = "Gauge"
    case swipeActions = "Swipe actions"
    case list = "List"
    case form = "Form"
    case card = "Card"
    case emptyState = "Empty state"
    case textField = "Text field"
    case textEditor = "Text editor"
    case picker = "Picker"
    case segmented = "Segmented control"
    case datePicker = "Date picker"
    case pageControl = "Page control"
    case navigationBar = "Navigation bar"
    case toolbar = "Toolbar"
    case search = "Search"
    case disclosure = "Disclosure"
    case alert = "Alert"
    case confirmationDialog = "Confirmation dialog"
    case sheet = "Sheet"
    case popover = "Popover"
    case tip = "Tip"
    case menu = "Menu"
    case contextMenu = "Context menu"

    var id: String { rawValue }

    /// Whether the page is a screen of its own, with its own bar, shown pushed on a stack.
    var isScreen: Bool {
        switch self {
        case .navigationBar, .toolbar, .search, .disclosure, .alert, .confirmationDialog, .sheet, .popover, .tip, .menu, .contextMenu: true
        default: false
        }
    }

    @MainActor @ViewBuilder var view: some View {
        switch self {
        case .button: ButtonPage()
        case .badge: BadgePage()
        case .label: LabelPage()
        case .toggle: TogglePage()
        case .slider: SliderPage()
        case .stepper: StepperPage()
        case .progress: ProgressPage()
        case .gauge: GaugePage()
        case .swipeActions: SwipeActionsPage()
        case .list: ListPage()
        case .form: FormPage()
        case .card: CardPage()
        case .emptyState: EmptyStatePage()
        case .textField: TextFieldPage()
        case .textEditor: TextEditorPage()
        case .picker: PickerPage()
        case .segmented: SegmentedPage()
        case .datePicker: DatePickerPage()
        case .pageControl: PageControlPage()
        case .navigationBar: NavigationBarPage()
        case .toolbar: ToolbarPage()
        case .search: SearchPage()
        case .disclosure: DisclosurePage()
        case .alert: AlertPage()
        case .confirmationDialog: ConfirmationDialogPage()
        case .sheet: SheetPage()
        case .popover: PopoverPage()
        case .tip: TipPage()
        case .menu: MenuPage()
        case .contextMenu: ContextMenuPage()
        }
    }
}

/// The gallery's index: every page by name.
struct GalleryView: View {
    var body: some View {
        MicaList {
            MicaSection {
                ForEach(GalleryPage.allCases) { page in
                    NavigationLink(value: page) {
                        MicaRow(page.rawValue, accessory: .chevron)
                    }
                    .buttonStyle(.micaRow)
                }
            }
        }
        .contentMargins(.top, 14, for: .scrollContent)
        .navigationTitle("Components")
        .micaNavigationBar()
        .navigationDestination(for: GalleryPage.self) { page in
            if page.isScreen {
                page.view
            } else {
                page.view.navigationTitle(page.rawValue).navigationBarTitleDisplayMode(.inline)
            }
        }
    }
}

/// A gallery page's body: the design's stage, a list with 28 above its first row and 20
/// between its sections.
struct Stage<Content: View>: View {
    @ViewBuilder var content: Content

    var body: some View {
        MicaList(spacing: 20) {
            content
        }
        .contentMargins(.top, 28, for: .scrollContent)
    }
}

/// A word over part of a stage, as the design's boards label one: small capitals in the
/// monospaced face.
struct StageCaption: View {
    let text: String

    init(_ text: String) {
        self.text = text
    }

    var body: some View {
        Text(text.uppercased())
            .font(.system(size: 11, weight: .semibold, design: .monospaced))
            .tracking(11 * 0.06)
            .foregroundStyle(.mica(.textMuted))
            .frame(maxWidth: .infinity, minHeight: 14, alignment: .leading)
            .micaListRow(EdgeInsets(top: 0, leading: 32, bottom: 20, trailing: 32))
    }
}

extension View {
    /// A row of a stage that is not a section, with the stage's 20 under it.
    func stageRow() -> some View {
        micaListRow(EdgeInsets(top: 0, leading: 16, bottom: 20, trailing: 16))
    }
}

private struct SwipeActionsPage: View {
    @State private var completed: Set<String> = []
    @State private var openRow: String?
    @State private var items = ["Dishwasher filter", "Wash towels", "Take out recycling", "Clean fridge", "Water plants", "Vacuum", "Change sheets", "Sweep porch", "Clean windows", "Wash rugs", "Clean oven", "Dust shelves"]
    @State private var selected: String?

    var body: some View {
        MicaList {
            MicaSection("Chores") {
                ForEach(items, id: \.self) { item in
                    Button { selected = item } label: { MicaRow(item, accessory: .chevron).strikethrough(completed.contains(item)) }
                        .buttonStyle(.micaRow)
                        .micaSwipeActions(id: item, openRow: $openRow, action:
                            MicaSwipeAction("Delete", icon: .trash, color: .danger) {
                                items.removeAll { $0 == item }
                            }, secondary: MicaSwipeAction("Later", icon: .clock) {
                                items.removeAll { $0 == item }
                                items.append(item)
                            }, leading: MicaSwipeAction(completed.contains(item) ? "Undo" : "Done", icon: .check, color: .primary) {
                                completed.formSymmetricDifference([item])
                            }, leadingSecondary: MicaSwipeAction("Pin", icon: .pin) {
                                items.removeAll { $0 == item }
                                items.insert(item, at: 0)
                            }
                        )
                        .contextMenu { Button("Select") { selected = item } }
                }
            } footer: {
                if let selected { Text("Selected: \(selected)") }
            }
        }
    }
}
