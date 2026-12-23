import Foundation
import WebKit

/// What the page may ask the shell for. The web side is `native-bridge.ts`;
/// the two files are one contract, and a message added to one is added to
/// the other in the same change.
enum BridgeMessage: Equatable {
    /// The app's resolver exists: a route set now will turn to the verse.
    case ready
    /// The hash the app is showing, every time it changes.
    case route(String)
    /// The reader tapped share: show the platform's sheet for this link.
    case share(url: String, title: String, text: String)
    /// A question the page waits on (`askApp`). The shell always answers it,
    /// with this id, through `ShellModel.answerScript`, a no included. `text`
    /// is one short line the question may carry, such as the invite code a
    /// tester typed (sign-in step 18); longer than 200 letters and it is cut.
    /// `marks-keep` alone carries a whole marks file for hifth.app (step 21),
    /// kept only up to one letter past the most hifth.app takes, so the app
    /// can tell it is too big without holding all of it.
    case ask(id: String, name: String, text: String? = nil)

    static func longestText(for question: String) -> Int {
        question == "marks-keep" ? SignIn.mostMarksBytes + 1 : 200
    }

    init?(body: Any) {
        guard let dict = body as? [String: Any], let type = dict["type"] as? String else { return nil }
        switch type {
        case "ready":
            self = .ready
        case "route":
            guard let hash = dict["hash"] as? String else { return nil }
            self = .route(hash)
        case "share":
            guard let url = dict["url"] as? String else { return nil }
            self = .share(
                url: url,
                title: dict["title"] as? String ?? "",
                text: dict["text"] as? String ?? ""
            )
        case "ask":
            guard let id = dict["id"] as? String, !id.isEmpty,
                  let name = dict["name"] as? String, !name.isEmpty else { return nil }
            let most = Self.longestText(for: name)
            self = .ask(id: id, name: name, text: (dict["text"] as? String).map { String($0.prefix(most)) })
        default:
            return nil
        }
    }
}

/// The page's one message handler, and the script that tells the page it is
/// inside the shell before any of its own code runs.
final class Bridge: NSObject, WKScriptMessageHandler {
    static let handlerName = "hifth"

    var onMessage: (BridgeMessage) -> Void = { _ in }

    /// Runs at document start, main frame only, so `isNative()` is already
    /// true when the app's first module evaluates.
    /// `appVersion` goes only into the reader's own problem report, which they
    /// see in full before choosing to send it; empty leaves it out.
    /// `deviceReports` is the same: Apple's crash and freeze reports the device
    /// keeps (DeviceReports.summary), shown only in that report.
    /// `device` is "ipad" or "iphone" in the iPad and iPhone app, so the page
    /// offers the Apple Pencil's setting on an iPad only; the Mac app names none.
    static func bootScript(platform: String, publicBase: String, appVersion: String = "", deviceReports: String = "", device: String = "") -> WKUserScript {
        var payload: [String: String] = ["platform": platform, "publicBase": publicBase]
        if !appVersion.isEmpty { payload["appVersion"] = appVersion }
        if !deviceReports.isEmpty { payload["deviceReports"] = deviceReports }
        if !device.isEmpty { payload["device"] = device }
        let json = (try? JSONSerialization.data(withJSONObject: payload)).flatMap { String(data: $0, encoding: .utf8) } ?? "{}"
        return WKUserScript(
            source: "window.__HIFTH_NATIVE__ = Object.freeze(\(json));",
            injectionTime: .atDocumentStart,
            forMainFrameOnly: true
        )
    }

    /// The device's name as the page reads it (`native-bridge.ts`, `device`).
    /// Anything that is not an iPad counts as an iPhone: no Apple Pencil works there.
    nonisolated static func deviceName(isPad: Bool) -> String {
        isPad ? "ipad" : "iphone"
    }

    /// How the page learns the room iPadOS's window buttons take, with `left`
    /// and `right` bound as numbers of points. The top bar's style reads the two
    /// lengths (`.chrome` in App.module.css), and the mark on the root lets a
    /// rule say "in a window with buttons". The page's browser tests run this
    /// very text, read from this file (e2e/chrome-fit.spec.ts), so keep it a
    /// plain literal between the two lines of quotes.
    static let windowButtonsScript = """
    const root = document.documentElement;
    root.style.setProperty("--window-buttons-left", left + "px");
    root.style.setProperty("--window-buttons-right", right + "px");
    root.toggleAttribute("data-window-buttons", left > 0 || right > 0);
    """

    /// What to tell the page about iPadOS's window buttons, from what Apple's
    /// kit reports: the width it asks to be kept clear in the top corner where
    /// reading starts (`leading`) and in the other (`trailing`).
    ///
    /// The page is told left or right, because its own direction follows the
    /// language the reader picked in the app, not the one the kit answers in.
    /// And a window that fills the screen is told of none: iPadOS draws no
    /// buttons there, though its kit still reports the corner (iPadOS 26.5,
    /// 2026-12-23: 66 points at every window size, the full screen included).
    nonisolated static func windowButtons(leading: Double, trailing: Double, leftToRight: Bool, window: CGSize, screen: CGSize) -> WindowButtons {
        let fills = window.width >= screen.width - 0.5 && window.height >= screen.height - 0.5
        if fills { return WindowButtons() }
        let start = max(0, leading.rounded(.up))
        let end = max(0, trailing.rounded(.up))
        return leftToRight ? WindowButtons(left: start, right: end) : WindowButtons(left: end, right: start)
    }

    /// The version as a reader would quote it: `0.1.0 (7)`, the version and the
    /// build number Apple counts, from the app's Info.plist.
    /// Pure, so the app's log can use it from any thread.
    nonisolated static func versionLine(info: [String: Any]) -> String {
        let version = info["CFBundleShortVersionString"] as? String ?? ""
        let build = info["CFBundleVersion"] as? String ?? ""
        if version.isEmpty { return "" }
        return build.isEmpty ? version : "\(version) (\(build))"
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == Self.handlerName, let parsed = BridgeMessage(body: message.body) else { return }
        onMessage(parsed)
    }
}

/// The room iPadOS's own window buttons take at the top of the app's window,
/// in points from its left and right edges; zero where there are none.
struct WindowButtons: Equatable, Sendable {
    var left = 0.0
    var right = 0.0
}
