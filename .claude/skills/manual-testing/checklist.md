# Parked by-hand checks

Saved for later — nothing here is waiting on the owner today. Highest priority first. Each item
says what to look at, what right looks like, and what test it becomes once it has been checked.
The phone-and-device checks keep their full steps in the validation ledger
(`make validate CHECK=<id>`, or `make guide` to open them on the phone); this list only names them.

Two ways to open the app: this laptop, `make pitch` then `http://localhost:7122/#/hafs-kfqc/...`
(the private demo build, with the Study Quran notes); or the public site,
`https://hifth.app/read/#/hafs-kfqc/...` (no notes).
(The old address, `blog.bytesofpurpose.com/hifth/`, still answers and shows a "moved" card.)

## Parked

1. **The bookmarked corner, in Firefox.** Bookmark a page on a computer, one page and two-page
   (`#/hafs-kfqc/p6?view=one`, `?view=two`). Right: the ribbon hangs from the top of its own page
   near the spine, the folded corner is clear of it and a little darker than the page.
   Already a test (edge-peel spec); by eye only because the look was the complaint.

2. **Walk the demo as a scholar would**, on a phone and on a computer (private build). Open The
   Study Quran's note on a verse, follow a related verse, come back. Right: every step lands where
   you expect and nothing looks unfinished. Each rough edge found becomes its own Playwright test
   of that flow.

3. **The demo on the real iPad, in the app, with the network off.** Plug the iPad in, run
   `make app-web FLAVOUR=pitch`, then `make app-release-ipad DEVICE=<its name>`,
   turn Wi-Fi off, hold it sideways and walk the demo: 2:255's note, 2:48's look-alikes, 18:60's
   note and its link to 18:65 and back. Right: it opens on the page quickly, with no long blank
   screen; the note reads sharp, in the book's typeface; a page turn follows your finger; nothing
   says it needs a connection. The simulator walks all of this by machine, but only the real
   device shows its own speed, its fonts and how a turn feels. Anything wrong becomes an XCUITest
   or Playwright case. The walk to tick through on the iPad itself, with the other iPad-only
   checks below, is `docs/ipad-walk.md`.

4. **Arabic number wording.** Open `docs/design/arabic-number-agreement-review.html` and read the
   counts as they appear in the Arabic interface (best with a hafiz). Right: each count agrees
   with its noun the way a reader would say it. Corrections become unit tests on the wording.

5. **Four phone checks** (steps in the ledger):
   - smooth enough on a real phone — `perf-verdict-on-device`
   - usable with the screen reader — `screen-reader-walkthrough`
   - still works offline after 8 days — `offline-survival-8-day`
   - a two-day revision record lands on the phone — `revision-record-lands-on-a-phone`

   These need a real phone and time, so they stay by hand; each verdict is saved with
   `make record CHECK=<id> RESULT='…'`, and any part a machine can repeat goes into that check's
   `evidence` block.

6. **By-eye placement sitting** (about 60 quick taps: each shows one mark with two boxes; tap the
   box that sits where the print has it). Run `pnpm sit:serve` in the harakat worktree and open
   the page it prints. Its ruling unlocks the per-line bend fix, and it becomes the answer key the
   automated scorer measures against from then on. Ledger: `placement-correction-by-eye`,
   `placement-holds-off-its-own-pages`, `placement-what-kind-of-wrong`.
   Later, a **second person** sits the same trials, so we can see how often two readers agree —
   that agreement is what tells us how far to trust one reader's answer key.

7. **Cloudflare: Always Use HTTPS.** The site still answers on plain http, where the offline app
   does not work. Flip the setting in the Cloudflare dashboard. Once it is on, a check that plain
   http redirects to https replaces this item.

8. **Licensing questions** — the App Store, the page layout's licence, the third upstream source.
   Needs someone qualified to read licences; not needed for the pitch. Answers go into the
   decision records, not tests.
   The licences of the outside sources we check ourselves against, and that our saved copies
   of them hold no Qur'an text, are the ledger check `qul-rulers-terms-and-text-free` (10
   minutes, signed in to the QUL site).

