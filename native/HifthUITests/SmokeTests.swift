import XCTest

/// Launches the real app at a route and waits for the shell's own mirror of
/// it. In-page behaviour is Playwright's job (the `ipad` project); these only
/// prove the shell boots, takes a route, and shows what it was asked to.
final class SmokeTests: XCTestCase {
    override func setUp() {
        continueAfterFailure = false
    }

    private func launch(route: String, appearance: String? = nil) -> XCUIApplication {
        let app = XCUIApplication()
        app.launchArguments = ["--route=\(route)"]
        if let appearance { app.launchEnvironment["HIFTH_APPEARANCE"] = appearance }
        app.launch()
        return app
    }

    private func waitForRoute(_ hash: String, in app: XCUIApplication, timeout: TimeInterval = 20) {
        let label = app.staticTexts["hifth.route"]
        let shown = NSPredicate(format: "label == %@", hash)
        expectation(for: shown, evaluatedWith: label)
        waitForExpectations(timeout: timeout)
    }

    private func attach(_ app: XCUIApplication, named name: String) {
        let shot = XCTAttachment(screenshot: app.screenshot())
        shot.name = name
        shot.lifetime = .keepAlways
        add(shot)
    }

    #if os(macOS)
    /// The Page menu's shortcuts reach the page through the shell, not as
    /// keys the page would ignore. Runs under `make app-test-mac-ui`, which
    /// needs Accessibility permission to press keys.
    func testPageMenuTurnsThePage() {
        let app = launch(route: "/hafs-kfqc/p45")
        waitForRoute("#/hafs-kfqc/p45", in: app)
        app.typeKey(.leftArrow, modifierFlags: .command)
        waitForRoute("#/hafs-kfqc/p47", in: app)
        app.menuBars.menuItems["Previous Page"].click()
        waitForRoute("#/hafs-kfqc/p45", in: app)
    }
    #endif

    func testOpensAtAVerse() {
        let app = launch(route: "/hafs-kfqc/2:255")
        waitForRoute("#/hafs-kfqc/2:255", in: app)
        attach(app, named: "verse-2-255")
    }

    /// The desk colour is part of the route (`?field=dark`), not the system
    /// setting; the appearance variable only colours the native chrome.
    func testOpensAtAPageOnTheDarkDesk() {
        let app = launch(route: "/hafs-kfqc/p45?field=dark", appearance: "dark")
        waitForRoute("#/hafs-kfqc/p45?field=dark", in: app)
        attach(app, named: "page-45-dark")
    }

    #if os(iOS)
    /// A `check` link opens the card of steps over the page; each step takes a
    /// ✓ or ✗, and Done closes it. The steps are made up. iOS may ask "Open in
    /// Hifth?" first; the test presses Open.
    func testCheckLinkOpensACard() throws {
        let app = launch(route: "/hafs-kfqc/p7")
        waitForRoute("#/hafs-kfqc/p7", in: app)
        let link = "hifth://x-callback-url/check?id=ui-test&title=Made%20up%20check"
            + "&step=Turn%20the%20page&see=It%20slides%20over&step=Tap%20a%20verse"
        XCUIDevice.shared.system.open(try XCTUnwrap(URL(string: link)))
        let springboard = XCUIApplication(bundleIdentifier: "com.apple.springboard")
        let openButton = springboard.buttons["Open"]
        if openButton.waitForExistence(timeout: 4) { openButton.tap() }

        let done = app.buttons["hifth.check.done"]
        XCTAssertTrue(done.waitForExistence(timeout: 10), "the card never opened")
        XCTAssertTrue(app.staticTexts["Made up check"].waitForExistence(timeout: 3), "the card has no title")
        XCTAssertTrue(app.staticTexts["You should see: It slides over"].exists)
        app.buttons["hifth.check.1.pass"].tap()
        app.buttons["hifth.check.2.fail"].tap()
        XCTAssertTrue(app.staticTexts["2 of 2 answered"].exists)
        attach(app, named: "check-card")

        app.buttons["hifth.check.fold"].tap()
        let unfold = app.buttons["hifth.check.unfold"]
        XCTAssertTrue(unfold.waitForExistence(timeout: 3), "the card did not fold")
        attach(app, named: "check-card-folded")
        unfold.tap()

        done.tap()
        XCTAssertFalse(done.waitForExistence(timeout: 1), "Done did not close the card")
    }

