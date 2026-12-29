// Who may do what to whom on contribute.hifth.app, and when a doubt opens a review. The rules and
// where each comes from are in docs/design/contributor-trust.md; the numbers are Hifth's own
// guesses, so they are all here and nowhere else.
//
// Nothing here reads or writes: each function is given the facts and answers. No answer here ends
// a role or marks a person. The most a count can do is open a review for people to decide.

const DAY = 24 * 60 * 60;

export const SETTINGS = Object.freeze({
  checkedBeforeTrust: 10,
  separateReports: 3,
  seriousErrors: 3,
  countedFor: 365 * DAY,
  timeToAnswer: 14 * DAY,
  peopleToEndARole: 2,
  peopleToClearInvention: 2,
});

/** How a contributor came by a reference. Each but the first two names where. */
export const HOW_OBTAINED = Object.freeze({
  "opened-this-edition": { names: false },
  "saw-a-scan": { names: false },
  "from-another-work": { names: true },
  "told-by-someone": { names: true },
  "a-tool-suggested-it": { names: true },
});

/**
 * Whether two people are linked: one vouched for the other, the same contributor vouched for
 * both, or either declared a tie (teacher, institute, employer, family, a dispute). Being invited
 * by the same admin is no link, or every early contributor would be linked.
 *   vouches: [{ by, for }]    ties: [{ a, b }]
 */
export function linked(a, b, { vouches = [], ties = [] }) {
  if (a === b) return true;
  if (ties.some((t) => (t.a === a && t.b === b) || (t.a === b && t.b === a))) return true;
  const vouchersOf = (x) => vouches.filter((v) => v.for === x).map((v) => v.by);
  const mine = vouchersOf(a);
  const theirs = vouchersOf(b);
  return mine.includes(b) || theirs.includes(a) || mine.some((v) => theirs.includes(v));
}

/** People sorted into circles: anyone linked to anyone in a circle is in it. */
export function circles(people, facts) {
  const out = [];
  for (const person of new Set(people)) {
    const near = out.filter((c) => c.some((x) => linked(x, person, facts)));
    for (const c of near) out.splice(out.indexOf(c), 1);
    out.push([person, ...near.flat()]);
  }
  return out;
}

/**
 * How many separate sources reported different references: each circle counts once, and so does
 * each reference. Pairs them so that as many as possible count (three circles that all reported
 * the same one reference are one, not three).
 */
export function separateReports(reports, facts) {
  const groups = circles(reports.map((r) => r.by), facts);
  const wants = groups.map((c) => [...new Set(reports.filter((r) => c.includes(r.by)).map((r) => r.reference))]);
  const taken = new Map();
  const place = (i, seen) =>
    wants[i].some((ref) => {
      if (seen.has(ref)) return false;
      seen.add(ref);
      if (taken.has(ref) && !place(taken.get(ref), seen)) return false;
      taken.set(ref, i);
      return true;
    });
  return groups.filter((_, i) => place(i, new Set())).length;
}

/**
 * Why a review of this person is due now, or an empty list. It opens by itself: an admin decides
 * what follows, but can't decide that there is nothing to look at.
 *   reports: [{ by, reference, reason, at, from: "contributor" | "reader", found: null | "right" | "wrong", proof }]
 *   errors:  [{ reference, serious, at }], confirmed by someone who opened the pages
 */
export function reviewDue({ person, reports = [], errors = [], now }, facts, settings = SETTINGS) {
  const recent = (x) => x.at > now - settings.countedFor;
  // Not counted: a report with no reason, one already found wrong, a reader's (it re-checks the
  // reference, no more), and the person's own.
  const counted = reports.filter((r) => recent(r) && r.reason?.trim() && r.found !== "wrong" && r.from === "contributor" && r.by !== person);
  const out = [];
  if (counted.some((r) => r.proof === "invention")) out.push("one report says how to prove an invention");
  if (separateReports(counted, facts) >= settings.separateReports) out.push(`${settings.separateReports} separate people reported different references`);
  const wrong = new Set(errors.filter((e) => recent(e) && e.serious).map((e) => e.reference));
  if (wrong.size >= settings.seriousErrors) out.push(`${settings.seriousErrors} serious errors were confirmed`);
  return out;
}