9. **Pinch on a Mac trackpad, inside the Mac app.** `make app-run-mac ROUTE=/hafs-kfqc/p45`,
   then pinch on the page and on the two-page spread. Right: the page zooms under your
   fingers, smoothly, and nothing else on the window zooms with it. Anything wrong becomes an
   XCUITest or Playwright case (issue `mac-trackpad-pinch-unfelt`, design/native-shell.md §⑧ ②).

10. **A kept juz on a phone that would not promise to keep it.** On a phone, keep a juz from the
   packs sheet, then use the phone normally for a week without opening the app. Right: the juz
   is still there offline, or the app says it was cleared and fetches it back on the next visit
   with a connection, without you doing anything. Anything else becomes a Playwright test of
   the "kept juz is gone" notice and its refetch (issue `storage-not-kept`, performance.md ⑰).

11. **A recitation in the iPad app on a slow connection.** The simulator shares the laptop's
   connection, so slow it in System Settings with Apple's Network Link Conditioner (a 600 ms
   delay and a 400 kbps download, the walk's "poor" speed), then run the gap walk in the iPad
   app on its side at `/hafs-kfqc/p600` (the command is in the walk-app skill). Right: every
   gap reads "held" and about 0.03 s, including the long verse 98:4 after the short 98:3. A
   gap read from the network means fetching ahead fell behind; that becomes a unit test of the
   case (issues `run-gap-on-poor-wifi`, `run-gap-short-then-long`, PLAN 63 and 64).

12. **The first Play on the real iPad, just after installing.** Install the pitch build on the
   iPad (`make app-device-install`), open it, hold the surah corner on any page and press Play,
   counting to the first sound. In the simulator that takes about a second even though the
   verse's file is already in hand, and every verse after it starts at once, so the second is
   likely the simulator starting its sound, not the app. Right: under half a second on the real
   iPad. About a second there too means the app should start its sound sooner, and that becomes
   a backlog item with the walk's gap script as its measure.
13. **Turning the real iPad with a note open, and back.** On the pitch build, lay the iPad on
    its side, tap a demo verse so its note opens, then hand it to someone and let it turn upright
    in their hands, then back. The simulator check can only start on its side, not turn mid-walk,
    and the browser test only changes the window's size. Right: the note stays open each way up,
    across the page when upright and over the facing page on its side, with every line of its verse
    in sight above or beside it. Anything else becomes a backlog item and a test.
14. **Dragging the real Mac app's window smaller with a note up, and back.** On the pitch build,
    open the Mac app at a demo verse so its note is up, then drag the window's corner in until it
    shows one page (narrower than about 1024 wide, or shorter than about 740), then back out. The
    browser test only sets the window's size; it cannot drag a real Mac window. Right: the note
    stays open the whole time and every line of its verse stays in sight and clear of it, with no
    flicker between one page and two while the corner moves. Anything else becomes a backlog
    item and a test.

15. **Loading a bookmarks file in the real Mac app.** In the Mac app, save the bookmarks from the
    bookmarks shelf (the save window drops down; save it anywhere), then press the shelf's load button and pick that
    file. The Mac app's window for choosing a file opens on the laptop's own screen and waits for a
    real click, so no automatic walk can drive it without taking over the keyboard and mouse.
    Right: the choose-a-file window drops down from the app's title bar, the file can be picked,
    and the shelf shows the bookmarks it held. Anything else becomes a backlog item and a test
    (docs/design/native-shell.md, item ㉛).

16. ~~**Watching the note move as a recitation crosses the open book.**~~ **Checked by the owner
    2026-11-08: it reads as getting out of the way.** Nothing left to do. On the pitch build, lay
    the iPad on its side, tap a demo verse so its note opens, then play the surah from its corner
    and let it run across two openings. The note moves to the other page each time the recitation
    reaches the page it is over, about once a page. The walk measured where it stands but cannot
    say how the move feels. Right: each move reads as the note getting out of the way, not as a
    note that will not sit still. If it reads as restless, that becomes a backlog item, with a
    smaller note while the recitation plays as the first thing to try (docs/PLAN.md, item 85).
