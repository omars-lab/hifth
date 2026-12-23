import XCTest

#if os(iOS)
/// Not a check: the camera for walking the app by eye. Opens each route the
/// walker names, upright or sideways, and keeps one picture of each. Skipped
/// unless `make app-walk` names the routes, so `make app-test` never runs it.
final class WalkTests: XCTestCase {
    func testWalkTheRoutes() throws {
        let env = ProcessInfo.processInfo.environment
        let routes = (env["WALK_ROUTES"] ?? "").split(separator: " ").map(String.init)
        try XCTSkipIf(routes.isEmpty, "no WALK_ROUTES: run it with make app-walk ROUTES=…")
        let sideways = env["WALK_SIDEWAYS"] == "1"
        let settle = UInt32(env["WALK_SETTLE"] ?? "") ?? 3
        // The interface language to walk in, over any the app has picked;
        // empty keeps the app's own.
        let locale = env["WALK_LOCALE"] ?? ""
        let language = locale.isEmpty ? [] : ["-AppleLanguages", "(\(locale))", "--lang=\(locale)"]
        if sideways { XCUIDevice.shared.orientation = .landscapeLeft }
        defer { XCUIDevice.shared.orientation = .portrait }
        for (index, route) in routes.enumerated() {
            let app = XCUIApplication()
            app.launchArguments = ["--route=\(route)"] + language
            app.launch()
            // The mirror shows the hash the page settled on, which may be
            // fuller than the route asked for; any hash at all means it is up.
            let label = app.staticTexts["hifth.route"]
            expectation(for: NSPredicate(format: "label BEGINSWITH '#/'"), evaluatedWith: label)
            waitForExpectations(timeout: 20)
            sleep(settle)
            // The web view alone, drawn upright: a whole-screen capture of a
            // turned simulator comes back as a portrait frame, shifted.
            let shot = app.webViews.firstMatch.screenshot().image
            // A sideways walk that took upright pictures checked nothing, and
            // looked as if it had (2026-10-08: every "side-" picture was upright).
            if sideways {
                XCTAssertGreaterThan(shot.size.width, shot.size.height, "\(route): asked for sideways, got an upright picture")
            }
            let picture = XCTAttachment(image: UIGraphicsImageRenderer(size: shot.size).image { _ in shot.draw(at: .zero) })
            // `/hafs-kfqc/2:255?open=commentary` → `side-1-hafs-kfqc_2-255_open-commentary`,
            // the same spelling `make app-shot` gives its files.
            let spelled = route.drop { $0 == "/" }.map { c -> String in
                switch c { case "/", "?", "&": return "_"; case ":", "=": return "-"; default: return String(c) }
            }.joined()
            picture.name = "\(sideways ? "side" : "upright")-\(index + 1)-\(spelled)"
            picture.lifetime = .keepAlways
            add(picture)
            app.terminate()
        }
    }

