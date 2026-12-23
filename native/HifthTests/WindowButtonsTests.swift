import CoreGraphics
import Foundation
import Testing
@testable import Hifth

/// iPadOS 26 and later draw three window buttons (close, minimise, full
/// screen) over the top-left corner of an app's window that does not fill the
/// screen. Seen 2026-12-23 in the iPad simulator on 26.5: they sat on the app's
/// name in English and on the mus'haf button in Arabic. The page cannot see
/// them, so the app measures the corner and tells the page the room they take.
/// These hold what it tells, and when. The numbers are the ones the simulator gave.
@Suite("Shell tells the page about iPadOS's window buttons")
@MainActor
struct WindowButtonsTests {
    final class Ran { var scripts: [(String, [String: Any])] = [] }

    private func model() -> (ShellModel, Ran) {
        let ran = Ran()
        let model = ShellModel(launchRoute: nil)
        model.runScript = { source, arguments in ran.scripts.append((source, arguments)) }
        return (model, ran)
    }

    @Test("the room the window buttons take goes to the page as the side of the screen they are on")
    func windowButtonsSide() {
        let small = CGSize(width: 375, height: 486)
        let screen = CGSize(width: 1032, height: 1376)
        #expect(Bridge.windowButtons(leading: 66, trailing: 0, leftToRight: true, window: small, screen: screen) == WindowButtons(left: 66, right: 0))
        // Apple's kit names the corner by reading direction; the page is told left or right.
        #expect(Bridge.windowButtons(leading: 66, trailing: 0, leftToRight: false, window: small, screen: screen) == WindowButtons(left: 0, right: 66))
        // A part of a point rounds up: the bar clears the buttons, never most of them.
        #expect(Bridge.windowButtons(leading: 65.2, trailing: 0, leftToRight: true, window: small, screen: screen) == WindowButtons(left: 66, right: 0))
    }

    @Test("a window that fills the screen is told of no buttons: iPadOS draws none there, though its kit still reports the corner")
    func windowButtonsFullScreen() {
        let screen = CGSize(width: 1032, height: 1376)
        #expect(Bridge.windowButtons(leading: 66, trailing: 0, leftToRight: true, window: screen, screen: screen) == WindowButtons())
        // Half the screen is as tall as the screen less the dock's strip, and narrower: it has buttons.
        #expect(Bridge.windowButtons(leading: 66, trailing: 0, leftToRight: true, window: CGSize(width: 511, height: 1253), screen: screen) == WindowButtons(left: 66, right: 0))
        // Slide Over is narrower only.
        #expect(Bridge.windowButtons(leading: 66, trailing: 0, leftToRight: true, window: CGSize(width: 375, height: 1376), screen: screen) == WindowButtons(left: 66, right: 0))
    }

    @Test("the script that tells the page sets both sides and marks the root, and nothing is built into its text")
    func windowButtonsScript() {
        let script = Bridge.windowButtonsScript
        #expect(script.contains("--window-buttons-left"))
        #expect(script.contains("--window-buttons-right"))
        #expect(script.contains("data-window-buttons"))
        // The numbers arrive as bound arguments named left and right, never pasted in.
        #expect(script.contains("left + \"px\""))
        #expect(script.contains("right + \"px\""))
        #expect(!script.contains("66"))
    }

    @Test("the page is told once it is ready, and again each time the room changes")
    func toldAtReadyAndOnChange() {
        let (model, ran) = model()
        // Measured before the page is up: kept, not sent to a page that is not there.
        model.windowButtons = WindowButtons(left: 66, right: 0)
        #expect(ran.scripts.isEmpty)
        model.receive(.ready)
        #expect(ran.scripts.count == 1)
        #expect(ran.scripts.first?.0 == Bridge.windowButtonsScript)
        #expect(ran.scripts.first?.1["left"] as? Double == 66)
        #expect(ran.scripts.first?.1["right"] as? Double == 0)
        // The same measure again says nothing new.
        model.windowButtons = WindowButtons(left: 66, right: 0)
        #expect(ran.scripts.count == 1)
        // The window fills the screen: the page is told the buttons are gone.
        model.windowButtons = WindowButtons()
        #expect(ran.scripts.count == 2)
        #expect(ran.scripts.last?.1["left"] as? Double == 0)
    }

    @Test("a window with no buttons costs the page nothing at ready")
    func nothingSentWithoutButtons() {
        let (model, ran) = model()
        model.receive(.ready)
        #expect(ran.scripts.isEmpty)
    }
}