17. **Feeling the page shrink a little when a card opens beside it.** On the laptop, show one
    page, zoom in a step or two, tap 2:45 and open its roots list; on the small iPad on its side,
    open 2:255's note. The page is drawn a little smaller, up to a fifth, so the whole verse
    stands beside the card, and it goes back to your size when the card closes. The tests
    measure the sizes but cannot say how the shrink feels. Right: it reads as the page making
    room, not as the app undoing your zoom. If it feels like the app fighting you, that becomes
    a backlog item, with keeping the size and showing only the verse's start as the first thing
    to try (docs/PLAN.md, items 92 and 93).
18. **Keeping a long surah on a real iPad, on a slow line.** On the iPad, on an ordinary or poor
    wifi, hold Al-Baqarah's name at the top of the page and keep its recitation: about 131 MB in
    286 files. The tests save made-up files in a second; only a real line says how long the real
    ones take, and whether the iPad lets the app keep that much. Right: the count keeps moving,
    Stop stops it, and once it is done the surah plays with the wifi off. If it stalls, or the
    iPad later lets the files go (the info panel then says the surah is incomplete), that becomes
    a backlog item and a test (docs/PLAN.md, item 101).
19. **Double-tapping and squeezing a real Apple Pencil in the iPad app.** On the iPad, with a 2nd
    generation pencil and a Pencil Pro, open a page and try each pencil setting (in the iPad's
    own Settings, Apple Pencil). Right: a squeeze, or a double-tap set to show the tool palette,
    opens Hifth's pens beside the tip when it hovers, and somewhere sensible when it does not; a
    double-tap set to the eraser or the last tool swaps between the last pen used and plain
    selecting; colour palette opens the highlighter's pens; off and run shortcut do nothing. It
    still works after typing in a note or text box, and after the share sheet. The squeeze's
    little buzz feels right; with Scribble on no stroke on the page is lost; an older pencil and
    a finger break nothing. **The two layouts (added 2026-11-11):** the pens open as rings round
    the tip. Squeeze over a verse in the middle of the page, then near each edge, and pick the
    highlighter and one of its pens from the outer ring. Right: your hand covers no pen you
    need, every pen is on the screen, and a touch in the middle of the ring puts the pens away.
    Then choose "A row" under "The pens at the pencil's tip" in the info panel, do the same, and
    say which should be the default (the open question `pencil-pens-as-rings`). Why not a machine: the simulator cannot send either gesture, so the
    tests play the app's side by hand (docs/PLAN.md, item 96; docs/design/pencil-gestures.md).
20. **Grabbing the page's edge through a note with a mouse, in the real Mac app.** On the pitch
    build, `make app-run-mac ROUTE=/hafs-kfqc/2:255`: the note lies over the right page. Put the
    pointer low on that page's outer edge (the hand cursor shows), press and drag towards the
    middle. Right: the note closes and the opening turns back a page; a drag that starts on the
    note's words, away from the edge, scrolls or selects and turns nothing. Why not a machine: a
    drag in the Mac app needs a permission to control it, and the browsers already prove the same
    drag with a mouse (docs/PLAN.md, item 118).

21. **Registering a new device with one command.** Next time a device is added (the add-device
    skill, after you say yes to the slot), run `make app-device-register DEVICE="<its name>"`
    with it plugged in, unlocked and in Developer Mode. Right: the build registers it, `make
    app-devices` then lists it with one fewer slot of its kind, and the app installs and opens.
    Why not a machine: it uses one of Apple's 100 yearly slots, so it runs only for a device you
    actually want added. When it passes, remove the "not yet run" note in the add-device skill.