const no = (say) => ({ ok: false, say });
const YES = Object.freeze({ ok: true });

/**
 * May this person open the pages for this reference? `standing` is "new", "trusted" or "admin".
 * When it is being checked again, `questions` are the people whose word is in question: whoever
 * reported it and whoever confirmed it before.
 */
export function mayCheck({ checker, giver, invitedBy, questions = [] }, facts) {
  if (checker.id === giver) return no("You gave this one. Someone else has to open the pages.");
  if (!["trusted", "admin"].includes(checker.standing)) return no("Checking opens once you are trusted.");
  // The starting rule: while admins do the checking, it is the one who did not invite the giver.
  if (checker.id === invitedBy) return no("You let in the person who gave this, so someone else has to check it.");
  if (questions.includes(checker.id)) return no("You reported this one or checked it before, so someone else has to open the pages.");
  if (linked(checker.id, giver, facts)) return no("You and the person who gave this are linked, so someone else has to check it.");
  return YES;
}

/** May this person vouch for that one? A vouch opens an application and does nothing else. */
export function mayVouch({ voucher, person }) {
  if (voucher.id === person) return no("You can't vouch for yourself.");
  if (voucher.standing !== "trusted" && voucher.standing !== "admin") return no("Vouching opens once you are trusted.");
  if (voucher.vouchingPaused) return no("Your vouching is paused while someone you vouched for is looked at.");
  return YES;
}

/** May this admin make that person trusted? The second yes, apart from the one that let them in. */
export function mayMakeTrusted({ admin, person, checked, openQuestions, invitedBy }, facts, settings = SETTINGS) {
  if (admin.standing !== "admin") return no("Only an admin decides this.");
  if (admin.id === person) return no("You can't decide about yourself.");
  if (invitedBy === admin.id) return no("You let this person in, so the second yes has to come from someone else.");
  if (linked(admin.id, person, facts)) return no("You and this person are linked, so another admin has to decide.");
  if (openQuestions > 0) return no("One of their references is still being looked at.");
  if (checked < settings.checkedBeforeTrust) return no(`They have ${checked} checked references. It takes ${settings.checkedBeforeTrust}.`);
  return YES;
}

/**
 * May this person's role be ended? Two people who are not linked to them agree, and the person
 * has answered or had the time to.
 *   yeses: [{ id, standing }] with standing "admin" or "adviser"
 */
export function mayEndRole({ person, yeses, invitedBy, toldAt, answered, now }, facts, settings = SETTINGS) {
  if (!toldAt) return no("They have to be told first, with the reasons.");
  if (!answered && now < toldAt + settings.timeToAnswer) return no("They still have time to answer.");
  const free = new Set(yeses.filter((y) => ["admin", "adviser"].includes(y.standing) && y.id !== invitedBy && !linked(y.id, person, facts)).map((y) => y.id));
  if (free.size < settings.peopleToEndARole) return no(`${settings.peopleToEndARole} people who are not linked to them have to agree.`);
  return YES;
}

/** The references to look at again after a finding about a person: their ids. */
export function lookAgain({ cause, since, references }) {
  if (cause === "invention") return references.map((r) => r.id);
  if (cause === "decline") return references.filter((r) => r.givenOn === undefined || r.givenOn >= since).map((r) => r.id);
  if (cause === "hid-how-obtained") return references.filter((r) => r.howObtained === "opened-this-edition").map((r) => r.id);
  throw new Error(`no rule for the cause "${cause}"`);
}

/** What readers may see of the people behind a reference. A name goes while it is checked again. */
export function shownNames({ state, giver, checker }) {
  const hidden = "a contributor known to Hifth";
  if (state !== "checked") return null;
  return { giver: giver.showName ? giver.name : hidden, checker: checker.showName ? checker.name : hidden };
}
