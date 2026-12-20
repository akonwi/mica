import XCTest

/// Works the demo app the way a finger would, for `ios/tools/sim.sh drive`, which films it.
///
/// The steps are in `MICA_DRIVE`, separated by semicolons: `tap switch 0` taps the first
/// switch on screen (`button` and `tab`, a tab of the tab bar, are counted the same way), `wait 1.5` lets an animation finish, `disabled switch 3` fails unless
/// that one says it is disabled, `value switch 3 1` unless it is on, `press text 2 1.5` holds
/// a finger on the third text for a second and a half, `shot menu` saves the screen as
/// `ios/out/menu.png`. `MICA_ARGS` is what the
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
                case "tab": query = app.tabBars.buttons
                default:
                    XCTFail("\(words[0]) takes switch, button or tab, not \(kind)")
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
            case "shot":
                // The screen as it is now, as ios/out/NAME.png: what a menu or a press shows.
                let name = words.count > 1 ? words[1] : "drive"
                let directory = environment["MICA_OUT"] ?? NSTemporaryDirectory()
                try XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: directory).appendingPathComponent(name + ".png"))
            case "press":
                let index = words.count > 2 ? Int(words[2]) ?? 0 : 0
                let query = words.count > 1 && words[1] == "text" ? app.staticTexts : app.buttons
                query.element(boundBy: index).press(forDuration: words.count > 3 ? Double(words[3]) ?? 1 : 1)
            case "wait":
                Thread.sleep(forTimeInterval: words.count > 1 ? Double(words[1]) ?? 1 : 1)
            default:
                XCTFail("a step is tap, press, shot, wait, disabled or value, not \(step)")
            }
        }
    }
}