22. **A screenshot on the real iPad keeps a capture, with its video.** Put on a build from the
    laptop dated 2026-11-13 or later (`make app-release-ipad DEVICE=…`). Take one screenshot with
    the two buttons and one with the Pencil corner swipe, each during a page turn, and count how
    often iOS asks to record the screen. Then `make walk-pull DEVICE=…`. Right: the page it draws
    has each capture with its picture, where you were and a five-second video ending at the
    screenshot; iOS asked once, not on every open; `make walk-pull DEVICE=… CLEAR=1` leaves the
    iPad's folder empty. Why not a machine: the simulator has no screenshot buttons and Apple's
    screen recorder runs only on a real device. The simulator test proves the rest (the walk-app
    skill, "Scripts").
23. **The Arabic names of the rarer harakat.** With the app in Arabic, open a word's parts
    (`#/hafs-kfqc/p7?tool=word`, tap a word) or the mistake pen's question, on words that carry a
    small waw or yeh, a dagger alef, an iqlab meem, a small seen or noon, or the round and long
    zero signs. Right: each name under a sign is what a hafiz or a teacher would call it. The
    common ones (fatha, kasra, damma, sukun, shadda, tanween) are settled; these were written
    without a hafiz to ask. Why not a machine: a test only proves each name is Arabic, not that it
    is the right Arabic. Corrections go in the word list, and the unit test on sign names keeps them.
24. **Reading with the bars hidden, and the Back button, on a real iPad and phone.** In the info
    panel switch "Bars while reading" to "Hide while I read" and "Back button beside the page
    slider" to "On", then recite a page or two (`#/hafs-kfqc/p7`). Right for the bars: they leave
    after a few quiet seconds, a tap brings them back, a swipe turns the page without bringing
    them back, they stay with a pen in hand, and you find the slider again without thinking about
    it. Say whether the page changing size as they come and go is welcome or throws your eye off
    the line. Right for Back: after a jump by the slider, a juz mark or Go to, the button beside
    the slider names the page you left and returns to it. Why not a machine: the tests prove the
    rules; whether it feels right mid-recitation is a judgement. The findings so far are in
    `docs/design/app-layout.md`, items ② and ⑪.
25. **Saving, loading and following links in the sandboxed Mac app.** The Mac store build is
    sandboxed: it may touch only the files the reader picks in the system's own windows. Open it
    with `make app-run-mac CONFIG=Release`. Save the bookmarks from the bookmarks shelf to the
    Desktop, then save them again over that same file; press the shelf's load button and pick it;
    then press a link to the website (the colophon) and the "Report a problem" mail button.
    Right: both saves land (the second replaces the first, with no "not permitted" message), the
    shelf shows the bookmarks it loaded, the website opens in your browser and the mail opens in
    Mail, never inside the app. Why not a machine: each step goes through a window that waits for
    a real click on the laptop's own screen. The automatic walk already proved the sandboxed app
    opens fresh with nothing left over and reaches the recitation over the network (launch item ⑧).
26. **A hifth.app link opening the iPad app.** Only after hifth.app's first upload, and the
    first store build is on the iPad (a test flight build, or one signed by the team). Apple can
    take up to about a day to read the site's new file. In Notes or Messages on the iPad, write
    `https://hifth.app/read/#/hafs-kfqc/2:255` and tap it. Right: the Hifth app opens at that
    verse, not Safari. Then tap `https://hifth.app/` and `https://hifth.app/support`: those open
    in Safari, since the app claims only the reader. Why not a machine: only Apple's servers
    and a real device decide whether a link opens the app; the tests prove the site's file, the
    app's permission and the app's reading of the link each on their own (launch item ⑨).