    /// Not a check: the camera for looking at the app when iPadOS shows it in
    /// part of the screen (beside another app, in Slide Over, or as a small
    /// window). It keeps a picture of the whole screen, the home screen's list
    /// of controls and the web view's place at each step, in the folder `make`
    /// names. iPadOS keeps a window's size across launches, so the look fills
    /// the screen before its first step and again when it ends. Skipped unless
    /// the folder is named, so `make app-test` never runs it.
    func testLookAtASharedScreen() throws {
        let env = ProcessInfo.processInfo.environment
        let out = env["SHARED_SCREEN_OUT"] ?? ""
        try XCTSkipIf(out.isEmpty, "no SHARED_SCREEN_OUT: run it with make app-shared-screen LOOK=…")
        let steps = (env["SHARED_SCREEN_STEPS"] ?? "").split(separator: " ").map(String.init)
        // The app's own language for this launch (`ar` or `en`), and the
        // language the app is told the iPad is in; either may be empty.
        let appLanguage = env["SHARED_SCREEN_LANG"] ?? ""
        let padLanguage = env["SHARED_SCREEN_IPAD_LANG"] ?? ""
        if env["SHARED_SCREEN_SIDEWAYS"] == "1" { XCUIDevice.shared.orientation = .landscapeLeft }
        defer { XCUIDevice.shared.orientation = .portrait }
        let app = XCUIApplication()
        app.launchArguments = ["--route=\(env["SHARED_SCREEN_ROUTE"].flatMap { $0.isEmpty ? nil : $0 } ?? "/hafs-kfqc/p7")"]
            + (padLanguage.isEmpty ? [] : ["-AppleLanguages", "(\(padLanguage))"])
            + (appLanguage.isEmpty ? [] : ["--lang=\(appLanguage)"])
        app.launch()
        let label = app.staticTexts["hifth.route"]
        expectation(for: NSPredicate(format: "label BEGINSWITH '#/'"), evaluatedWith: label)
        waitForExpectations(timeout: 20)
        sleep(2)
        let home = XCUIApplication(bundleIdentifier: "com.apple.springboard")
        let settings = XCUIApplication(bundleIdentifier: "com.apple.Preferences")
        // iPadOS's own window buttons. They are a button until touched and a
        // group after, under one name, and a window that fills the screen has none.
        let buttons = home.descendants(matching: .any)["window-controls:\(env["SHARED_SCREEN_APP"] ?? "com.bytesofpurpose.hifth")"].firstMatch
        func fill() {
            guard buttons.waitForExistence(timeout: 3) else { return }
            buttons.press(forDuration: 1.2)
            let fill = home.buttons["Fill"]
            if fill.waitForExistence(timeout: 3) { fill.tap() }
            sleep(2)
        }
        func keep(_ name: String) throws {
            try XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: "\(out)/\(name).png"))
            try home.debugDescription.write(toFile: "\(out)/\(name)-home.txt", atomically: true, encoding: .utf8)
            try app.debugDescription.write(toFile: "\(out)/\(name)-app.txt", atomically: true, encoding: .utf8)
            let page = app.webViews.firstMatch
            let frame = page.frame
            // iPadOS's window buttons must not sit on anything of the page a
            // finger could press (2026-12-23: they covered the app's name,
            // and in Arabic the mus'haf button). Checked while they are the
            // small closed pill; once held they are a wider group that opens
            // over the app on purpose, and that is not a fault. The page's
            // parts are read in one snapshot: its top bar is the part named
            // `banner`, and its buttons arrive as plain parts, not as buttons.
            var theirs = "none: the window fills the screen"
            var bar = "not looked for"
            var under: [String] = []
            if buttons.exists {
                let pill = buttons.frame
                theirs = "\(Int(pill.minX)),\(Int(pill.minY)) \(Int(pill.width))x\(Int(pill.height))"
                if pill.width <= 70 {
                    var parts: [XCUIElementSnapshot] = []
                    func gather(_ part: XCUIElementSnapshot) {
                        parts.append(part)
                        part.children.forEach(gather)
                    }
                    let whole = try page.snapshot()
                    gather(whole)
                    // A snapshot gives places from the window's corner and the
                    // home screen gives the pill's from the screen's (seen
                    // 2026-12-23: two buttons at the window's foot were
                    // reported under the pill). Move the pill into the
                    // snapshot's own measure before comparing.
                    let pill = pill.offsetBy(dx: whole.frame.minX - frame.minX, dy: whole.frame.minY - frame.minY)
                    // Something to press: it has a name and is no bigger than a wide button.
                    let pressable = parts.filter { !$0.label.isEmpty && $0.frame.width > 0 && $0.frame.width <= 220 && $0.frame.height <= 120 }
                    // A look that finds nothing to press has not looked: fail it.
                    XCTAssertFalse(pressable.isEmpty, "\(name): found none of the page's buttons, so the check has nothing to compare")
                    // iPadOS names the part in the iPad's own language: on an
                    // iPad set to Arabic it is not "banner", and this line said
                    // the bar was hidden while the picture showed it (2026-12-23).
                    let bannerNames: Set<String> = ["banner", "\u{0634}\u{0639}\u{0627}\u{0631}"]
                    if let banner = parts.first(where: { bannerNames.contains($0.label) }) {
                        bar = "\(banner.children.count) parts"
                        XCTAssertFalse(banner.children.isEmpty, "\(name): the top bar is there and holds nothing the test can see")
                    } else {
                        // The look cannot tell the two apart, so it says both.
                        bar = "not found (the app's own full screen hides it, or iPadOS names it in a language this look does not know)"
                    }
                    under = pressable.filter { $0.frame.intersects(pill) }.map(\.label)
                } else {
                    theirs += " (open: not checked)"
                }
            }
            try """
            web view: \(Int(frame.minX)),\(Int(frame.minY)) \(Int(frame.width))x\(Int(frame.height))
            window buttons: \(theirs)
            the top bar: \(bar)
            the app's buttons under them: \(under.isEmpty ? "none" : under.joined(separator: " | "))

            """.write(toFile: "\(out)/\(name)-frame.txt", atomically: true, encoding: .utf8)
            XCTAssertTrue(under.isEmpty, "\(name): iPadOS's window buttons sit on \(under.count) of the app's buttons (\(under.joined(separator: " | ")))")
        }
        fill()
        // A look that ends in a window leaves every later picture of the iPad
        // in that window; SHARED_SCREEN_LEAVE=1 keeps it, for a probe to follow.
        defer { if env["SHARED_SCREEN_LEAVE"] != "1" { fill() } }
        try keep("0-start")
        // Each step is `shrink` (drag the window's resize corner to the middle
        // of the screen, found by its name: with the iPad on its side a drag
        // given as parts of the screen missed it and tucked the app away,
        // 2026-12-23), `drag:x1,y1,x2,y2`, `tap:x,y`, `hold:x,y` (parts of the
        // whole screen, 0 to 1), `menu` (hold iPadOS's window buttons), `label:Name`
        // (tap the control with that name, `_` for a space), `settings`, `app`, or
        // `wait`. One picture after each. A step that cannot be done fails the look.
        for (index, step) in steps.enumerated() {
            let parts = step.split(separator: ":", maxSplits: 1).map(String.init)
            let numbers = (parts.count > 1 ? parts[1] : "").split(separator: ",").compactMap { Double($0) }
            func at(_ x: Double, _ y: Double) -> XCUICoordinate {
                home.coordinate(withNormalizedOffset: CGVector(dx: x, dy: y))
            }
            switch parts[0] {
            case "shrink":
                let corner = home.descendants(matching: .any)["resize-grabber"].firstMatch
                XCTAssertTrue(corner.waitForExistence(timeout: 5), "step \(index + 1): the window has no resize corner")
                corner.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
                    .press(forDuration: 0.4, thenDragTo: at(0.5, 0.6))
            case "drag" where numbers.count == 4:
                at(numbers[0], numbers[1]).press(forDuration: 0.4, thenDragTo: at(numbers[2], numbers[3]))
            case "tap" where numbers.count == 2:
                at(numbers[0], numbers[1]).tap()
            case "hold" where numbers.count == 2:
                at(numbers[0], numbers[1]).press(forDuration: 1.2)
            case "menu":
                XCTAssertTrue(buttons.waitForExistence(timeout: 5), "step \(index + 1): no window buttons to hold; the window fills the screen")
                buttons.press(forDuration: 1.2)
            case "settings":
                settings.activate()
            case "app":
                app.activate()
            case "label" where parts.count > 1:
                let wanted = parts[1].replacingOccurrences(of: "_", with: " ")
                let found = [home, settings, app].lazy
                    .map { $0.descendants(matching: .any)[wanted].firstMatch }
                    .first { $0.waitForExistence(timeout: 2) }
                try XCTUnwrap(found, "step \(index + 1): nothing on the screen is named \(wanted)").tap()
            case "wait":
                break
            default:
                XCTFail("step \(index + 1): \(step) is not a step this look knows")
            }
            sleep(2)
            try keep("\(index + 1)-\(parts[0])")
        }
    }

    /// The probe on the open book (make app-probe SIDEWAYS=1). The app may not
    /// turn itself on an iPad that can share its screen, so this test turns
    /// the simulator, starts the app with the probe's question, and waits for
    /// the answer the app keeps in PROBE_OUT before it quits. Skipped unless
    /// the make target names that file.
    func testProbeOnItsSide() throws {
        let env = ProcessInfo.processInfo.environment
        let out = env["PROBE_OUT"] ?? ""
        try XCTSkipIf(out.isEmpty, "no PROBE_OUT: run it with make app-probe TARGET=ipad SIDEWAYS=1")
        try? FileManager.default.removeItem(atPath: out)
        let locale = env["PROBE_LOCALE"] ?? ""
        let turns = try XCTUnwrap(
            Self.turnTimes(env["PROBE_TURNS"] ?? ""),
            "TURNS must be an even count of rising seconds, so the walk ends on its side")
        XCUIDevice.shared.orientation = .landscapeLeft
        defer { XCUIDevice.shared.orientation = .portrait }
        let app = XCUIApplication()
        app.launchArguments = locale.isEmpty ? [] : ["-AppleLanguages", "(\(locale))", "--lang=\(locale)"]
        app.launchEnvironment = [
            "HIFTH_ROUTE": env["PROBE_ROUTE"] ?? "",
            "HIFTH_PROBE": "1",
            "HIFTH_PROBE_EVAL": env["PROBE_EVAL"] ?? "",
            "HIFTH_PROBE_DELAY_MS": env["PROBE_DELAY_MS"] ?? "2000",
            "HIFTH_PROBE_PATH": out,
            "HIFTH_PROBE_SHOT": env["PROBE_SHOT"] ?? "",
            // A list of steps (make pitch-walk): the app walks them all, then answers.
            "HIFTH_PROBE_STEPS": env["PROBE_STEPS"] ?? "",
        ]
        app.launch()
        // A walk of steps takes far longer than one question: about 15 s a step.
        let walking = !(env["PROBE_STEPS"] ?? "").isEmpty
        let timeout = TimeInterval(env["PROBE_TIMEOUT_S"] ?? "") ?? (walking ? 900 : 180)
        let start = Date()
        var turned = 0
        while !FileManager.default.fileExists(atPath: out), Date().timeIntervalSince(start) < timeout {
            if turned < turns.count, Date().timeIntervalSince(start) >= turns[turned] {
                XCUIDevice.shared.orientation = turned.isMultiple(of: 2) ? .portrait : .landscapeLeft
                turned += 1
            }
            Thread.sleep(forTimeInterval: 0.5)
        }
        if !FileManager.default.fileExists(atPath: out) {
            let picture = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
            picture.name = "probe-no-answer"
            picture.lifetime = .keepAlways
            add(picture)
        }
        let data = try XCTUnwrap(
            FileManager.default.contents(atPath: out),
            "the probe never answered in \(Int(timeout)) s; the app is \(app.state == .notRunning ? "gone" : "still running")")
        let answer = try XCTUnwrap(try JSONSerialization.jsonObject(with: data) as? [String: Any])
        // An answer from an upright page checked nothing, and would look as if
        // it had: the simulator sometimes says it turned and stays upright.
        let viewport = try XCTUnwrap(answer["viewport"] as? [Double])
        XCTAssertGreaterThan(viewport[0], viewport[1], "asked for sideways, the page was \(viewport[0]) x \(viewport[1])")
    }

    /// The seconds at which to turn, read from "12,24"; nil for anything else
    /// than an even count of rising numbers.
    static func turnTimes(_ text: String) -> [TimeInterval]? {
        let parts = text.split(separator: ",").map { $0.trimmingCharacters(in: .whitespaces) }
        let times = parts.compactMap(TimeInterval.init)
        guard times.count == parts.count, times.count.isMultiple(of: 2),
              zip(times, times.dropFirst()).allSatisfy({ $0 < $1 }) else { return nil }
        return times
    }

    // make app-probe TURNS=12,24: the seconds after launch at which the probe
    // turns the iPad upright and back, as when it is handed across a table.
    @MainActor
    func testTurnTimesAreRead() {
        XCTAssertEqual(Self.turnTimes(""), [])
        XCTAssertEqual(Self.turnTimes("12,24"), [12, 24])
        XCTAssertEqual(Self.turnTimes(" 12, 24.5 ,30,40"), [12, 24.5, 30, 40])
        // An odd count would leave it upright, and the answer would be checked
        // as if it came from its side.
        XCTAssertNil(Self.turnTimes("12"))
        XCTAssertNil(Self.turnTimes("12,soon"))
        XCTAssertNil(Self.turnTimes("24,12"))
    }
}
#endif
