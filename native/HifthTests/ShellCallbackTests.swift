import Foundation
import Testing
@testable import Hifth

/// What the shell does with an x-callback request once it is parsed: when it
/// answers, with what, and what happens when the page never shows the route.
/// The page is played by hand through `receive`; the answers are collected by
/// a fake opener instead of the system's.
@Suite("Shell answers x-callback requests")
@MainActor
struct ShellCallbackTests {
    private func model() -> (ShellModel, Opened) {
        let opened = Opened()
        let model = ShellModel(launchRoute: nil, callbackTimeout: .milliseconds(200))
        model.openCallback = { opened.urls.append($0) }
        return (model, opened)
    }

    final class Opened { var urls: [URL] = [] }

    private func url(_ s: String) throws -> URL { try #require(URL(string: s)) }

    @Test("open answers once the page shows the route")
    func openAnswersOnRoute() throws {
        let (model, opened) = model()
        model.receive(.ready)
        model.open(try url("hifth://x-callback-url/open?route=/hafs-kfqc/2:255&x-success=a://ok&x-error=a://no"))
        #expect(opened.urls.isEmpty)
        model.receive(.route("#/hafs-kfqc/2:255"))
        #expect(opened.urls.map(\.absoluteString) == [
            "a://ok?route=/hafs-kfqc/2:255&url=https://hifth.app/read/%23/hafs-kfqc/2:255"
        ])
        // Only once: the page reporting the same route again is not a second answer.
        model.receive(.route("#/hafs-kfqc/2:255"))
        #expect(opened.urls.count == 1)
    }

    @Test("open before the page is ready waits, then answers")
    func openWaitsForReady() throws {
        let (model, opened) = model()
        model.open(try url("hifth://x-callback-url/open?route=/hafs-kfqc/p45&x-success=a://ok"))
        model.receive(.ready)
        model.receive(.route("#/hafs-kfqc/p45"))
        #expect(opened.urls.first?.absoluteString.hasPrefix("a://ok?route=/hafs-kfqc/p45") == true)
    }

    @Test("a bad request is answered on the error address, and the page is left alone")
    func badRequest() throws {
        let (model, opened) = model()
        model.receive(.ready)
        model.open(try url("hifth://x-callback-url/open?route=nope&x-success=a://ok&x-error=a://no"))
        #expect(opened.urls.count == 1)
        #expect(opened.urls.first?.absoluteString.hasPrefix("a://no?errorCode=bad-route&errorMessage=") == true)
        model.open(try url("hifth://x-callback-url/nothing?x-error=a://no"))
        #expect(opened.urls.last?.absoluteString.hasPrefix("a://no?errorCode=unknown-action") == true)
    }

    @Test("a route the page never shows is reported as an error, not silence")
    func routeNeverShown() async throws {
        let (model, opened) = model()
        model.receive(.ready)
        model.open(try url("hifth://x-callback-url/open?route=/hafs-kfqc/p600&x-success=a://ok&x-error=a://no"))
        try await Task.sleep(for: .milliseconds(600))
        #expect(opened.urls.map(\.absoluteString) == ["a://no?errorCode=route-not-shown&errorMessage=the%20page%20did%20not%20open%20/hafs-kfqc/p600"])
        // Late is not an answer either.
        model.receive(.route("#/hafs-kfqc/p600"))
        #expect(opened.urls.count == 1)
    }

    @Test("current answers at once when a route is on screen")
    func currentNow() throws {
        let (model, opened) = model()
        model.receive(.ready)
        model.receive(.route("#/hafs-kfqc/2:47-48"))
        model.open(try url("hifth://x-callback-url/current?x-success=a://ok"))
        #expect(opened.urls.map(\.absoluteString) == [
            "a://ok?route=/hafs-kfqc/2:47-48&url=https://hifth.app/read/%23/hafs-kfqc/2:47-48"
        ])
    }

    @Test("current before anything is on screen waits for the first route")
    func currentWaits() throws {
        let (model, opened) = model()
        model.open(try url("hifth://x-callback-url/current?x-success=a://ok"))
        #expect(opened.urls.isEmpty)
        model.receive(.ready)
        #expect(opened.urls.isEmpty)
        model.receive(.route("#/hafs-kfqc/p1"))
        #expect(opened.urls.map(\.absoluteString) == [
            "a://ok?route=/hafs-kfqc/p1&url=https://hifth.app/read/%23/hafs-kfqc/p1"
        ])
    }

    // Any app may ask where the reader is, and the reader is not asked first. So the answer
    // is the place on screen and how it is shown, and never the look-alike verses the reader
    // hopped through this sitting ("via" and "trail" in a link). Those leave only by a button
    // the reader presses that says so: Share trail, Copy trail. Until 2026-12-22 the answer
    // carried them.
    private func answered(_ url: URL) -> [String: String] {
        let items = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems ?? []
        return Dictionary(items.map { ($0.name, $0.value ?? "") }, uniquingKeysWith: { first, _ in first })
    }

    @Test("current answers with the place alone, never the hops of this sitting", arguments: [
        ("#/hafs-kfqc/2:123?via=2:48", "#/hafs-kfqc/2:123"),
        ("#/hafs-kfqc/2:123?via=2:48&open=lookalikes", "#/hafs-kfqc/2:123?open=lookalikes"),
        ("#/hafs-kfqc/2:123?open=lookalikes&trail=2:48,3:10&via=3:10", "#/hafs-kfqc/2:123?open=lookalikes"),
        ("#/hafs-kfqc/2:255?w=3-7", "#/hafs-kfqc/2:255?w=3-7"),
    ])
    func currentLeavesTheHopsOut(_ onScreen: String, _ told: String) throws {
        let (model, opened) = model()
        model.receive(.ready)
        model.receive(.route(onScreen))
        model.open(try url("hifth://x-callback-url/current?x-success=a://ok"))
        let answer = answered(try #require(opened.urls.first))
        #expect(answer["route"] == String(told.dropFirst()))
        #expect(answer["url"] == ShellModel.publicBase + told)
    }

    @Test("current that had to wait for the first route leaves the hops out too")
    func currentWaitingLeavesTheHopsOut() throws {
        let (model, opened) = model()
        model.open(try url("hifth://x-callback-url/current?x-success=a://ok"))
        model.receive(.ready)
        model.receive(.route("#/hafs-kfqc/2:123?via=2:48"))
        let answer = answered(try #require(opened.urls.first))
        #expect(answer["route"] == "/hafs-kfqc/2:123")
        #expect(answer["url"] == ShellModel.publicBase + "#/hafs-kfqc/2:123")
    }

    @Test("open still answers with the route the caller asked for, hops and all")
    func openEchoesWhatWasAsked() throws {
        let (model, opened) = model()
        model.receive(.ready)
        model.open(try url("hifth://x-callback-url/open?route=/hafs-kfqc/2:123?via%3D2:48&x-success=a://ok"))
        model.receive(.route("#/hafs-kfqc/2:123?via=2:48"))
        let answer = answered(try #require(opened.urls.first))
        #expect(answer["route"] == "/hafs-kfqc/2:123?via=2:48")
    }

    @Test("a request with no addresses still does the action, quietly")
    func noAddresses() throws {
        let (model, opened) = model()
        model.receive(.ready)
        model.open(try url("hifth://x-callback-url/open?route=/hafs-kfqc/p2"))
        model.receive(.route("#/hafs-kfqc/p2"))
        model.open(try url("hifth://x-callback-url/current"))
        #expect(opened.urls.isEmpty)
    }

    @Test("a plain link still turns the page, with no answer to anyone")
    func plainLink() throws {
        let (model, opened) = model()
        model.receive(.ready)
        model.open(try url("hifth:///hafs-kfqc/p3"))
        model.receive(.route("#/hafs-kfqc/p3"))
        #expect(opened.urls.isEmpty)
        #expect(model.currentHash == "#/hafs-kfqc/p3")
    }

    // Backlog app-link-it-cannot-place: the shell used to drop a link it could
    // not read, so the reader tapped it and nothing happened. It now hands the
    // page one fixed address, and the page says the link goes nowhere.
    @Test("a plain link to a place the app cannot find is handed on, not dropped")
    func unplacedLinkHandedOn() throws {
        let (model, opened) = model()
        var routes: [String] = []
        model.runScript = { _, args in if let r = args["route"] as? String { routes.append(r) } }
        model.receive(.ready)
        model.open(try url("hifth:///hafs-kfqc/x"))
        model.open(try url("https://hifth.app/read/#/hafs-kfqc/p0"))
        #expect(routes == [Route.unplaced, Route.unplaced])
        #expect(opened.urls.isEmpty)
    }

    @Test("a plain link naming no place only opens the app")
    func emptyLinkTurnsNothing() throws {
        let (model, _) = model()
        var scripts: [String] = []
        model.runScript = { source, _ in scripts.append(source) }
        model.receive(.ready)
        model.open(try url("hifth://open"))
        model.open(try url("https://hifth.app/read/"))
        #expect(scripts.isEmpty)
    }

    // A website link the app hands out starts with the app's public address. The apps open
    // links to the reader on hifth.app and no other site (Route.siteHost), so a link shared
    // from one reader's app must be one the next reader's app opens. Until 2026-12-22 the
    // address was the old website's, and such a link opened a browser there.
    // One case for each shape the share sheet writes: a verse, a passage, chosen words, a
    // verse with its look-alikes showing, a trail after a hop, and a page. In a website link
    // the "?" sits inside the "#" part, so each shape is checked, not only the plain one.
    @Test("a link the app shares is one the app itself opens", arguments: [
        "/hafs-kfqc/2:255", "/hafs-kfqc/2:47-48", "/hafs-kfqc/2:255?w=3-7",
        "/hafs-kfqc/2:48?open=lookalikes", "/hafs-kfqc/2:123?via=2:48", "/hafs-kfqc/p45",
    ])
    func sharedLinkOpensTheApp(_ place: String) throws {
        let shared = try url(ShellModel.publicBase + "#" + place)
        let opened = Route.destination(shared)
        #expect(opened != nil, "\(shared) is not a link the apps open")
        #expect(opened != Route.unplaced, "\(shared) names a place the app cannot read")
        #expect(opened == Route.destination(try url("hifth://" + place)), "the website link and the app's own link open the same place")
        #expect(opened == "#" + place)
    }

    // The link contract names the public site once (x-public-site); the page's link builder
    // writes its site links from it. It must be the address the app itself uses.
    @Test("the link contract names the same public site as the app")
    func contractNamesTheAppsSite() throws {
        let data = try Data(contentsOf: XCallbackTests.specURL)
        let spec = try #require(JSONSerialization.jsonObject(with: data) as? [String: Any])
        #expect(spec["x-public-site"] as? String == ShellModel.publicBase)
    }
}
