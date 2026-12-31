import { Component, lazy, Suspense, useState, type ComponentProps, type ComponentType, type ReactNode } from "react";
import { ROOTS } from "../roots-in-build";
import type { RootLens as RootLensImpl } from "./RootLens";
import { PITCH } from "../pitch/pitch";
import { REFERENCES } from "../references/in-build";
import { TEACHERS } from "../teachers/in-build";
import type { MyTeachers as MyTeachersImpl } from "../teachers/MyTeachers";
import type { AskTeacher as AskTeacherImpl } from "../teachers/AskTeacher";
import type { TeacherAnswers as TeacherAnswersImpl, TeacherAnswersTrigger as TeacherAnswersTriggerImpl } from "../teachers/TeacherAnswers";
import type { Library as LibraryImpl, LibraryDoor as LibraryDoorImpl } from "../library/Library";
import type { Contributors as ContributorsImpl, DiscussedIn as DiscussedInImpl, DiscussedInTrigger as DiscussedInTriggerImpl } from "../references/DiscussedIn";

/*
 * Tools that load the first time one is opened, not with the first page.
 *
 * Start-up on a slow phone is mostly download time (the optimizing-performance
 * skill), and these sheets are opened by few readers and never before the page
 * is up. They share one file (./rarely-used.ts), fetched the first time any of
 * them opens; after that every one of them opens at once. The service worker
 * keeps that file for offline use like every other.
 *
 * While the file is on its way the tool shows nothing (a `<Suspense
 * fallback={null}>` around it): no spinner, nothing that moves the page. The
 * sheets are overlays, so their arrival cannot shift what is under them.
 *
 * e2e/lazy-tools.spec.ts fails if any of these slips back into the start-up
 * script, or if opening one on a slow connection breaks anything.
 */

const tools = () => import("./rarely-used");
const wide = () => import("./wide-screen");

