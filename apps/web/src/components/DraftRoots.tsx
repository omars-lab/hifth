/**
 * The parts of the app that only exist for a scholar's look at our own root
 * table (docs/design/own-root-table.md, step 5): the info panel's choice of
 * root files, and the root panel's credit when it shows the draft.
 *
 * Only the laptop's dev server and the private pitch build use these
 * (`DRAFT_ROOTS_POSSIBLE` in root-source.ts), so a public build drops this
 * module and its words, and its readers download none of it. That is why the
 * words live here and not in the shared message files.
 */
import { useT } from "../i18n";
import { ROOT_SOURCES, rememberRootSource, useRootSource, type RootSource } from "../root-source";
import styles from "./Colophon.module.css";

const WORDS = {
  en: {
    title: "Where the same-root panel's roots come from",
    today: "Today's roots",
    draft: "Our own root table (draft)",
    note:
      "Today's roots: the ones the app has always shown. Our own root table (draft): roots we are building from openly licensed sources, shown here so a scholar can check them before any reader sees them. About 1,600 words are not settled yet, so some words show no root, and the families have no dictionary-form headings.",
    credit: "Draft roots from our own table, built from MASAQ and Camel Morph (CC BY 4.0) and checked by",
  },
  ar: {
    title: "من أين تأتي جذور لوحة الجذر الواحد",
    today: "جذور اليوم",
    draft: "جدول جذورنا (مسودة)",
    note:
      "جذور اليوم: الجذور التي يعرضها التطبيق منذ البداية. جدول جذورنا (مسودة): جذور نبنيها من مصادر مفتوحة الترخيص، تُعرض هنا ليراجعها عالم قبل أن يراها أي قارئ. نحو ١٦٠٠ كلمة لم تُحسم بعد، فبعض الكلمات بلا جذر، ولا عناوين للصيغ المعجمية في العائلات.",
    credit: "جذور مسودة من جدولنا، مبنية من MASAQ وCamel Morph (CC BY 4.0)، ويفحصها",
  },
} as const;

function useWords() {
  const { lang } = useT();
  return lang === "en" ? WORDS.en : WORDS.ar;
}

/** The info panel's choice: today's roots (default) or our own table's draft. */
export function RootSourceChoice() {
  const w = useWords();
  const value = useRootSource();
  const head = "colophon-root-source";
  const label = (choice: RootSource) => (choice === "today" ? w.today : w.draft);
  return (
    <section className={styles.block} aria-labelledby={head}>
      <h3 className={styles.subhead} id={head}>
        {w.title}
      </h3>
      <div className={styles.langRow} role="radiogroup" aria-labelledby={head}>
        {ROOT_SOURCES.map((choice) => (
          <button
            key={choice}
            type="button"
            role="radio"
            className={styles.lang}
            aria-checked={value === choice}
            data-root-source={choice}
            onClick={() => rememberRootSource(choice)}
          >
            {label(choice)}
          </button>
        ))}
      </div>
      <p className={styles.note}>{w.note}</p>
    </section>
  );
}

/** The root panel's credit while it shows the draft: the open sources, not the corpus. */
export function DraftRootsCredit() {
  const w = useWords();
  return (
    <>
      {w.credit}{" "}
      <a href="https://github.com/omars-lab/quran-root-validator" target="_blank" rel="noreferrer">
        quran-root-validator
      </a>
    </>
  );
}
