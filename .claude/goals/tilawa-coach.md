# Goal: a coach that listens to one verse and helps a student recite it better

*The question this page answers: Can a student recite a verse, see it beside al-Minshawi in Nahawand, and know the one thing to try next?*

**Status: current**, beside the pitch, the App Store launch and the front page. Started 2026-12-29,
when the owner asked for it. How it could work, and what is still open:
`docs/design/maqam-voice-coach.md`.

The student picks a verse, sees which letters are held long and where the length is a choice, hears the reciter, recites, and
sees the two side by side with one thing to try. They may send a take to a teacher.

What it keeps to:

- No Qur'an audio is ever changed. It is only read and compared.
- No recording, and no melody line measured from one, goes in the repo or a public build.
- The tajweed rule comes first; the melody works inside it and is optional.
- No grade and no score. It says on screen that it does not check the words.
- Nothing is sent until the student presses Send.

### Are we on it? (checked 2026-12-29)

Yes, at the start. The screens are drawn and wait for the owner's comments. The first recording is
held and waits for a person to hear it. Nothing in the app is built.

### How to use this page

Take the first open line below that nobody holds. Steps 4 and 5 wait on the owner's comments and on
step 3's numbers.

# Tasks

## Done

- **2026-12-29:** every screen mapped in Figma
  ([the file](https://www.figma.com/design/ViFStBb6wXIpMQC4HC8WhY)): today's app on three sizes, the
  coach on phone and iPad, when things go wrong, and the teacher's side. The pictures come from
  `scripts/shoot-journeys.mjs` and are listed in `docs/design/journeys/`.
- **2026-12-29:** surah 58 held untouched (`packages/etl/scripts/hold-recitation.mjs`). It covers
  58:6 to 58:11, so the first verse is 58:6, not 58:20.
- **2026-12-29:** the ordinary long vowels found over the whole print
  (`packages/etl/scripts/lib/long-vowels.mjs`). A reader still has to look at the list for 58:6.
- **2026-12-29:** how long each kind is held, researched twice and checked against four books. The free
  choice is at the stop, not in the middle of the verse; the screens were corrected.

## Open

1. The owner comments on the screens (`tilawa-coach-screens`) and hears the recording once
   (`tilawa-example-heard`).
2. A qualified reader signs the table of hold lengths (`tilawa-hold-counts`) and checks the
   ordinary long vowels of 58:6 (`tilawa-ordinary-long-vowels`), and mark the words and holds of 58:6.
3. Test the iPad's microphone and the measuring of one letter (`tilawa-microphone-and-holds`).
4. Build the rough coach for one verse, in the owner's private build only.
5. Let a student send one take to a teacher, on the laptop with made-up people.

# Blockers

## Addressed

- **2026-12-29:** no Nahawand recording could be used from YouTube, whose terms forbid downloading.
  The Internet Archive offers one as a direct download.

## Open

- **The owner's ear and comments.** They free the use of the recording and the building of the screens.
- **A qualified reader for the hold lengths.** Frees anyone but the owner seeing them.
- **The rights to al-Minshawi's recordings** (`tilawa-recording-rights`). Frees anyone but the owner
  using the coach.

# Measuring Success

The owner recites 58:6 three ways: plainly, following him, and with one ordinary vowel wrongly
stretched. The coach tells the three apart, and its one tip is one a teacher would agree with.

### How we measure progress

- The six backlog rows whose notes begin "Tilawa coach goal".
- Step 3's numbers, written in the design note.

### The current numbers

| What | Now | Wanted |
|---|---|---|
| Backlog rows not closed | 6 | 0 |
| Verses with an example a person has confirmed | 0 | 1 |
| Ways of reciting the coach tells apart | 0 | 3 |