    /// A finger turns the page inside the app, not only in the browser: the
    /// mus'haf reads to the left, so drawing the page to the right brings the
    /// next one, and drawing it back returns.
    func testSwipeTurnsThePage() {
        let app = launch(route: "/hafs-kfqc/p45")
        waitForRoute("#/hafs-kfqc/p45", in: app)
        sleep(2)
        app.webViews.firstMatch.swipeRight()
        waitForRoute("#/hafs-kfqc/p46", in: app)
        app.webViews.firstMatch.swipeLeft()
        waitForRoute("#/hafs-kfqc/p45", in: app)
    }

    /// The same turn with a phone on its side, where the screen is short and
    /// wide and still shows one page. Walked on the iPhone, 2026-12-21
    /// (make app-test ONLY=SmokeTests/testSwipeTurnsThePageOnItsSide IPAD="iPhone 17").
    /// An iPad on its side shows two pages, and there a swipe across the middle
    /// is not meant to turn: the page turns by its outer edge
    /// (testGrabbingTheEdgeThroughANoteTurnsThePage). So this is skipped on an iPad;
    /// run there first, it waited 20 s for a turn that by design never came.
    func testSwipeTurnsThePageOnItsSide() throws {
        try XCTSkipIf(
            UIDevice.current.userInterfaceIdiom == .pad,
            "an iPad on its side shows two pages and turns by its outer edge, not by a swipe")
        XCUIDevice.shared.orientation = .landscapeLeft
        defer { XCUIDevice.shared.orientation = .portrait }
        let app = launch(route: "/hafs-kfqc/p45")
        waitForRoute("#/hafs-kfqc/p45", in: app)
        sleep(2)
        let frame = app.webViews.firstMatch.frame
        XCTAssertGreaterThan(frame.width, frame.height, "asked for sideways, the page was \(frame.width) x \(frame.height)")
        app.webViews.firstMatch.swipeRight()
        waitForRoute("#/hafs-kfqc/p46", in: app)
        sleep(1)
        app.webViews.firstMatch.swipeLeft()
        waitForRoute("#/hafs-kfqc/p45", in: app)
    }

    /// Touching a verse keeps the app open. On the owner's iPad (iPadOS 18.5,
    /// 2026-11-10) the first touch on a verse closed the app with "Invalid
    /// parameter not satisfying: targetNode"; the laptop's simulators then ran
    /// only iOS 17.4 and 26.5, so no test saw it. Run on an 18.5 simulator:
    /// make app-test IPAD="Hifth iPad 18.5" (docs/issues/ipad-crash-on-verse-touch.md).
    func testTouchingAVerseKeepsTheAppOpen() {
        let app = launch(route: "/hafs-kfqc/2:255")
        waitForRoute("#/hafs-kfqc/2:255", in: app)
        sleep(2)
        app.webViews.firstMatch.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
        sleep(3)
        XCTAssertEqual(app.state, .runningForeground, "the app closed when a verse was touched")
        XCTAssertTrue(app.staticTexts["hifth.route"].exists)
    }

