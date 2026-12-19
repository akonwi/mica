import XCTest

/// Works the demo app the way a finger would, for `ios/tools/sim.sh drive`, which films it.
///
/// The steps are in `MICA_DRIVE`, separated by semicolons: `tap switch 0` taps the first
/// switch on screen, `wait 1.5` lets an animation finish, `disabled switch 3` fails unless
/// that one says it is disabled, `value switch 3 1` unless it is on. `MICA_ARGS` is what the
/// app is launched with.
final class Drive: XCTestCase {
    @MainActor func testDrive() throws {
        let environment = ProcessInfo.processInfo.environment
        let app = XCUIApplication()
        app.launchArguments = (environment["MICA_ARGS"] ?? "").split(separator: " ").map(String.init)
        app.launch()
        Thread.sleep(forTimeInterval: 2)

        for step in (environment["MICA_DRIVE"] ?? "").split(separator: ";") {
            let words = step.split(separator: " ").map(String.init)
            switch words.first {
            case "tap", "disabled", "value":
                let kind = words.count > 1 ? words[1] : ""
                let index = words.count > 2 ? Int(words[2]) ?? 0 : 0
                let query: XCUIElementQuery
                switch kind {
                case "switch": query = app.switches
                case "button": query = app.buttons
                default:
                    XCTFail("\(words[0]) takes switch or button, not \(kind)")
                    return
                }
                let element = query.element(boundBy: index)
                XCTAssertTrue(element.waitForExistence(timeout: 5), "there is no \(kind) \(index) on screen")
                switch words[0] {
                case "disabled":
                    XCTAssertFalse(element.isEnabled, "\(kind) \(index) says it is enabled")
                case "value":
                    XCTAssertEqual(element.value as? String, words.count > 3 ? words[3] : "", "\(kind) \(index)")
                default:
                    // By its place, not as an element: a disabled one is still tapped, to see that nothing happens.
                    element.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
                }
            case "wait":
                Thread.sleep(forTimeInterval: words.count > 1 ? Double(words[1]) ?? 1 : 1)
            default:
                XCTFail("a step is tap, wait, disabled or value, not \(step)")
            }
        }
    }
}