27. **Clicking a juz mark on the page bar with a real mouse.** On the laptop, open
    `#/hafs-kfqc/p7`, move the mouse to the page bar at the bottom and click "Juz 3", then
    "Juz 30", the way you would to jump. Right: each click opens its juz on the first try, with
    no hunting as the marks spread apart under the mouse. Why not a machine: a test's mouse
    jumps straight to a point and often misses the mark, while a hand homes in; only a
    hand can say whether the spread makes the marks hard to hit (page bar plan, open
    question ①; backlog row pagebar-fisheye-marker-flees).
28. **A recitation with the silent switch on, on a real iPhone or iPad.** Install the app from
    this laptop, turn the silent switch on, open a verse and press play; then take a call while
    it plays. Right: you hear it with the switch on, and it pauses for the call. Why not a
    machine: the simulator has no silent switch, and only an ear can say it was heard (launch
    item 12). Steps in the ledger: `silent-switch-recitation-heard`.
29. **A crash report reaching "Report a problem" on a real iPad.** Run the app from Xcode on a
    real iPad, have Xcode hand it a made-up crash report (Debug menu, Simulate MetricKit
    Payloads), reopen the app and open Report a problem; later, once a test build is out, have a
    tester's copy crash and send it. Right: the report shows in Report a problem, and the
    tester's crash shows in the crash list. While there, press **Copy** and paste into Notes:
    the whole report should arrive (the page has a clipboard inside the apps, measured
    2026-12-22, but no press has been tried). Why not a machine: only a real device receives
    Apple's reports. Steps in the ledger: `device-crash-report-arrives`.
30. **Twenty look-alike pairs against a printed mus'haf.** Take 20 of the pairs the app calls
    look-alikes, look each up in a printed King Fahd Complex mus'haf (with a hafiz if you can),
    and say whether a hafiz would really mix them up. Right: most are genuine look-alikes; every
    verdict, right or wrong, is kept. Why not a machine: whether two verses are confusable is a
    hafiz's judgement (30 to 45 minutes). Steps in the ledger: `edge-spot-audit`.
31. **A developer key typed into the app on a real device.** Once you have made the keys, set
    them on hifth.app and uploaded it: type one key into the Developer key box in the info
    panel and press the button, close and reopen the app, then try Delete my account. Right:
    signed in to the shared account, still signed in after reopening, and delete refused. Why
    not a machine: only the real site with real keys set proves it end to end, and only you
    make and set the keys (sign-in question 23). Steps in the ledger:
    `dev-key-signs-in-on-device`.
32. **The sign-up's verify box on an Android phone.** Open hifth.app in Chrome on an Android
    phone and scroll to the sign-up form. Right: Cloudflare's "verify you are human" box under
    the email box shows its tick box and words whole. Why not a machine: in Chrome's phone mode
    on the laptop its words grow and its foot is cut off, and the box is Cloudflare's sealed
    page, so only a real phone shows what a reader sees (1 minute). Steps in the ledger:
    `notify-check-box-whole-on-android`.
33. **The lines between a word's letters, after they are rebuilt.** Open the Mistake pen on pages
    7, 50 and 300 of a build with the rebuilt lines and click ten words on each, among them the
    crowded ones where letters stack. Right: in each "A letter" tile the dark part is one whole
    letter and nothing of its neighbours. Why not a machine: no check knows where a letter ends
    to a reader's eye; the lines have only a size limit (backlog row
    `letter-lines-have-no-guard`). Last looked at when the lines first shipped; they were
    rebuilt on 2026-12-10.
34. **Page 62 of a printed mus'haf: which juz does its heading name?** Juz 4 begins partway
    down page 62. Look at the heading of page 62 in a printed King Fahd Complex mus'haf, and
    of pages 121, 201 and 502 if you have a minute. Right: we learn whether the print names the
    juz that begins on the page or the one already running, and the app's page heading is held
    to it by a test. Why not a machine: it is a fact about the paper copy (2 minutes). Owed by
    the page-bar decision record.