    /// Share reaches Apple's own window. A chosen verse, Share, then Website
    /// link: the page hands the link to the app, and the app puts up Apple's
    /// share window. The browser tests stop at the message the page hands
    /// over; until 2026-12-23 no test opened the window itself. The names
    /// are Apple's, read from the simulator on iPadOS 26.5 that day; the
    /// caption is looked for inside Apple's window only, since the page
    /// behind it shows the same link.
    func testShareAVerseOpensApplesShareWindow() {
        let app = launch(route: "/hafs-kfqc/2:255")
        waitForRoute("#/hafs-kfqc/2:255", in: app)
        let share = app.buttons["Share this ayah as a link"]
        XCTAssertTrue(share.waitForExistence(timeout: 20), "the verse's tools never opened")
        share.tap()
        let site = app.buttons["Share the website link"]
        XCTAssertTrue(site.waitForExistence(timeout: 5), "Share did not offer the website link")
        site.tap()
        let window = app.otherElements["ActivityListView"]
        XCTAssertTrue(window.waitForExistence(timeout: 10), "Apple's share window never opened")
        attach(app, named: "share window")
        let caption = window.descendants(matching: .any)["LP.CaptionBar.BottomCaption"]
        XCTAssertTrue(caption.waitForExistence(timeout: 5), "Apple's share window has no caption for what is shared")
        XCTAssertEqual(caption.label, "hifth.app", "Apple's share window is not sharing a hifth.app link")
        app.otherElements["PopoverDismissRegion"].firstMatch.tap()
    }

