import XCTest

/// The page's own gestures, made by a real finger in the iPad app's own WebKit.
/// The browsers test each gesture with every threshold; these prove a real touch
/// reaches the page the same way, at the spots two gestures share. Each test
/// checks what a move does and what it must not do: the 2026-12-28 fault was a
/// corner carried across that dropped a bookmark instead of turning, and only a
/// test asking both questions sees that.
///
/// The bookmark corners are the 44-point buttons at each page's top outer corner
/// ("Drop a bookmark on this page"). Bookmarks stay between runs, so a test that
/// drops one lifts it before it ends.
///
///   make app-test ONLY=GestureTests          # all of them, on the iPad simulator
final class GestureTests: XCTestCase {
    override func setUp() {
        continueAfterFailure = false
    }

    #if os(iOS)
    override func tearDown() {
        XCUIDevice.shared.orientation = .portrait
    }

    private func launch(route: String, sideways: Bool, lifting: Bool = true) -> XCUIApplication {
        XCUIDevice.shared.orientation = sideways ? .landscapeLeft : .portrait
        let app = XCUIApplication()
        app.launchArguments = ["--route=\(route)"]
        app.launch()
        waitForRoute(route, in: app)
        // A turn asked for before the launch can be undone by the launch itself
        // (seen 2026-12-28: every "sideways" run came out upright), so ask again.
        XCUIDevice.shared.orientation = sideways ? .landscapeLeft : .portrait
        // The page draws its corners once its picture is in; give it that time.
        sleep(3)
        // The web view's own picture, as testLandscapeOpensTheBookFullSize reads it:
        // its frame counts from the upright screen, so it cannot say which way it is.
        let shot = app.webViews.firstMatch.screenshot().image
        XCTAssertEqual(
            shot.size.width > shot.size.height, sideways,
            "asked for \(sideways ? "sideways" : "upright"), the page was \(shot.size.width) x \(shot.size.height); a stuck simulator does this, restart it")
        if lifting { liftLeftovers(in: app) }
        return app
    }

    private func waitForRoute(_ route: String, in app: XCUIApplication) {
        let shown = NSPredicate(format: "label == %@", "#\(route)")
        expectation(for: shown, evaluatedWith: app.staticTexts["hifth.route"])
        waitForExpectations(timeout: 20)
    }

    private func shownRoute(in app: XCUIApplication) -> String { app.staticTexts["hifth.route"].label }