35. **The first real sign-in, on your iPad.** After sign-in is switched on at hifth.app, in a
    laptop build pointed at it: press Sign in with Apple. Right: Apple's sheet shows and asks
    for no name and no email; the Account section then says you are signed in; it still says so
    after quitting the app, after restarting the iPad and when opened in airplane mode; remove
    Hifth under Sign in with Apple in the iPad's Settings and the next launch is signed out;
    sign in again, then Delete my account, and Apple's settings no longer list Hifth. Also: what
    shows after deleting the app and installing it again, and whether a typed invite code is
    still kept after signing out. Why not a machine: every test plays Apple, the keychain and
    the server with stand-ins; only a real Apple account on a real device proves it (15
    minutes). Owed by the sign-in note's question 14 and the accounts design page; backlog row
    `sign-in-stays-signed-in-on-devices`.
36. **Sharing a verse from the app on a real device.** In a build on your iPad or iPhone: select
    a verse, press Share, then Website link. Right: Apple's share window opens and shows the link
    and the short phrase ("An ayah"); send it to yourself in Messages; the message arrives; a tap
    on it opens the verse, selected, and the link starts with `hifth.app/read/` (since
    2026-12-22; on a device with the app installed the tap should open the app, not the
    browser). Then hop to a look-alike and share again: the window says
    "A mutashabihat trail". Last, open the info panel and tap the link to the designs and
    decisions: the browser opens the design pages (held by a unit test only; never tapped in
    an app). Why not a machine: since 2026-12-23 a test opens Apple's share window
    in the iPad simulator and finds the hifth.app caption in it (`make app-press-test`),
    but no test can send the message, tap it, or run on a real device (5 minutes). Owed by the links design page
    (question ④, whose backlog row `link-checks-three-holes` closed on 2026-12-23; this check stays).
37. **Hifth beside another app, on your real iPad.** In a build on your iPad: open Hifth, then
    put a second app beside it (on iPadOS 17 or 18: Split View, then Slide Over; on iPadOS 26:
    drag the window's corner to make it small, then half the screen). Right: every button in
    the top bar can be read and pressed; on iPadOS 26 the three window buttons stand alone at
    the bar's end and cover nothing; the page can be dragged up to its last line. Do it once
    in Arabic and once in English. Why not a machine: every look so far was the simulator
    (iPadOS 17.4, 18.5 and 26.5), which draws no real glass and has no real fingers
    (5 minutes). Owed by the apps design page, question ⑰.
38. **One line of the book's note on 1:7, in the paper Study Quran.** Open the pitch build's
    note on 1:7 and find the same note in the printed book. Two things on one line that is
    damaged in our page picture: are the two bracketed terms on it slanted in print (the app
    shows them upright, as our picture does), and which word on it has lost its first letter
    in the app. Right: we learn both, and each becomes a row on the private hand list, held by
    a count test. Why not a machine: our only copy of that page is the damaged picture (3
    minutes, with the book in hand). Owed by the knowledge-graph commentary page, question ①.
39. **Is the filled letter the one the tajweed rule is about?** Draw a page with one rule's
    letters filled: `node packages/etl/scripts/probe-letter-cuts.mjs --page 7 --out <a scratch
    folder> --tajweed qalqalah` (the rule names are the data's own: `ghunnah`, `ikhfa`,
    `iqlab`, `idghaam_ghunnah`, `lam_shamsiyyah`, `madd_6`, ...; `all` fills every rule). Pick
    three pages you know well and three rules. Right: every filled letter is the letter that
    rule lands on, and no letter that should be filled is black. A word boxed in orange has no
    dividing lines and stays black on purpose. Why not a machine: the measurement checks letter
    numbers, not ink, and only page 7 (five rules) and four single words were looked at, by
    Claude (2026-12-23). A fill that covers two letters is the letter cut's fault, not the
    rule's (backlog row `letter-cut-two-letters-one-region`); note the verse and word.
    Each wrong letter becomes a named verse in a test (10 minutes). The picture shows the
    print's ink, so it stays in the scratch folder. Owed by the left-out-features page,
    question ①.

## Done

(Items move here with the date and where their test or ledger record is.)
