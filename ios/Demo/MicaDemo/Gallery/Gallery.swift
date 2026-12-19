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

    var id: String { rawValue }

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
        .navigationDestination(for: GalleryPage.self) { page in
            page.view.navigationTitle(page.rawValue).navigationBarTitleDisplayMode(.inline)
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

extension View {
    /// A row of a stage that is not a section, with the stage's 20 under it.
    func stageRow() -> some View {
        micaListRow(EdgeInsets(top: 0, leading: 16, bottom: 20, trailing: 16))
    }
}
