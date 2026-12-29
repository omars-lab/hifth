// Reads a spreadsheet of references: a CSV file, or cells copied from a sheet and pasted. It only
// reads. Every row it can't read says why, and nothing is guessed or left out in silence. The
// server checks each row again by the app's own rules.

/** "2:30" or "2:30-39" as the record's keys. */
export function readVerse(text) {
  const m = /^\s*(\d+)\s*:\s*(\d+)(?:\s*[-–]\s*(?:(\d+)\s*:\s*)?(\d+))?\s*$/.exec(text);
  if (!m || (m[3] && Number(m[3]) !== Number(m[1]))) throw new Error("Write the verse like 2:30, or a range in one surah like 2:30-39.");
  const key = (ayah) => `quran/hafs-kfqc/${Number(m[1])}:${Number(ayah)}`;
  return { verse: key(m[2]), ...(m[4] ? { through: key(m[4]) } : {}) };
}

/** The columns, by the names people give them. */
const COLUMNS = {
  verse: ["verse", "verses", "ayah", "ayat", "الآية", "آية"],
  volume: ["volume", "vol", "المجلد", "الجزء"],
  pages: ["page", "pages", "الصفحة", "الصفحات"],
  from: ["first page", "from", "page from"],
  to: ["last page", "to", "page to"],
  section: ["heading", "chapter", "section", "العنوان", "الباب"],
  relation: ["relation", "what it does", "العلاقة"],
  note: ["note", "notes", "ملاحظة"],
};
const RELATIONS = { story: "story", explains: "explains", explain: "explains", cites: "cites", cite: "cites", discusses: "discusses", discuss: "discusses" };

/** Cells, from commas, semicolons or tabs; a quoted cell may hold any of them, or a new line. */
export function cells(text) {
  const clean = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const head = clean.split("\n", 1)[0];
  const mark = head.includes("\t") ? "\t" : head.split(";").length > head.split(",").length ? ";" : ",";
  const out = [[""]];
  let quoted = false;
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i];
    const row = out.at(-1);
    if (quoted) {
      if (c !== '"') row[row.length - 1] += c;
      else if (clean[i + 1] === '"') row[row.length - 1] += clean[++i];
      else quoted = false;
    } else if (c === '"' && row.at(-1).trim() === "") {
      row[row.length - 1] = "";
      quoted = true;
    } else if (c === mark) row.push("");
    else if (c === "\n") out.push([""]);
    else row[row.length - 1] += c;
  }
  if (quoted) throw new Error("A quote mark is opened and never closed. Save the sheet as CSV again, or paste the cells.");
  return out.map((r) => r.map((c) => c.trim()));
}

/** "Jan" or "1/5/2027": pages like 1-5 that a spreadsheet took for a date. A roman number is a page. */
const MONTH = /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i;
const madeADate = (page) => page !== undefined && (MONTH.test(page) || /\d[/.]\d/.test(page));

/** Text from a file. Saved in another alphabet's old coding, its letters can't be read back, so it is refused. */
export function readText(bytes) {
  const text = new TextDecoder().decode(bytes);
  if (text.includes("\uFFFD")) throw new Error('Some letters in this file can\'t be read. Save it as "CSV UTF-8", or paste the cells instead.');
  return text;
}

/**
 * The rows, each { line, verse, reference } or { line, verse, problem }. `line` is the row's number
 * in the sheet, its heading row being 1. `work` and `printing` are the ones chosen for all of them;
 * `relation` is what a row without one gets.
 */
export function readRows(text, { work, printing, relation }) {
  if (!text.trim()) throw new Error("Paste the cells, or choose a file.");
  const [head, ...body] = cells(text);
  const at = {};
  const unknown = [];
  for (const [i, name] of head.entries()) {
    const known = Object.keys(COLUMNS).find((k) => COLUMNS[k].includes(name.toLowerCase()));
    if (known && at[known] === undefined) at[known] = i;
    else if (name) unknown.push(name);
  }
  if (at.verse === undefined || at.note === undefined) throw new Error('The first row must name the columns. "Verse" and "Note" are needed; "Volume", "Pages", "Heading" and "Relation" are optional.');
  const rows = [];
  for (const [i, row] of body.entries()) {
    if (row.every((c) => !c)) continue;
    const get = (name) => (at[name] === undefined ? "" : (row[at[name]] ?? ""));
    const read = { line: i + 2, verse: get("verse") };
    try {
      const verse = readVerse(get("verse"));
      const said = get("relation").toLowerCase();
      const does = said ? RELATIONS[said] : relation;
      if (!does) throw new Error(said ? `"${get("relation")}" is not one of: story, explains, cites, discusses.` : "Say what the passage does: story, explains, cites or discusses.");
      // Pages are kept as printed, "xii" included.
      const pages = /^([^\s–-]+)(?:\s*[-–]\s*([^\s–-]+))?$/.exec(get("pages"));
      if (get("pages") && !pages) throw new Error('Write the pages like "212" or "212-215".');
      const from = get("from") || pages?.[1];
      const to = get("to") || pages?.[2];
      if ([from, to].some(madeADate) || (to && /^\d+$/.test(from) !== /^\d+$/.test(to) && ![from, to].some((p) => /^[ivxlcdm]+$/i.test(p) || /^(\d+\p{L}|\p{L}\d+)$/u.test(p)))) throw new Error(`The sheet turned these pages into a date: "${get("pages") || [from, to].filter(Boolean).join(" - ")}". Make that column plain text and type them again.`);
      if (!get("note")) throw new Error("The note is empty. Say in one line what a reader will find there.");
      read.reference = {
        ...verse, work: work.id, relation: does, note: get("note"),
        at: {
          ...(work.order === "verse" ? { under: verse } : {}),
          ...(get("section") ? { section: get("section") } : {}),
          ...(from ? { spots: [{ printing, from, ...(to && to !== from ? { to } : {}), ...(get("volume") ? { volume: get("volume") } : {}) }] } : {}),
        },
      };
    } catch (e) {
      read.problem = e.message;
    }
    rows.push(read);
  }
  if (rows.length === 0) throw new Error("There are no rows under the headings.");
  return { rows, unknown };
}
