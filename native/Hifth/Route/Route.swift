import Foundation

/// A route is the web app's own hash — `#/<edition>/<target>[?query]` — carried
/// unchanged from wherever it came in. The shell adds no grammar of its own:
/// the web router (`packages/core/src/router.ts`) is the one source of truth,
/// and this only checks the *shape* so a bad link is refused here, with the
/// caller told, rather than parsed into nothing on the far side.
///
/// Four doors:
///  - `hifth://…` links (`parse`), while the app runs or to launch it;
///  - `https://hifth.app/read/#/…` links (`parse` too), which Apple hands the
///    iPad and iPhone app instead of the browser (launch item 9);
///  - the `HIFTH_ROUTE` launch variable (`fromEnvironment`), which is how the
///    Makefile and the screenshot targets open a state without a link dialog;
///  - a `--route=` argument (`fromArguments`), the same thing for XCUITest.
///
/// The last two, and the launch language below, are for the laptop's tools
/// only: the build made for the store (the STORE condition, set by
/// `make app-archive`) has none of them, so a reader's app opens where it
/// would anyway, whatever it was started with (launch item 36).
nonisolated enum Route {
    static let scheme = "hifth"
    #if !STORE
    static let environmentKey = "HIFTH_ROUTE"
    static let argumentPrefix = "--route="
    #endif

    /// One mus'haf the app knows by id. `shipped` is whether its pages are in
    /// the build; an unshipped one carries the reason, in plain words.
    struct Edition: Equatable {
        let id: String
        let shipped: Bool
        let reason: String?
    }

    /// The mus'hafs the app knows, in the app's own order — the web app's list,
    /// copied here so a link naming another is refused with a reason. The
    /// OpenAPI file carries the same copy for readers; the tests hold this one
    /// to it, and a core test holds that one to the web app.
    static let editions: [Edition] = [
        Edition(id: "hafs-kfqc", shipped: true, reason: nil),
        Edition(id: "warsh-libya", shipped: false, reason: "licensed for non-commercial use only; needs permission before it can be added"),
        Edition(id: "qalun-libya", shipped: false, reason: "licensed for non-commercial use only; needs permission before it can be added"),
        Edition(id: "hafs-indopak", shipped: false, reason: "no licensed page source yet"),
    ]

    /// The ids a link may actually name today.
    static var shippedEditions: [String] { editions.filter(\.shipped).map(\.id) }

    /// Why this edition id cannot open, in a sentence that names what can; `nil`
    /// when it is one the app ships.
    static func editionProblem(_ id: String) -> String? {
        let shipped = "the app ships " + shippedEditions.joined(separator: ", ")
        guard let edition = editions.first(where: { $0.id == id }) else {
            return "no mus'haf named \"\(id)\"; \(shipped)"
        }
        if edition.shipped { return nil }
        let why = edition.reason.map { " (\($0))" } ?? ""
        return "\(id) is not in the app yet\(why); \(shipped)"
    }

    /// The edition segment of a raw route (`/hafs-kfqc/2:255?…` → `hafs-kfqc`),
    /// before any grammar check, so a caller can say which part was wrong.
    static func editionSegment(of raw: String) -> String? {
        var route = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        if route.hasPrefix("#") { route.removeFirst() }
        guard route.hasPrefix("/") else { return nil }
        let segment = route.dropFirst().split(separator: "/", maxSplits: 1, omittingEmptySubsequences: false).first ?? ""
        return segment.isEmpty ? nil : String(segment.split(separator: "?", maxSplits: 1)[0])
    }

    /// `/hafs-kfqc/2:255?w=3-7` (with or without a leading `#`) → the hash the
    /// web app shows, or `nil` when it is not something the web app would open.
    static func hash(from raw: String) -> String? {
        var route = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        if route.hasPrefix("#") { route.removeFirst() }
        guard route.hasPrefix("/"), !route.contains("#") else { return nil }

        let halves = route.split(separator: "?", maxSplits: 1, omittingEmptySubsequences: false)
        let path = halves[0]
        let query = halves.count > 1 ? String(halves[1]) : nil

        let segments = path.dropFirst().split(separator: "/", omittingEmptySubsequences: false)
        guard segments.count == 2,
              isEdition(String(segments[0])),
              isTarget(String(segments[1]))
        else { return nil }
        if let query, !isQuery(query) { return nil }
        return "#" + route
    }

    /// A `hifth://` link in any of the shapes people paste:
    /// `hifth:///hafs-kfqc/2:255`, `hifth://hafs-kfqc/2:255`,
    /// `hifth://open/#/hafs-kfqc/2:255` (a site link's tail, fragment and all).
    static func parse(_ url: URL) -> String? {
        rawRoute(url).flatMap(hash(from:))
    }

    /// The keys in a link that carry the look-alike verses the reader hopped
    /// through this sitting (the web app writes them; docs/query-params.md).
    static let hopKeys: Set<String> = ["via", "trail"]

    /// The same place and the same way of showing it, without the hops of
    /// this sitting: `#/hafs-kfqc/2:123?via=2:48&open=lookalikes` gives
    /// `#/hafs-kfqc/2:123?open=lookalikes`. For an answer to another app that
    /// asked where the reader is: the reader was not asked, so the path they
    /// followed stays here. It leaves only by a button that says so.
    static func withoutHops(_ hash: String) -> String {
        guard let mark = hash.firstIndex(of: "?") else { return hash }
        let kept = hash[hash.index(after: mark)...]
            .split(separator: "&", omittingEmptySubsequences: true)
            .filter { !hopKeys.contains(String($0.prefix { $0 != "=" })) }
        return kept.isEmpty ? String(hash[..<mark]) : hash[..<mark] + "?" + kept.joined(separator: "&")
    }

    /// The hash a plain link hands the web app for a place the app cannot
    /// find. The web app cannot read it either, so it shows its one line saying
    /// the link goes nowhere. A fixed address, so nothing the link said reaches
    /// the page (backlog: app-link-it-cannot-place).
    static let unplaced = "#/nowhere"

    /// Where a plain link opens: its place; the same place in the mus'haf the
    /// app ships, when it names another (as the site does); `unplaced` when it
    /// names a place the app cannot read; or `nil` when it names none
    /// (`hifth://`, `hifth://open`, the reader on hifth.app with nothing after
    /// it, or an address that is not the reader at all), which only opens the app.
    static func destination(_ url: URL) -> String? {
        guard let raw = rawRoute(url) else { return nil }
        return hash(from: raw) ?? inShippedEdition(raw).flatMap(hash(from:)) ?? unplaced
    }

    /// The site that hands its reader links to the app, and the addresses on
    /// it that are the reader. The site's own file says the same to Apple
    /// (the deploy-site skill writes it), so the support and privacy pages
    /// stay in the browser.
    static let siteHost = "hifth.app"
    static let readerPaths: Set<String> = ["/read", "/read/", "/read/index.html"]

    /// The place part of a link, before any check, or `nil` when the link
    /// names no place. `https://hifth.app/read/#/hafs-kfqc/2:255` gives the
    /// same place the site would read; any other https address, including
    /// another page on hifth.app, another port or another name in front,
    /// names none.
    private static func rawRoute(_ url: URL) -> String? {
        var route: String
        switch url.scheme?.lowercased() {
        case "https":
            guard url.host?.lowercased() == siteHost, url.port == nil, url.user == nil,
                  readerPaths.contains(url.path(percentEncoded: true)),
                  let fragment = url.fragment, fragment.hasPrefix("/")
            else { return nil }
            route = fragment
        case scheme:
            if let fragment = url.fragment, fragment.hasPrefix("/") {
                route = fragment
            } else {
                route = url.path
                if let host = url.host, !host.isEmpty, host != "open" {
                    route = "/" + host + route
                }
                if let query = url.query, !query.isEmpty {
                    route += "?" + query
                }
            }
        default:
            return nil
        }
        return route.isEmpty || route == "/" ? nil : route
    }

    /// `/warsh-libya/p1` → `/hafs-kfqc/p1`: the same place in the mus'haf the
    /// app ships, as the site opens a link naming one it does not have.
    private static func inShippedEdition(_ raw: String) -> String? {
        guard let edition = editionSegment(of: raw), raw.hasPrefix("/" + edition),
              let shipped = shippedEditions.first
        else { return nil }
        return "/" + shipped + raw.dropFirst(1 + edition.count)
    }

    // MARK: - Where and in which language this launch opens

    /// The route the laptop's tools started the app at, or `nil`. Always `nil`
    /// in the store build.
    static func launchRoute() -> String? {
        #if STORE
        return nil
        #else
        return fromEnvironment() ?? fromArguments()
        #endif
    }

    /// The links the laptop's tools started the app with. Always empty in the
    /// store build.
    static func launchLinks() -> [URL] {
        #if STORE
        return []
        #else
        return links()
        #endif
    }

    /// The language the laptop's tools started the app in, or `nil` for the
    /// reader's own. Always `nil` in the store build.
    static func launchLanguage() -> String? {
        #if STORE
        return nil
        #else
        return language()
        #endif
    }

    #if !STORE
    static func fromEnvironment(
        _ environment: [String: String] = ProcessInfo.processInfo.environment
    ) -> String? {
        environment[environmentKey].flatMap(hash(from:))
    }

    static func fromArguments(_ arguments: [String] = CommandLine.arguments) -> String? {
        arguments
            .first { $0.hasPrefix(argumentPrefix) }
            .map { String($0.dropFirst(argumentPrefix.count)) }
            .flatMap(hash(from:))
    }

    static let linksKey = "HIFTH_LINKS"

    /// Links the laptop's tools started the app with (`HIFTH_LINKS`, separated
    /// by spaces), to open in order as if each had arrived as a link. Only
    /// `hifth:` links count. The feature check uses it in the simulator, where
    /// iOS 18.5 asks "Open in 'Hifth'?" on every link sent the usual way and
    /// nothing answers (2026-12-01).
    static func links(
        _ environment: [String: String] = ProcessInfo.processInfo.environment
    ) -> [URL] {
        (environment[linksKey] ?? "")
            .split(whereSeparator: \.isWhitespace)
            .compactMap { URL(string: String($0)) }
            .filter { $0.scheme == "hifth" }
    }

    static let languageKey = "HIFTH_LANG"
    static let languageArgumentPrefix = "--lang="
    /// The interface languages the web app has (its `LOCALE_IDS`).
    static let languages = ["ar", "en"]

    /// A language named for this launch (`HIFTH_LANG`, or `--lang=` for
    /// XCUITest), or `nil`. The web app takes `?lang=` for one visit and never
    /// saves it, so it shows that language even where the reader has picked
    /// another with the app's own button, and leaves their pick as it was.
    static func language(
        _ environment: [String: String] = ProcessInfo.processInfo.environment,
        arguments: [String] = CommandLine.arguments
    ) -> String? {
        let named = environment[languageKey]
            ?? arguments.first { $0.hasPrefix(languageArgumentPrefix) }.map { String($0.dropFirst(languageArgumentPrefix.count)) }
        return named.flatMap { languages.contains($0) ? $0 : nil }
    }
    #endif

    /// The address the shell opens first: the language before the `#`, where
    /// the web app reads it, and the route after it.
    static func startURL(route: String?, language: String?) -> URL {
        var start = BundleFiles.indexURL.absoluteString
        if let language { start += "?lang=" + language }
        if let route { start += route }
        return URL(string: start) ?? BundleFiles.indexURL
    }

    // MARK: - Grammar (mirrors parseHash in the web router, then narrows the
    // edition to what the app ships — the web router takes any name, and would
    // show the Hafs pages under a lying address)

    private static func isEdition(_ s: String) -> Bool {
        shippedEditions.contains(s)
    }

    /// `p<N>`, `s:a`, `s:a-s:a` or `s:a-a`, every number ≥ 1.
    private static func isTarget(_ s: String) -> Bool {
        if s.hasPrefix("p") { return isPositive(s.dropFirst()) }
        let ends = s.split(separator: "-", omittingEmptySubsequences: false)
        guard ends.count == 1 || ends.count == 2, isAyahRef(ends[0]) else { return false }
        if ends.count == 2 {
            return isAyahRef(ends[1]) || isPositive(ends[1])
        }
        return true
    }

    private static func isAyahRef(_ s: Substring) -> Bool {
        let parts = s.split(separator: ":", omittingEmptySubsequences: false)
        return parts.count == 2 && isPositive(parts[0]) && isPositive(parts[1])
    }

    private static func isPositive(_ s: Substring) -> Bool {
        !s.isEmpty && s.allSatisfy(\.isNumber) && s.first != "0"
    }

    /// Only what a serialized query can hold. The keys are the web app's
    /// business; this refuses whitespace, quotes and anything that could not be
    /// part of a hash.
    private static func isQuery(_ s: String) -> Bool {
        s.allSatisfy { c in
            c.isASCII && (c.isLetter || c.isNumber || "-_.~%:,=&+".contains(c))
        }
    }
}
