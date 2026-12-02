import Foundation
import Testing
@testable import Hifth

/// A developer's key (question ㉓ on docs/design/sign-in.md): the key goes to hifth.app once and
/// comes back as a session on the one shared developer account. Apple is never asked about that
/// account, so the app keeps it across launches the way it keeps a reader's. Every key, session
/// and address here is made up.
@Suite("Signing in with a developer's key")
@MainActor
struct DevKeyTests {
    typealias FakeStore = StaySignedInTests.FakeStore
    typealias FakeCheck = StaySignedInTests.FakeCheck

    static let base = URL(string: "https://sign-in.example.test")!
    static let now = Date(timeIntervalSince1970: 1_800_000_000)
    static let devSession = SignIn.Session(token: "made-up-dev-session", expiresAt: 1_900_000_000, appleUser: SignIn.devUser)
    static let readerSession = SignIn.Session(token: "made-up-session", expiresAt: 1_900_000_000, appleUser: "made-up-apple-user")

    final class Ran { var scripts: [(source: String, arguments: [String: Any])] = [] }

    private func model(
        store: FakeStore = FakeStore(),
        check: FakeCheck = FakeCheck(.notFound),
        server: SignInTests.FakeServer? = SignInTests.FakeServer(),
        storeBuild: Bool = false,
        on: Set<AppStatus.Offer> = []
    ) -> (ShellModel, Ran) {
        let ran = Ran()
        let model = ShellModel(launchRoute: nil)
        model.runScript = { ran.scripts.append(($0, $1)) }
        model.sessionStore = store
        model.credentialCheck = check
        model.server = server.map { SignIn.Server(base: Self.base, send: $0.send) }
        model.storeBuild = storeBuild
        model.now = { Self.now }
        if storeBuild {
            let names = on.map { "\"\($0.rawValue)\"" }.joined(separator: ",")
            model.loadStatus = { Data(#"{"format": 1, "on": [\#(names)]}"#.utf8) }
            model.receive(.ready)
        }
        return (model, ran)
    }

    private func ask(_ model: ShellModel, _ ran: Ran, _ name: String, _ text: String? = nil) async -> [String: Any]? {
        let id = "q-\(ran.scripts.count)-\(name)"
        model.receive(.ask(id: id, name: name, text: text))
        await model.lastAsk?.value
        return ran.scripts.first { $0.arguments["id"] as? String == id }?.arguments["answer"] as? [String: Any]
    }

    // MARK: - The call to hifth.app

    @Test("the key goes to the developer address as JSON, alone, and the session comes back marked as the shared account")
    func keyGoesOnce() async throws {
        let fake = SignInTests.FakeServer()
        fake.answers = [(200, #"{"session":"made-up-dev-session","expiresAt":1900000000}"#)]
        let session = try await SignIn.Server(base: Self.base, send: fake.send).devSignIn(key: "  MADE-UP-DEV-CODE \n")
        #expect(session == Self.devSession)
        #expect(fake.requests.count == 1)
        #expect(fake.requests[0].url?.path == "/api/sign-in/dev")
        #expect(fake.requests[0].httpMethod == "POST")
        #expect(fake.body(0) as? [String: String] == ["token": "MADE-UP-DEV-CODE"])
    }

    @Test("a key hifth.app does not know, and an account it will not delete, each get their own word", arguments: [
        (403, #"{"reason":"dev-token-unknown"}"#, "dev-key-unknown"),
        (403, #"{"reason":"shared-account"}"#, "shared-account"),
        (404, #"{"reason":"not-found"}"#, "sign-in-off"),
    ])
    func refusals(status: Int, body: String, reason: String) async {
        let fake = SignInTests.FakeServer()
        fake.answers = [(status, body)]
        await #expect(throws: SignIn.Failure(reason)) {
            _ = try await SignIn.Server(base: Self.base, send: fake.send).devSignIn(key: "MADE-UP-DEV-CODE")
        }
    }

    // MARK: - Staying signed in

    @Test("the shared account is kept at launch without asking Apple, who has never heard of it")
    func keptAtLaunch() async {
        let store = FakeStore(Self.devSession)
        let check = FakeCheck(.notFound)
        #expect(await SignIn.restore(from: store, check: check, now: Self.now) == Self.devSession)
        #expect(check.asked.isEmpty)
        #expect(store.clears == 0)
    }

    @Test("the shared account still ends on its own date")
    func endsOnTime() async {
        let old = SignIn.Session(token: "made-up-dev-session", expiresAt: 1_700_000_000, appleUser: SignIn.devUser)
        let store = FakeStore(old)
        #expect(await SignIn.restore(from: store, check: FakeCheck(.allowed), now: Self.now) == nil)
        #expect(store.kept == nil)
    }

    // MARK: - The page's questions

    @Test("'developer' says 'off' in a store build until the launch file names developer keys, and 'offered' after")
    func offeredOnlyWhenNamed() async {
        let (closed, ranClosed) = model(storeBuild: true, on: [.signIn])
        #expect(await ask(closed, ranClosed, "developer")?["value"] as? String == "off")
        let (open, ranOpen) = model(storeBuild: true, on: [.signIn, .devKeys])
        #expect(await ask(open, ranOpen, "developer")?["value"] as? String == "offered")
    }

    @Test("a laptop trial that names a server offers the key box; a build that names no server does not")
    func laptopTrial() async {
        let (trial, ranTrial) = model()
        #expect(await ask(trial, ranTrial, "developer")?["value"] as? String == "offered")
        let (none, ranNone) = model(server: nil)
        #expect(await ask(none, ranNone, "developer")?["value"] as? String == "off")
    }

    @Test("signed in with a key, 'developer' says 'signed-in'; a reader signed in with Apple hears 'off'")
    func whoIsSignedIn() async {
        let (dev, ranDev) = model(store: FakeStore(Self.devSession))
        #expect(await ask(dev, ranDev, "developer")?["value"] as? String == "signed-in")
        #expect(await ask(dev, ranDev, "account")?["value"] as? String == "signed-in")
        let (reader, ranReader) = model(store: FakeStore(Self.readerSession), check: FakeCheck(.allowed))
        #expect(await ask(reader, ranReader, "developer")?["value"] as? String == "off")
    }

    @Test("'dev-sign-in' signs the device in and keeps the session; the page hears only 'signed-in', never the key or the session")
    func pageSignsIn() async {
        let fake = SignInTests.FakeServer()
        fake.answers = [(200, #"{"session":"made-up-dev-session","expiresAt":1900000000}"#)]
        let store = FakeStore()
        let (model, ran) = model(store: store, server: fake)
        let answer = await ask(model, ran, "dev-sign-in", "MADE-UP-DEV-CODE")
        #expect(answer?["ok"] as? Bool == true)
        #expect(answer?["value"] as? String == "signed-in")
        #expect(store.kept == Self.devSession)
        #expect(model.session == Self.devSession)
        #expect(ran.scripts.allSatisfy {
            let all = "\($0.source) \($0.arguments)"
            return !all.contains("made-up-dev-session") && !all.contains("MADE-UP-DEV-CODE")
        })
    }

    @Test("an empty key asks hifth.app nothing")
    func emptyKey() async {
        let fake = SignInTests.FakeServer()
        let (model, ran) = model(server: fake)
        #expect(await ask(model, ran, "dev-sign-in", "  ")?["error"] as? String == "bad-request")
        #expect(fake.requests.isEmpty)
    }

    @Test("a wrong key leaves the device signed out and tells the page so")
    func wrongKey() async {
        let fake = SignInTests.FakeServer()
        fake.answers = [(403, #"{"reason":"dev-token-unknown"}"#)]
        let store = FakeStore()
        let (model, ran) = model(store: store, server: fake)
        #expect(await ask(model, ran, "dev-sign-in", "MADE-UP-DEV-CODE")?["error"] as? String == "dev-key-unknown")
        #expect(store.kept == nil)
        #expect(model.session == nil)
    }

    @Test("asking to delete the shared account keeps the device signed in and says why")
    func deleteRefused() async {
        let fake = SignInTests.FakeServer()
        fake.answers = [(403, #"{"reason":"shared-account"}"#)]
        let store = FakeStore(Self.devSession)
        let (model, ran) = model(store: store, server: fake)
        #expect(await ask(model, ran, "delete-account")?["error"] as? String == "shared-account")
        #expect(store.kept == Self.devSession)
    }
}
