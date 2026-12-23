#if os(iOS)
import AVFoundation
import Foundation
import Testing
import UIKit
import WebKit
@testable import Hifth

/// The parts of the app that only the iPad and iPhone have. Until 2026-12-23
/// the app's own tests were built for the Mac alone, so none of this code was
/// compiled into a test run, and the Mac tests could only check it by name
/// (SoundTests checks two pieces of text). These run inside the iPad app in
/// the simulator (`make app-unit-test-ipad`; docs/design/the-apps.md, item 9).
///
/// Every test here is synchronous on purpose: building the web view starts the
/// real page loading, and with no pause in the test the page cannot answer
/// while the test is reading what the app sent.
@Suite("The parts only the iPad and iPhone have")
@MainActor
struct IPadOnlyTests {
    final class Ran { var scripts: [(String, [String: Any])] = [] }

    private func model() -> (ShellModel, Ran) {
        let ran = Ran()
        let model = ShellModel(launchRoute: nil)
        model.runScript = { source, arguments in ran.scripts.append((source, arguments)) }
        return (model, ran)
    }

    /// Every setting a reader can give the pencil's double-tap or squeeze. The
    /// last two came with iPadOS 17.5; the app runs from 17.0.
    static var settings: [UIPencilPreferredAction] {
        var all: [UIPencilPreferredAction] = [.ignore, .switchEraser, .switchPrevious, .showColorPalette, .showInkAttributes]
        if #available(iOS 17.5, *) {
            all += [.showContextualPalette, .runSystemShortcut]
        }
        return all
    }

    /// The page's own rule for what a pencil setting does in Hifth.
    static let pencilPage = URL(fileURLWithPath: #filePath)
        .deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()
        .appendingPathComponent("apps/web/src/pencil.ts")

    // MARK: the silent switch

    @Test("the names the app gives its sound are Apple's own names for media and for spoken words")
    func soundNamesAreApples() {
        #expect(Sound.category == AVAudioSession.Category.playback.rawValue)
        #expect(Sound.mode == AVAudioSession.Mode.spokenAudio.rawValue)
    }

    @Test("after set-up the system holds the app's sound as media, so the silent switch does not mute a verse")
    func soundIsSetUp() {
        Sound.setUp()
        let session = AVAudioSession.sharedInstance()
        #expect(session.category == .playback)
        #expect(session.mode == .spokenAudio)
    }

    // MARK: the pencil

    @Test("each pencil setting reaches the page under its own name")
    func pencilNames() {
        #expect(PencilListener.name(of: .ignore) == "ignore")
        #expect(PencilListener.name(of: .switchEraser) == "eraser")
        #expect(PencilListener.name(of: .switchPrevious) == "previous")
        #expect(PencilListener.name(of: .showColorPalette) == "colours")
        #expect(PencilListener.name(of: .showInkAttributes) == "ink")
        if #available(iOS 17.5, *) {
            #expect(PencilListener.name(of: .showContextualPalette) == "palette")
            #expect(PencilListener.name(of: .runSystemShortcut) == "shortcut")
        }
        #expect(Set(Self.settings.map(PencilListener.name(of:))).count == Self.settings.count)
    }

    @Test("every setting name the page acts on is one the app can send")
    func thePageReadsNamesTheAppSends() throws {
        let page = try String(contentsOf: Self.pencilPage, encoding: .utf8)
        let read = Set(page.matches(of: /pref === "([a-z]+)"/).map { String($0.1) })
        #expect(read.count >= 5, "the page's rule was not found in \(Self.pencilPage.lastPathComponent)")
        let sent = Set(Self.settings.map(PencilListener.name(of:)))
        #expect(read.subtracting(sent).isEmpty, "the page waits for \(read.subtracting(sent).sorted()), which the app never sends")
    }

    @Test("the web view carries the pencil's listener, and a double-tap it hears reaches the page")
    @available(iOS, deprecated: 17.5, message: "the older double-tap call, used here because a test cannot make the newer one's argument")
    func theListenerIsAttached() throws {
        let (model, ran) = model()
        let pencil = try #require(model.webView.interactions.compactMap { $0 as? UIPencilInteraction }.first)
        let listener = try #require(pencil.delegate as? PencilListener)
        #expect(listener.model === model)

        listener.pencilInteractionDidTap(pencil)
        #expect(ran.scripts.isEmpty, "a gesture before the page is ready is dropped")

        model.receive(.ready)
        let before = ran.scripts.count
        listener.pencilInteractionDidTap(pencil)
        #expect(ran.scripts.count == before + 1)
        let sent = try #require(ran.scripts.last)
        #expect(sent.0 == ShellModel.pencilScript)
        let gesture = sent.1["e"] as? [String: Any] ?? [:]
        #expect(gesture["kind"] as? String == "doubleTap")
        #expect(gesture["pref"] as? String == PencilListener.name(of: UIPencilInteraction.preferredTapAction))
        #expect(gesture["x"] == nil)
    }

    // MARK: the web view

    @Test("a verse plays on the reader's one press, inside the page, and the page cannot be pinched or dragged about")
    func theWebViewIsSetUpForReading() {
        let (model, _) = model()
        let webView = model.webView
        #expect(webView.configuration.allowsInlineMediaPlayback)
        #expect(webView.configuration.mediaTypesRequiringUserActionForPlayback == [])
        #expect(!webView.configuration.ignoresViewportScaleLimits)
        #expect(!webView.scrollView.isScrollEnabled)
        #expect(!webView.scrollView.bounces)
    }

    @Test("the page is told it is inside the iPad or iPhone app, and which of the two")
    func thePageIsToldTheDevice() throws {
        let (model, _) = model()
        let boot = try #require(model.webView.configuration.userContentController.userScripts.first?.source)
        let device = Bridge.deviceName(isPad: UIDevice.current.userInterfaceIdiom == .pad)
        #expect(!device.isEmpty)
        #expect(boot.contains("\"ios\""))
        #expect(boot.contains("\"\(device)\""))
        #expect(!boot.contains("\"macos\""))
    }
}
#endif
