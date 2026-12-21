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
    @MainActor func testFieldworkNoteAppearsInProjectAndNotesAfterRelaunch() {
        let app = XCUIApplication()
        app.launchArguments = ["-workspace-test"]
        app.launch()
        XCTAssertTrue(app.staticTexts["In progress"].waitForExistence(timeout: 5))
        app.tabBars.buttons["Projects"].tap()
        app.buttons["Search"].tap()
        let query = app.textFields["Search projects"]
        XCTAssertTrue(query.waitForExistence(timeout: 5))
        query.typeText("Brand")
        XCTAssertFalse(app.staticTexts["Website audit"].exists)
        app.buttons["Close search"].tap()
        XCTAssertTrue(query.waitForNonExistence(timeout: 5))
        app.staticTexts["Brand refresh"].tap()
        let addNote = app.buttons["Add a note"].firstMatch
        for _ in 0..<3 where !addNote.isHittable { app.swipeUp() }
        addNote.tap()
        let title = app.textFields["Title"]
        XCTAssertTrue(title.waitForExistence(timeout: 5))
        let note = "Review brief " + String(UUID().uuidString.prefix(6))
        title.tap()
        title.typeText(note)
        let text = app.descendants(matching: .any)["Write a note"].firstMatch
        text.tap()
        text.typeText("Bring the updated palette to the studio review.")
        app.buttons["Save"].tap()
        XCTAssertTrue(app.staticTexts[note].waitForExistence(timeout: 5))
        app.terminate()
        app.launch()
        app.tabBars.buttons["Notes"].tap()
        XCTAssertTrue(app.staticTexts[note].waitForExistence(timeout: 5))
    }

    @MainActor func testSearchFromComponents() throws {
        let app = XCUIApplication()
        app.launch()
        app.tabBars.buttons["Settings"].tap()
        app.staticTexts["Components"].tap()
        let row = app.staticTexts["Search"]
        for _ in 0..<7 where !row.isHittable { app.swipeUp() }
        XCTAssertTrue(row.isHittable)
        row.tap()
        let search = app.buttons["Search"].firstMatch
        XCTAssertTrue(search.waitForExistence(timeout: 5))
        search.tap()
        let keyboard = app.keyboards.firstMatch
        XCTAssertTrue(keyboard.waitForExistence(timeout: 5))
        let close = app.buttons["Close search"].firstMatch
        XCTAssertTrue(close.waitForExistence(timeout: 5))
        close.tap()
        XCTAssertTrue(keyboard.waitForNonExistence(timeout: 5))
        XCTAssertTrue(search.waitForExistence(timeout: 5))
        Thread.sleep(forTimeInterval: 1)
        XCTAssertFalse(keyboard.exists)
        XCTAssertTrue(search.isHittable)
        XCTAssertFalse(app.textFields["Search projects"].exists)
    }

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