// A screen bigger than a phone both ways (so not a phone on its side) fetches
// the wide-screen file once the page is up, without being asked. An iPad held
// upright draws no page-edge strips, so
// otherwise the first squeeze of the Pencil would wait for the file before its
// ring of pens showed. A phone never fetches it (e2e/wide-screen-later.spec.ts).
if (typeof window !== "undefined" && window.matchMedia?.("(min-width: 600px) and (min-height: 600px)").matches) {
  const fetchIt = () => void wide().catch(() => undefined);
  const whenIdle = () =>
    "requestIdleCallback" in window ? requestIdleCallback(fetchIt, { timeout: 2000 }) : setTimeout(fetchIt, 1000);
  if (document.readyState === "complete") whenIdle();
  else addEventListener("load", whenIdle, { once: true });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- React.lazy's own bound
function later<T extends ComponentType<any>>(load: () => Promise<T>) {
  return lazy(async () => ({ default: await load() }));
}

export const Colophon = later(() => tools().then((m) => m.Colophon));
export const RevisionMap = later(() => tools().then((m) => m.RevisionMap));
export const BookmarkShelf = later(() => tools().then((m) => m.BookmarkShelf));
export const NoteShelf = later(() => tools().then((m) => m.NoteShelf));
export const EditionPicker = later(() => tools().then((m) => m.EditionPicker));
/*
 * The "same root" panel has a file of its own, not a place in the shared one:
 * a build without the panel (roots-in-build.ts, off since 2026-12-15) then
 * leaves the import out and its code is not shipped at all. When it comes back
 * on, consider moving it back into ./rarely-used.ts, where it compresses better.
 */
type RootLensProps = ComponentProps<typeof RootLensImpl>;
const NoPanel: ComponentType<RootLensProps> = () => null;
export const RootLens: ComponentType<RootLensProps> = ROOTS
  ? later(() => import("./RootLens").then((m) => m.RootLens))
  : NoPanel;
/* "Discussed in" has its own file for the same reason: a build with no checked reference ships none of it. */
const references = () => import("../references/DiscussedIn");
const NoList: ComponentType<ComponentProps<typeof DiscussedInImpl>> = () => null;
export const DiscussedIn = REFERENCES ? later(() => references().then((m) => m.DiscussedIn)) : NoList;
const NoDoor: ComponentType<ComponentProps<typeof DiscussedInTriggerImpl>> = () => null;
export const DiscussedInTrigger = REFERENCES ? later(() => references().then((m) => m.DiscussedInTrigger)) : NoDoor;
const NoPeople: ComponentType<ComponentProps<typeof ContributorsImpl>> = () => null;
export const Contributors = REFERENCES ? later(() => references().then((m) => m.Contributors)) : NoPeople;
/* My teachers, the same: only a build made with it carries it. */
const NoTeachers: ComponentType<ComponentProps<typeof MyTeachersImpl>> = () => null;
export const MyTeachers = TEACHERS ? later(() => import("../teachers/MyTeachers").then((m) => m.MyTeachers)) : NoTeachers;
/* Asking a teacher, and the answers on a verse: the same switch. */
const answers = () => import("../teachers/TeacherAnswers");
const NoAsk: ComponentType<ComponentProps<typeof AskTeacherImpl>> = () => null;
export const AskTeacher = TEACHERS ? later(() => import("../teachers/AskTeacher").then((m) => m.AskTeacher)) : NoAsk;
const NoAnswers: ComponentType<ComponentProps<typeof TeacherAnswersImpl>> = () => null;
export const TeacherAnswers = TEACHERS ? later(() => answers().then((m) => m.TeacherAnswers)) : NoAnswers;
const NoAnswersDoor: ComponentType<ComponentProps<typeof TeacherAnswersTriggerImpl>> = () => null;
export const TeacherAnswersTrigger = TEACHERS ? later(() => answers().then((m) => m.TeacherAnswersTrigger)) : NoAnswersDoor;
export const VerseNotes = later(() => tools().then((m) => m.VerseNotes));
export const JumpList = later(() => tools().then((m) => m.JumpList));
export const JumpShelf = later(() => tools().then((m) => m.JumpShelf));
export const NoteBox = later(() => tools().then((m) => m.NoteBox));
export const CropSheet = later(() => tools().then((m) => m.CropSheet));
export const WordPartsHost = later(() => tools().then((m) => m.WordPartsHost));
export const BookmarkDrawer = later(() => tools().then((m) => m.BookmarkDrawer));
export const DiffView = later(() => tools().then((m) => m.DiffView));
export const SharedWords = later(() => tools().then((m) => m.SharedWords));
export const HighlightMenu = later(() => tools().then((m) => m.HighlightMenu));
export const MovedCard = later(() => tools().then((m) => m.MovedCard));
/* The "page stopped" card loads with the page; its report panel only once the card shows. */
export const ReportProblem = later(() => tools().then((m) => m.ReportProblem));
/* The go-to box draws nothing until "/" or its button opens it. */
export const Jumper = later(() => tools().then((m) => m.Jumper));
/* The verse's "more" menu draws nothing until a press and hold opens it. */
export const VerseMenu = later(() => tools().then((m) => m.VerseMenu));
/* The verse's menu as a card beside it, look-alikes first: a setting (lookalike-place.ts). */
export const VerseCard = later(() => tools().then((m) => m.VerseCard));
/* What the share sheet holds: the Share button loads with the page, its choices once it opens. */
export const ShareBody = later(() => tools().then((m) => m.ShareBody));
export const ShareInDrawer = later(() => tools().then((m) => m.ShareInDrawer));
/* The tajweed colour key: its switch loads with the page, the key once it is opened. */
export const TajweedLegend = later(() => tools().then((m) => m.TajweedLegend));

/* Only on a computer-sized screen, or by an iPad's Pencil: a phone never fetches ./wide-screen.ts. */
export const PenHomeAt = later(() => wide().then((m) => m.PenHomeAt));
export const EdgeGrabRails = later(() => wide().then((m) => m.EdgeGrabRails));
export const PenHomeBottom = later(() => wide().then((m) => m.PenHomeBottom));
export const PenHomeFloat = later(() => wide().then((m) => m.PenHomeFloat));
export const PenHomeSide = later(() => wide().then((m) => m.PenHomeSide));

/**
 * Where a later-loaded part goes: nothing while its file is on the way, and
 * nothing if the file never comes.
 *
 * A file can fail to come: the reader is offline before the service worker has
 * it, or a publish renamed it while an old copy of the app was open. Without
 * this, the failed load would throw past every part of the app and leave a
 * blank screen; with it, only the one tool is missing, and the page still reads
 * and turns (e2e/lazy-tools.spec.ts aborts the request to check).
 */
export function Later({ children }: { children: ReactNode }): JSX.Element {
  return (
    <Missing>
      <Suspense fallback={null}>{children}</Suspense>
    </Missing>
  );
}

class Missing extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }
  override render(): ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}

/* The library of books is in the pitch build alone, so its import is left out of every other. */
export const Library: ComponentType<ComponentProps<typeof LibraryImpl>> = PITCH
  ? later(() => import("../library/Library").then((m) => m.Library))
  : () => null;
export const LibraryDoor: ComponentType<ComponentProps<typeof LibraryDoorImpl>> = PITCH
  ? later(() => import("../library/Library").then((m) => m.LibraryDoor))
  : () => null;

/**
 * True from the first time `open` is true, and from then on.
 *
 * A sheet that stays mounted while closed keeps its own state between openings
 * (the revision record remembers its scope). Mounting it only once it has been
 * opened keeps that, and still leaves its file unfetched until it is wanted.
 */
export function useOpenedOnce(open: boolean): boolean {
  const [opened, setOpened] = useState(open);
  if (open && !opened) setOpened(true);
  return opened || open;
}
