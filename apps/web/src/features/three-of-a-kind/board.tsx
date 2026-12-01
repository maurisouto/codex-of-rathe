import { Fragment, type CSSProperties } from "react";
import { pitchColor, type Game, type Line } from "./api";
import styles from "./three-of-a-kind.module.css";

export const lineState = { incomplete: "In progress", "meets-target": "Meets target so far", satisfied: "Satisfied", impossible: "Cannot satisfy this line as placed", violated: "Rule not met", indeterminate: "Completion check unavailable" };
const symbols = { incomplete: "○", "meets-target": "≈", satisfied: "✓", impossible: "!", violated: "×", indeterminate: "…" };
export function compactLabel(label: string) {
  return label.replace(/total /ig, "").replace(/at least /ig,"≥").replace(/at most /ig,"≤").replace(/equals /ig,"=").replace(/attack/ig,"Atk").replace(/defense/ig,"Def").replace(/all (.*?) values differ/i,"$1 ≠").replace(/class: /ig,"").replace(/Exactly (\d+) (.*?) cards/i,"$2 ×$1");
}
export function Board({ game, selected, onSelect, onInspect }: { game: Game; selected: number; onSelect: (cell: number) => void; onInspect: (title: string, description: string, line?: Line) => void }) {
  const { size } = game;
  const counts = game.assistance?.counts;
  function header(axis: "row" | "column", index: number) {
    const condition = (axis === "row" ? game.rows : game.columns)[index];
    const line = game.lines.find(l => l.cells.length === size && l.cells.every(c => axis === "row" ? Math.floor(c / size) === index : c % size === index));
    const code = `${axis === "row" ? "R" : "C"}${index + 1}`;
    const selectedLine = axis === "row" ? Math.floor(selected / size) === index : selected % size === index;
    return <button type="button" className={styles.condition} data-active={selectedLine} aria-label={`${axis} ${index + 1}. ${selectedLine ? "Selected line. " : ""}Individual condition: ${condition.description}. ${line ? `Collective rule: ${line.description} ${line.detail ?? `${line.progress}.`} ${line.completed} of ${line.total} cards placed. ${lineState[line.state]}.` : ""}`} onClick={() => onInspect(`${axis === "row" ? "Row" : "Column"} ${index + 1}`, condition.description, line)}>
      <span className={styles.conditionCode} aria-hidden="true">{code}</span><span className={styles.conditionLabel}>{condition.label}</span><span className={styles.shortCondition} aria-hidden="true">{compactLabel(condition.label)}</span>
      {line && <span className={styles.collective} data-state={line.state} aria-hidden="true"><span className={styles.conditionLabel}>{line.label}</span><span className={styles.shortCondition}>{compactLabel(line.label)}</span><span>{line.missing.length > 0 && "— "}{line.progress} {symbols[line.state]}</span></span>}
    </button>;
  }
  return <div className={styles.boardScroll} tabIndex={0} role="region" aria-label={`${size} by ${size} card grid`}><div className={styles.board} style={{ "--board-size": size, gridTemplateColumns: `minmax(58px,19%) repeat(${size},minmax(0,1fr))` } as CSSProperties}>
    <div className={styles.boardCorner}>Row / Column</div>{game.columns.map((_, i) => <Fragment key={`c${i}`}>{header("column", i)}</Fragment>)}
    {game.rows.map((_, row) => <Fragment key={row}>{header("row", row)}{Array.from({ length: size }, (_, col) => {
      const cell = row * size + col, placed = game.cells[cell];
      const critical = game.assistance?.criticalCells?.includes(cell);
      const deadlockAttention = game.assistance?.deadlockCells?.includes(cell);
      const assistance = !placed && counts?.[cell] !== undefined ? `${counts[cell]} ${game.assistance?.updatedCounts ? "available" : "initial"} canonical names. ` : "";
      return <button type="button" key={cell} className={styles.cell} data-selected={selected === cell} data-filled={Boolean(placed)} disabled={game.status !== "ACTIVE" && !placed} aria-pressed={selected === cell} aria-label={`R${row + 1} C${col + 1}. ${selected === cell ? "Selected. " : ""}${game.rows[row].description}. ${game.columns[col].description}. ${placed ? `${placed.name}, ${placed.pitchLabel ?? "No pitch"}. ` : "Empty. "}${assistance}${critical ? "Critical cell. " : ""}${deadlockAttention ? "Easy guidance: reviewing this placed card can restore a possible completion. " : ""}${game.status === "ACTIVE" ? "Select cell" : placed ? "View card" : "Grid ended"}`} onClick={() => onSelect(cell)}>
        {placed ? <><div className={styles.art}><span className={styles.artFallback}>Artwork unavailable</span>{(placed.artUrl || placed.imageUrl) && <img src={placed.artUrl || placed.imageUrl} alt="" onError={event => { event.currentTarget.hidden = true; }} />}</div><span className={styles.pitch} style={{ background: pitchColor(placed.pitchLabel) }} /><span className={styles.cellName}><strong>{placed.name}</strong><small>{placed.pitchLabel ?? "—"}</small></span>{deadlockAttention && <span className={styles.critical} aria-hidden="true">Review</span>}</> : <span className={styles.emptyCell}>{critical && <span className={styles.critical} aria-hidden="true">!</span>}<span>R{row + 1}/C{col + 1}</span>{counts?.[cell] !== undefined && <span className={styles.count}>{counts[cell]} names</span>}</span>}
      </button>;
    })}</Fragment>)}
  </div></div>;
}
