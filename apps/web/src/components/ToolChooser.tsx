import { useLayoutEffect, useRef, type JSX } from "react";
import { useInfoT, type InfoWords } from "../info-words";
import type { MarkTools } from "../mark-tools";
import { KEPT_TOOLS, USUAL_TOOLS, choiceName, inOrder, isAway, type ToolChoice } from "../tool-choice";
import { TOOL_SETS, moveTool, sameChoice, setAsChoice, toggleTool, type ToolSet } from "../tool-choice-edit";
import { TOOLS, ToolIcon, toolName, type ToolEntry } from "./PageToolbar";
import styles from "./ToolChooser.module.css";

type Words = InfoWords;

const SETS = Object.keys(TOOL_SETS) as ToolSet[];
const SET_NAME: Record<ToolSet, (t: Words) => string> = {
  revise: (t) => t.toolSetRevise,
  study: (t) => t.toolSetStudy,
  teach: (t) => t.toolSetTeach,
};

/** Every tool there is, by name: a set names what it hides among all of them, whatever this bar shows. */
const EVERY: readonly string[] = TOOLS.map((x) => x.tool);

/**
 * Which tools stand on the bar: a ready-made set for one tap, and the whole
 * list under it to show, put away and move one by one. Buttons rather than
 * dragging, so it works the same by touch, by keyboard and by voice.
 */
export function ToolChooser({
  tools,
  choice,
  shape,
  onChoice,
}: {
  tools: readonly ToolEntry[];
  choice: ToolChoice;
  shape: MarkTools;
  onChoice: (choice: ToolChoice) => void;
}): JSX.Element {
  const { t } = useInfoT();
  // A row moved later is taken out of the page and put back, which drops the
  // keyboard behind the panel: the button that moved it takes it again.
  const moved = useRef<HTMLButtonElement | null>(null);
  useLayoutEffect(() => {
    moved.current?.focus({ preventScroll: true });
    moved.current = null;
  }, [choice]);
  const rows = inOrder(tools, choice, shape).map((x) => ({ ...x, name: choiceName(x.tool, shape) }));
  const names = rows.map((x) => x.name);
  const sets = [
    { id: "all", label: t.toolSetAll, value: USUAL_TOOLS },
    ...SETS.map((id) => ({ id, label: SET_NAME[id](t), value: setAsChoice(id, EVERY) })),
  ];
  return (
    <div className={styles.chooser}>
      <div className={styles.sets} role="group" aria-label={t.toolSetsLabel}>
        {sets.map(({ id, label, value }) => (
          <button key={id} type="button" className={styles.set} data-tool-set={id} aria-pressed={sameChoice(choice, value)} onClick={() => onChoice(value)}>
            {label}
          </button>
        ))}
      </div>
      <ul className={styles.list}>
        {rows.map(({ tool, name }, i) => {
          const label = shape === "one" && name === "note" ? t.toolTrio : toolName(t, tool);
          const kept = KEPT_TOOLS.includes(name);
          return (
            <li key={name} className={styles.row} data-tool-row={name}>
              <label className={styles.show}>
                <input
                  type="checkbox"
                  checked={!isAway(choice, name, shape)}
                  disabled={kept}
                  onChange={() => onChoice(toggleTool(choice, name, shape))}
                />
                <span className={styles.icon} aria-hidden="true">
                  <ToolIcon tool={tool} />
                </span>
                <span>
                  {label}
                  {kept && <span className={styles.kept}> {t.toolAlwaysShown}</span>}
                </span>
              </label>
              {/* aria-disabled, not disabled: a tool moved to the end keeps the
                  button that moved it, so the keyboard does not lose its place. */}
              {([-1, 1] as const).map((by) => {
                const end = by === -1 ? i === 0 : i === rows.length - 1;
                return (
                  <button
                    key={by}
                    type="button"
                    className={styles.move}
                    aria-label={by === -1 ? t.toolEarlier(label) : t.toolLater(label)}
                    aria-disabled={end || undefined}
                    onClick={(e) => {
                      if (end) return;
                      moved.current = e.currentTarget;
                      onChoice(moveTool(choice, names, name, by));
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={by === -1 ? "M3 10l5-5 5 5" : "M3 6l5 5 5-5"} />
                    </svg>
                  </button>
                );
              })}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