    /// Saving the bookmarks reaches Apple's save window. A bookmark on the
    /// page, the list of what was opened, Save to a file: the page starts a
    /// download, the app keeps the file, and puts up Apple's window to choose
    /// where it goes, with the bookmarks file's name in Apple's own name box.
    /// Page 333 is one no other test or saved picture opens, and the bookmark
    /// is lifted at the end, because the app's marks stay between runs.
    func testSavingTheBookmarksOpensApplesSaveWindow() {
        let app = launch(route: "/hafs-kfqc/p333")
        waitForRoute("#/hafs-kfqc/p333", in: app)
        let drop = app.buttons["Drop a bookmark on this page"]
        let ribbon = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "Bookmark: ")).firstMatch
        let close = app.buttons["Close"]
        // A run that stopped half way leaves its bookmark; use it, and lift it below.
        if drop.waitForExistence(timeout: 10) {
            drop.tap()
            XCTAssertTrue(close.waitForExistence(timeout: 5), "dropping a bookmark did not open its card")
            close.tap()
        }
        XCTAssertTrue(ribbon.waitForExistence(timeout: 5), "the page has no bookmark to save")

        let opened = app.descendants(matching: .any)["Page 333 · what you have opened"]
        XCTAssertTrue(opened.waitForExistence(timeout: 5), "the top bar has no page button")
        opened.tap()
        let save = app.buttons["Save to a file"]
        XCTAssertTrue(save.waitForExistence(timeout: 10), "the list of what was opened has no Save to a file")
        save.tap()
        let name = app.textFields["DOCPicker.filenameTextField"]
        XCTAssertTrue(name.waitForExistence(timeout: 15), "Apple's save window never opened")
        attach(app, named: "save window")
        XCTAssertEqual(name.value as? String, "hifth-bookmarks", "Apple's save window is not saving the bookmarks file")
        app.buttons["Cancel"].firstMatch.tap()

        // Leave the page as it was found.
        XCTAssertTrue(close.waitForExistence(timeout: 5), "the list did not come back after the save window closed")
        close.tap()
        // The page comes back a beat after the list closes; on a busy laptop the
        // tap came first and found no ribbon (push of 2026-12-28).
        XCTAssertTrue(ribbon.waitForExistence(timeout: 10), "the ribbon was not on the page after the list closed")
        ribbon.tap()
        let lift = app.buttons["Lift this bookmark"]
        XCTAssertTrue(lift.waitForExistence(timeout: 5), "the bookmark's card did not open")
        lift.tap()
        XCTAssertTrue(drop.waitForExistence(timeout: 5), "the bookmark was not lifted")
    }

    /// A walk capture is whole: the app's picture, the trail with the touch
    /// made just before, where the reader was (the page answered, with its
    /// number), and the note typed in the banner. A screenshot cannot be
    /// pressed from a test, so the app is asked for one at start instead; the
    /// rest of the path is the same. The note is made up.
    func testWalkCaptureKeepsPictureTrailPlaceAndNote() throws {
        let folder = URL(fileURLWithPath: NSTemporaryDirectory())
            .appendingPathComponent("walk-capture-ui-\(UUID().uuidString)", isDirectory: true)
        defer { try? FileManager.default.removeItem(at: folder) }
        let app = XCUIApplication()
        app.launchArguments = ["--route=/hafs-kfqc/p7"]
        app.launchEnvironment["HIFTH_WALK_CAPTURE_AT_START"] = folder.path
        app.launchEnvironment["HIFTH_SNAPSHOT_DELAY_MS"] = "6000"
        app.launch()
        waitForRoute("#/hafs-kfqc/p7", in: app)
        sleep(1)
        app.webViews.firstMatch.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()

        let banner = app.descendants(matching: .any)["hifth.capture.note"]
        XCTAssertTrue(banner.waitForExistence(timeout: 15), "no note banner after the capture")
        attach(app, named: "walk-capture-note")
        banner.tap()
        banner.typeText("made up note")
        app.buttons["hifth.capture.done"].tap()
        XCTAssertFalse(banner.waitForExistence(timeout: 2), "Done did not close the banner")
        XCTAssertEqual(app.state, .runningForeground)

        let names = try FileManager.default.contentsOfDirectory(atPath: folder.path)
        XCTAssertEqual(names.count, 1, "one capture, got \(names)")
        let capture = folder.appendingPathComponent(try XCTUnwrap(names.first))
        let files = Set(try FileManager.default.contentsOfDirectory(atPath: capture.path))
        XCTAssertEqual(files, ["picture.png", "trail.jsonl", "where.json", "note.txt"])

        let picture = try Data(contentsOf: capture.appendingPathComponent("picture.png"))
        XCTAssertEqual(Array(picture.prefix(4)), [0x89, 0x50, 0x4E, 0x47], "the picture is not a PNG")
        let trail = try String(contentsOf: capture.appendingPathComponent("trail.jsonl"), encoding: .utf8)
        XCTAssertTrue(trail.contains("\"kind\":\"touch\""), "the tap is not on the trail")
        XCTAssertTrue(trail.contains("\"route\":\"/hafs-kfqc/p7\""), "the page move is not on the trail")

        let place = try XCTUnwrap(
            JSONSerialization.jsonObject(with: Data(contentsOf: capture.appendingPathComponent("where.json"))) as? [String: Any]
        )
        XCTAssertEqual(place["trigger"] as? String, "launch")
        XCTAssertEqual(place["pageAnswered"] as? Bool, true, "the page did not answer")
        XCTAssertNotNil(place["page"] as? Int, "no page number")
        // The tap selects a verse, so the address moves to it, and the
        // capture names that verse.
        let verse = try XCTUnwrap(place["verse"] as? String, "no verse though the tap selected one")
        XCTAssertEqual(place["route"] as? String, "/hafs-kfqc/\(verse)")
        XCTAssertNotEqual((place["build"] as? [String: Any])?["commit"] as? String, "unknown", "no build stamp")
        // Apple's recorder needs a real iPad: here the video is settled as
        // not recorded, and no before.mp4 (checked in `files` above).
        XCTAssertEqual(place["video"] as? String, "simulator", "where.json does not say what happened to the video")
        XCTAssertEqual(
            try String(contentsOf: capture.appendingPathComponent("note.txt"), encoding: .utf8), "made up note\n"
        )
    }

    /// A capture link from the laptop keeps a capture the way a screenshot
    /// does, named by the link and marked as taken by one, with no note
    /// banner; current-to-file writes where the app is beside it. The links
    /// are sent as the laptop sends them (iOS may ask "Open in Hifth?" first).
    func testCaptureLinkKeepsANamedCaptureAndCurrentToFileWritesThePlace() throws {
        let folder = URL(fileURLWithPath: NSTemporaryDirectory())
            .appendingPathComponent("capture-link-ui-\(UUID().uuidString)", isDirectory: true)
        defer { try? FileManager.default.removeItem(at: folder) }
        let app = XCUIApplication()
        app.launchArguments = ["--route=/hafs-kfqc/p7"]
        app.launchEnvironment["HIFTH_WALK_CAPTURE_FOLDER"] = folder.path
        app.launch()
        waitForRoute("#/hafs-kfqc/p7", in: app)
        let springboard = XCUIApplication(bundleIdentifier: "com.apple.springboard")
        func send(_ link: String) throws {
            XCUIDevice.shared.system.open(try XCTUnwrap(URL(string: link)))
            if springboard.buttons["Open"].waitForExistence(timeout: 4) { springboard.buttons["Open"].tap() }
        }

        try send("hifth://x-callback-url/capture?name=UI%20test")
        let whereFile = { () -> URL? in
            let names = (try? FileManager.default.contentsOfDirectory(atPath: folder.path)) ?? []
            return names.filter { $0 != "current.json" }.first.map {
                folder.appendingPathComponent($0).appendingPathComponent("where.json")
            }
        }
        let kept = expectation(for: NSPredicate { _, _ in
            whereFile().map { FileManager.default.fileExists(atPath: $0.path) } ?? false
        }, evaluatedWith: nil)
        wait(for: [kept], timeout: 20)
        XCTAssertFalse(
            app.descendants(matching: .any)["hifth.capture.note"].waitForExistence(timeout: 2),
            "a capture link offered the note banner"
        )
        let place = try XCTUnwrap(
            JSONSerialization.jsonObject(with: Data(contentsOf: try XCTUnwrap(whereFile()))) as? [String: Any]
        )
        XCTAssertEqual(place["trigger"] as? String, "link")
        XCTAssertEqual(place["name"] as? String, "ui-test")
        XCTAssertEqual(place["route"] as? String, "/hafs-kfqc/p7")

        try send("hifth://x-callback-url/current-to-file")
        let current = folder.appendingPathComponent("current.json")
        let written = expectation(for: NSPredicate { _, _ in
            FileManager.default.fileExists(atPath: current.path)
        }, evaluatedWith: nil)
        wait(for: [written], timeout: 20)
        let answer = try XCTUnwrap(JSONSerialization.jsonObject(with: Data(contentsOf: current)) as? [String: Any])
        XCTAssertEqual(answer["route"] as? String, "/hafs-kfqc/p7")
        XCTAssertEqual(answer["url"] as? String, "https://hifth.app/read/#/hafs-kfqc/p7")
        XCTAssertEqual(app.state, .runningForeground)
    }

    /// A pinch only magnifies: it selects no verse and opens no menu. A pinch
    /// that ended on a verse once selected it, because the second finger's lift
    /// counted as a tap, so the page jumped to that verse and its hold menu
    /// opened (found walking the pitch, 2026-10-08).
    func testPinchSelectsNothing() {
        let app = launch(route: "/hafs-kfqc/p45")
        waitForRoute("#/hafs-kfqc/p45", in: app)
        sleep(2)
        app.webViews.firstMatch.pinch(withScale: 2.5, velocity: 2)
        sleep(2)
        attach(app, named: "page-45-after-pinch")
        XCTAssertEqual(app.staticTexts["hifth.route"].label, "#/hafs-kfqc/p45")
    }

    /// With the note tool in hand, a pinch still only magnifies: no note is
    /// pinned and no note box opens. The browser tests pinch with the note
    /// tool in Playwright's WebKit; this pinches with the iPad's own.
    func testPinchWithTheNoteToolPinsNothing() {
        let app = launch(route: "/hafs-kfqc/p45")
        waitForRoute("#/hafs-kfqc/p45", in: app)
        sleep(2)
        let web = app.webViews.firstMatch
        // The pens sit behind Mark up; this test looked for them in the bar
        // and, once they moved, failed before it ever pinched (2026-10-23).
        let markUp = web.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "Mark up")).firstMatch
        XCTAssertTrue(markUp.waitForExistence(timeout: 5), "no Mark up button")
        markUp.tap()
        let note = web.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "Note")).firstMatch
        XCTAssertTrue(note.waitForExistence(timeout: 5), "no Note tool under Mark up")
        note.tap()
        sleep(1)
        XCTAssertEqual(web.textViews.count, 0, "a note box was open before the pinch")
        web.pinch(withScale: 2.5, velocity: 2)
        sleep(2)
        attach(app, named: "page-45-after-note-tool-pinch")
        XCTAssertEqual(web.textViews.count, 0, "the pinch pinned a note")
    }

    /// The zoom readout says what a pinch landed at. It once stayed at 100%
    /// while the page sat many times larger, because only the − and + buttons
    /// told it anything; a press of + then dropped the page to 125% (found
    /// walking the pitch, 2026-10-08).
    func testPinchMovesTheZoomReadout() {
        let app = launch(route: "/hafs-kfqc/p45")
        waitForRoute("#/hafs-kfqc/p45", in: app)
        sleep(2)
        let atFit = app.webViews.staticTexts["100%"]
        XCTAssertTrue(atFit.exists, "the readout starts at 100%")
        app.webViews.firstMatch.pinch(withScale: 2.5, velocity: 2)
        sleep(2)
        attach(app, named: "page-45-readout-after-pinch")
        XCTAssertFalse(atFit.exists, "the readout still says 100% after a pinch")
    }

    /// Sideways, a pinch across the two pages magnifies them; it selects no
    /// verses. Each page is its own surface, so one finger landed on each and
    /// each page read its finger as a one-finger drag: a run of verses across
    /// both pages was selected and the passage panel opened, and nothing
    /// magnified (found walking the pitch, 2026-10-08).
    func testPinchOnTheOpenBookSelectsNothing() {
        XCUIDevice.shared.orientation = .landscapeLeft
        defer { XCUIDevice.shared.orientation = .portrait }
        let app = launch(route: "/hafs-kfqc/p45")
        waitForRoute("#/hafs-kfqc/p45", in: app)
        sleep(3)
        let web = app.webViews.firstMatch
        let atFit = web.staticTexts["100%"]
        XCTAssertTrue(atFit.exists, "the readout starts at 100%")
        web.pinch(withScale: 1.6, velocity: 1)
        sleep(2)
        let shot = web.screenshot().image
        XCTAssertGreaterThan(shot.size.width, shot.size.height, "asked for sideways, got an upright picture")
        let upright = XCTAttachment(image: UIGraphicsImageRenderer(size: shot.size).image { _ in shot.draw(at: .zero) })
        upright.name = "page-45-landscape-after-pinch"
        upright.lifetime = .keepAlways
        add(upright)
        XCTAssertEqual(app.staticTexts["hifth.route"].label, "#/hafs-kfqc/p45", "the pinch selected verses")
        XCTAssertFalse(atFit.exists, "the readout still says 100% after a pinch")
    }

    /// Sideways, the two pages fill the height between the bars. They once
    /// drew as a sliver 28 points wide in the middle of an empty desk, in the
    /// app only: the iPad's own WebKit could not size a page from its height
    /// the way the browsers do (found walking the pitch, 2026-10-08).
    func testLandscapeOpensTheBookFullSize() {
        XCUIDevice.shared.orientation = .landscapeLeft
        defer { XCUIDevice.shared.orientation = .portrait }
        let app = launch(route: "/hafs-kfqc/p45")
        waitForRoute("#/hafs-kfqc/p45", in: app)
        sleep(3)
        // The web view alone, drawn upright: a whole-screen capture of a turned
        // simulator comes back as a portrait frame with the picture shifted.
        let shot = app.webViews.firstMatch.screenshot().image
        // A stuck simulator reports sideways and stays upright, and this test
        // then passed on a portrait page (2026-10-08): restart the simulator.
        XCTAssertGreaterThan(shot.size.width, shot.size.height, "asked for sideways, got an upright picture")
        let upright = UIGraphicsImageRenderer(size: shot.size).image { _ in shot.draw(at: .zero) }
        let picture = XCTAttachment(image: upright)
        picture.name = "page-45-landscape"
        picture.lifetime = .keepAlways
        add(picture)
        let book = Self.bookShareAcrossTheMiddle(of: upright)
        XCTAssertGreaterThan(book, 0.4, "the two pages cover \(Int(book * 100))% of the screen's width")
    }

    /// Sideways with a note open over the right page, a finger that grabs the
    /// page's outer edge through the note closes it and turns: the default
    /// since the owner chose it on 2026-10-23 (knowledge-graph ㉖). The browsers
    /// prove it with a mouse; this is a real touch in the iPad's own WebKit.
    /// Opening at a verse opens its note only in the pitch build (`make
    /// app-web`); in the public one the drag turns a page with no note on it.
    func testGrabbingTheEdgeThroughANoteTurnsThePage() {
        XCUIDevice.shared.orientation = .landscapeLeft
        defer { XCUIDevice.shared.orientation = .portrait }
        let app = launch(route: "/hafs-kfqc/2:255")
        waitForRoute("#/hafs-kfqc/2:255", in: app)
        sleep(3)
        attach(app, named: "note-over-the-edge")
        // Low on the right page's outer edge, where the grab strip is widest:
        // measured in the app on an iPad Pro 13-inch on its side (strip at
        // 1090–1146 across, 91–880 down; the note covers it, 692–1152).
        let web = app.webViews.firstMatch
        let origin = web.coordinate(withNormalizedOffset: .zero)
        let grab = origin.withOffset(CGVector(dx: 1138, dy: 856))
        grab.press(forDuration: 0.05, thenDragTo: origin.withOffset(CGVector(dx: 738, dy: 856)))
        let label = app.staticTexts["hifth.route"]
        // A page, not a verse: a press that hopped along one of the note's links
        // would change the address too.
        expectation(for: NSPredicate(format: "label BEGINSWITH %@", "#/hafs-kfqc/p"), evaluatedWith: label)
        waitForExpectations(timeout: 10)
        sleep(1)
        attach(app, named: "after-the-grab")
    }

    /// The share of the screen's middle row that is not desk. The desk is a
    /// warm tan, red well above blue; the page's paper and its ink are not.
    private static func bookShareAcrossTheMiddle(of image: UIImage) -> Double {
        guard let cg = image.cgImage else { return 0 }
        let width = cg.width, height = cg.height
        var pixels = [UInt8](repeating: 0, count: width * height * 4)
        let drawn = pixels.withUnsafeMutableBytes { buffer -> Bool in
            guard let context = CGContext(
                data: buffer.baseAddress, width: width, height: height, bitsPerComponent: 8,
                bytesPerRow: width * 4, space: CGColorSpaceCreateDeviceRGB(),
                bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
            ) else { return false }
            context.draw(cg, in: CGRect(x: 0, y: 0, width: width, height: height))
            return true
        }
        guard drawn else { return 0 }
        let row = height / 2
        var desk = 0, counted = 0
        for x in 0..<width {
            let i = (row * width + x) * 4
            let red = Int(pixels[i]), green = Int(pixels[i + 1]), blue = Int(pixels[i + 2])
            if red + green + blue < 30 { continue }  // no picture here at all
            counted += 1
            if (140...225).contains(red), red - blue > 40 { desk += 1 }
        }
        return counted == 0 ? 0 : 1 - Double(desk) / Double(counted)
    }
    #endif
}
