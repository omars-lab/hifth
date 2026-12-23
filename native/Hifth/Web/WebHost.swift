import SwiftUI
import WebKit

/// The web view, as a SwiftUI view. It is made once by the model and only
/// handed over here; nothing is loaded from an update, which would reload
/// the page under the reader on every state change.
#if os(iOS)
struct WebHost: UIViewRepresentable {
    let model: ShellModel

    func makeUIView(context: Context) -> WKWebView {
        model.webView
    }

    func updateUIView(_ view: WKWebView, context: Context) {}
}
#else
struct WebHost: NSViewRepresentable {
    let model: ShellModel

    func makeNSView(context: Context) -> WKWebView {
        model.webView
    }

    func updateNSView(_ view: WKWebView, context: Context) {}
}
#endif

/// The page, edge to edge, plus the one native element the tests can read: a
/// 1×1 label carrying the route. It is clipped rather than hidden, because an
/// element with no opacity is also absent from the accessibility tree.
struct ShellView: View {
    let model: ShellModel

    var body: some View {
        ZStack(alignment: .topLeading) {
            WebHost(model: model)
                .ignoresSafeArea()
            Text(model.currentHash)
                .font(.system(size: 1))
                .frame(width: 1, height: 1)
                .clipped()
                .accessibilityIdentifier("hifth.route")
                .accessibilityLabel(model.currentHash)
            if model.ready {
                Color.clear
                    .frame(width: 1, height: 1)
                    .accessibilityIdentifier("hifth.ready")
            }
            #if os(iOS)
            WindowButtonsReader(model: model)
            #endif
            #if DEBUG
            // The check card a `check` link opened, top corner, over the page.
            if let card = model.checkCard {
                CheckCardView(card: card, onDone: model.finishCheck, onClose: model.closeCheck)
                    .padding(.top, 56)
                    .padding(.trailing, 12)
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topTrailing)
                    .id(ObjectIdentifier(card))
            }
            // "Add a note" after a walk screenshot: bottom middle, clear of the
            // check card and of the page's own bars at the top.
            if let capture = model.captureNote {
                CaptureNoteBanner(model: model, capture: capture)
                    .padding(.horizontal, 16)
                    .padding(.bottom, 24)
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottom)
                    .id(capture)
            }
            #endif
            // What the launch file says (AppStatus.swift): "please update", or
            // its notice. Bottom middle, always closable, never over the whole page.
            if let words = model.statusWords {
                StatusCard(words: words, arabic: AppStatus.readsArabic, onClose: model.closeStatusCard)
                    .padding(.horizontal, 16)
                    .padding(.bottom, 24)
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottom)
            }
        }
        #if os(macOS)
        .navigationTitle(model.title)
        #endif
    }
}

#if os(iOS)
/// Reads the room iPadOS's own window buttons take in the top corner of the
/// app's window, and hands it to the model each time it changes: the window
/// is resized, tiled to half the screen, put in Slide Over or made to fill the
/// screen. iPadOS 26 and later; before that there are no such buttons and the
/// answer is always none. It draws nothing.
private struct WindowButtonsReader: View {
    let model: ShellModel
    @Environment(\.layoutDirection) private var direction

    var body: some View {
        GeometryReader { geometry in
            Color.clear
                .onChange(of: measured(geometry), initial: true) { _, now in
                    model.windowButtons = now
                }
        }
        .ignoresSafeArea()
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }

    private func measured(_ geometry: GeometryProxy) -> WindowButtons {
        guard #available(iOS 26.0, *) else { return WindowButtons() }
        let corners = geometry.containerCornerInsets
        // The screen the window is on; before the window exists, the first
        // scene's. With neither, the window is taken to fill it: no buttons.
        let scene = model.webView.window?.windowScene
            ?? UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first
        return Bridge.windowButtons(
            leading: corners.topLeading.width,
            trailing: corners.topTrailing.width,
            leftToRight: direction == .leftToRight,
            window: geometry.size,
            screen: scene?.screen.bounds.size ?? geometry.size
        )
    }
}
#endif