    /// A folded corner: the page holds a bookmark. The ribbon itself is not in the
    /// app's tree (seen 2026-12-28), but the corner's own button says so.
    private func folded(in app: XCUIApplication) -> XCUIElement {
        app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "Unfold this corner")).firstMatch
    }

    /// A run that stopped half way leaves its bookmark; unfolding the corner lifts it.
    private func liftLeftovers(in app: XCUIApplication) {
        var tries = 0
        while folded(in: app).exists, tries < 4 {
            folded(in: app).tap()
            closeCard(in: app)
            sleep(1)
            tries += 1
        }
        XCTAssertFalse(folded(in: app).exists, "a bookmark left by an earlier run could not be lifted")
    }

    private func closeCard(in app: XCUIApplication) {
        let close = app.buttons["Close"]
        if close.waitForExistence(timeout: 2) { close.tap() }
    }

    /// The outer top corner of the page furthest right: on a spread that is the
    /// right page's, the one the 2026-12-28 fault was found on.
    private func rightmostCorner(in app: XCUIApplication) -> XCUIElement {
        let all = app.buttons.matching(NSPredicate(format: "label == %@", "Drop a bookmark on this page"))
        XCTAssertTrue(all.firstMatch.waitForExistence(timeout: 10), "the page has no bookmark corner")
        let shown = all.allElementsBoundByIndex.filter { $0.exists && !$0.frame.isEmpty }
        let corner = shown.max { $0.frame.midX < $1.frame.midX }
        return try! XCTUnwrap(corner, "no bookmark corner has a place on the screen")
    }

    /// The laptop's load over the last 1, 5 and 15 minutes. The simulator's
    /// processes run on the laptop's own kernel, so this is the laptop's figure.
    private func laptopLoad() -> String {
        var avg = [Double](repeating: 0, count: 3)
        guard getloadavg(&avg, 3) == 3 else { return "unknown" }
        return avg.map { String(format: "%.1f", $0) }.joined(separator: " ")
    }

    private func attach(_ app: XCUIApplication, named name: String) {
        let shot = XCTAttachment(screenshot: app.screenshot())
        shot.name = name
        shot.lifetime = .keepAlways
        add(shot)
    }


    /// Pulled straight down, the corner drops a bookmark and the page stays.
    private func pullDown(route: String, sideways: Bool) {
        let app = launch(route: route, sideways: sideways)
        let start = rightmostCorner(in: app).coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
        start.press(forDuration: 0.05, thenDragTo: start.withOffset(CGVector(dx: 0, dy: 160)))
        // The upright pull failed now and then (2026-12-28 and 29), each time with
        // the laptop busy, then passed 15 runs in a row. The load at the pull goes
        // with every run, so the next failure says whether load was the cause.
        let load = laptopLoad()
        // A drop opens the new bookmark's card, which hides the rest of the page
        // from the app's tree (seen 2026-12-28), so the card is the first sign.
        let card = app.buttons["Close"].waitForExistence(timeout: 5)
        // The load rides in the picture's name: a text attachment and an empty
        // step both left no trace in the results (tried 2026-12-29).
        attach(app, named: "corner-pulled-down, laptop load \(load)")
        closeCard(in: app)
        XCTAssertTrue(card, "pulling the corner down opened no bookmark's card (laptop load \(load))")
        XCTAssertTrue(folded(in: app).waitForExistence(timeout: 3), "pulling the corner down left the corner unfolded (laptop load \(load))")
        XCTAssertEqual(shownRoute(in: app), "#\(route)", "pulling the corner down turned the page")
        liftLeftovers(in: app)
    }

    /// Carried across, the corner turns the page and drops no bookmark.
    private func carryAcross(route: String, sideways: Bool) {
        let app = launch(route: route, sideways: sideways)
        let start = rightmostCorner(in: app).coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
        // Mostly across, a little down, as a hand turning a page by its corner does.
        start.press(forDuration: 0.05, thenDragTo: start.withOffset(CGVector(dx: -480, dy: 40)))
        let turned = NSPredicate(format: "label BEGINSWITH %@ AND label != %@", "#/hafs-kfqc/p", "#\(route)")
        let waited = XCTWaiter.wait(
            for: [XCTNSPredicateExpectation(predicate: turned, object: app.staticTexts["hifth.route"])],
            timeout: 10
        )
        XCTAssertEqual(waited, .completed, "carrying the corner across did not turn the page")
        sleep(1)
        attach(app, named: "corner-carried-across")
        XCTAssertFalse(app.buttons["Close"].exists, "carrying the corner across opened a bookmark's card")
        // The page now showing is the one turned to, which may hold anything; open
        // the page the corner was pressed on again and look there.
        app.terminate()
        let back = launch(route: route, sideways: sideways, lifting: false)
        if folded(in: back).waitForExistence(timeout: 3) {
            liftLeftovers(in: back)
            XCTFail("carrying the corner across dropped a bookmark on the page it was pressed on")
        }
    }

    // Pages no other test or saved picture opens, so a bookmark left by a run that
    // stopped half way is never in another test's picture.

    func testPullingTheCornerDownSidewaysDropsABookmark() { pullDown(route: "/hafs-kfqc/p411", sideways: true) }
    func testCarryingTheCornerAcrossSidewaysTurnsThePage() { carryAcross(route: "/hafs-kfqc/p413", sideways: true) }
    func testPullingTheCornerDownUprightDropsABookmark() { pullDown(route: "/hafs-kfqc/p415", sideways: false) }
    /// Upright, one page shows and it has no edge strips; the corner itself turns
    /// it (found failing by this test on its first run, 2026-12-28; backlog row
    /// corner-carried-across-upright-turns-nothing, fixed the same week).
    func testCarryingTheCornerAcrossUprightTurnsThePage() { carryAcross(route: "/hafs-kfqc/p417", sideways: false) }
    #endif
}
