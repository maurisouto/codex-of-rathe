import { Fragment } from "react";
import { pitchColor } from "./api";
import styles from "./three-of-a-kind.module.css";
type ExampleCell = { name: string; pitch: "Red" | "Yellow" | "Blue"; cost: number; image?: string } | null;
const EXAMPLE_ROWS = ["Ranger", "Wizard", "Warrior"];
const EXAMPLE_COLUMNS = ["Red", "Yellow", "Blue"];
const R = { name: "Three of a Kind", pitch: "Red", cost: 1, image: "three-of-a-kind-red" } as const;
const Y = { name: "Amplifying Arrow", pitch: "Yellow", cost: 0, image: "amplifying-arrow-yellow" } as const;
const B = { name: "Blizzard Bolt", pitch: "Blue", cost: 1, image: "blizzard-bolt-blue" } as const;
const EXAMPLE_STATES: { title: string; text: string; rule: string; mark: string; cells: ExampleCell[] }[] = [
  { title: "1. Read the lines", text: "Each row names a class and each column a pitch. The Ranger row also needs a total cost of 2.", rule: "Total cost = 2 · 0 now", mark: "○", cells: Array(9).fill(null) },
  { title: "2. Place cards", text: "Three of a Kind (cost 1) and Amplifying Arrow (cost 0) fit their cells. The Ranger row is at 1 of 2, so it needs one more cost.", rule: "Total cost = 2 · 1 now", mark: "≈",
    cells: [R, Y, null, { name: "Aether Flare", pitch: "Red", cost: 1 }, null, null, null, null, { name: "Biting Blade", pitch: "Blue", cost: 2 }] },
  { title: "3. Meet every rule", text: "Blizzard Bolt (cost 1) finishes the Ranger row at exactly 2. Every cell fits both conditions and the row rule is satisfied.", rule: "Total cost = 2 · 2 now", mark: "✓",
    cells: [R, Y, B, { name: "Aether Flare", pitch: "Red", cost: 1 }, { name: "Aether Hail", pitch: "Yellow", cost: 1 }, { name: "Frosting", pitch: "Blue", cost: 0 }, { name: "Cross the Line", pitch: "Red", cost: 1 }, { name: "Glaring Impact", pitch: "Yellow", cost: 1 }, { name: "Biting Blade", pitch: "Blue", cost: 2 }] },
];
function ExampleBoard({ state }: { state: (typeof EXAMPLE_STATES)[number] }) {
  return <div className={styles.miniBoard} role="img" aria-label={`${state.title}. ${state.rule}. ${state.cells.filter(Boolean).length} of 9 cards placed.`}>
    <span aria-hidden="true" />{EXAMPLE_COLUMNS.map(column => <span key={column} className={styles.miniHead} aria-hidden="true">{column}</span>)}
    {EXAMPLE_ROWS.map((row, r) => <Fragment key={row}>
      <span className={styles.miniHead} aria-hidden="true">{row}{r === 0 && <small>{state.rule.split(" · ")[0]} {state.mark}</small>}</span>
      {EXAMPLE_COLUMNS.map((column, c) => { const card = state.cells[r * 3 + c]; return <span key={column} className={styles.miniCell} data-filled={Boolean(card)} aria-hidden="true">
        {card ? <><span className={styles.miniPitch} style={{ background: pitchColor(card.pitch) }} />{card.image && <img src={`/design/three-of-a-kind/cards/${card.image}.jpg`} alt="" />}<span className={styles.miniName}>{card.name}<small>cost {card.cost}</small></span></> : null}
      </span>; })}
    </Fragment>)}
  </div>;
}
const FAQ = [
  ["What do candidate counts mean?", "Easy and Normal show available canonical names as the board changes. Hard shows the initial counts only. Expert hides counts. A positive count never guarantees a complete solution; collective rules and name uniqueness still apply."],
  ["Can a cell have more than one valid card?", "Yes. There is no single target card for a cell. Any unused canonical card variant satisfying both individual conditions can be placed. All collective rules must also be satisfied to complete the grid."],
  ["Can I use the same card with a different pitch?", "No. Each canonical card name can appear only once, regardless of pitch, printing or artwork. In the same cell, you can change a card's pitch for one correction if the new pitch fits both conditions."],
  ["How do collective rules work?", "Some lines have a rule for the cards together. Tap its header for the target and what your placed cards contribute. Each card must still meet both individual conditions."],
  ["Can a valid placement leave my grid stuck?", "Yes. A card can fit its cell and leave no way to complete the grid. Change a placed card to open up options. The warning itself costs no points."],
  ["What if a card has no number for a rule?", "A missing or unsupported value cannot satisfy that numeric rule. You may still place the card if it fits both individual conditions. Tap the line header to see which value is unavailable."],
  ["Why is a filled grid still active?", "Every collective rule must also be met. If points remain, you can replace or remove cards to correct the grid. The existing correction cost applies."],
  ["Which difficulties have collective rules?", "Easy uses individual conditions and unique card names. Other difficulties may add line rules. More advanced grids can have more interacting rules."],
  ["What costs points?", "An incorrect answer costs one error penalty, even if both conditions fail. A successful replacement, pitch change or removal costs one correction. An incorrect replacement keeps your original card. Opening, viewing or cancelling is free."],
  ["Why do grids start with different scores?", "Most grids start with 3,000 points. Grids built from scarcer cells start with 3,025 or 3,050. The extra points never outweigh a single correction."],
  ["How are games ranked?", "Each size and difficulty has its own ranking. Highest final score wins; elapsed time only breaks score ties. Exact ties share a rank. Guest games and abandoned grids do not enter rankings."],
  ["What happens if I leave a grid?", "Unfinished grids are not restored. If you close the page or leave, the grid ends as abandoned when you next start one. Abandoned grids do not enter rankings."],
  ["What happens when new cards are released?", "New cards reach future grids after the card catalog is updated and the grid pool is checked again. Finished games keep the cards and scores they were played with. Past records are not recalculated."],
];
export function Help({ section }: { section?: "how" | "faq" }) { return <>{section !== "faq" && <section id="how"><h2>How to play</h2><div className={styles.guideGrid}><article><h3>Read the intersection</h3><p>Choose a cell. Its card must satisfy both the row and column conditions.</p></article><article><h3>Name your card</h3><p>Type at least three characters. Select a pitch to submit immediately. Use each card name once.</p></article><article><h3>Read the whole line</h3><p>Inspect headers for collective targets. Fill every cell and satisfy every rule with points remaining.</p></article><article><h3>Learn from a miss</h3><p>A wrong card is not placed. The explanation shows which condition failed and what the card has. One error costs 200 points, even if both conditions fail.</p></article><article><h3>Correct and recover</h3><p>Replacing, removing or changing the pitch of a placed card costs 100 points. If a valid card leaves no way to finish, a warning appears at no cost until a correction opens a path again.</p></article><article><h3>Assistance by difficulty</h3><p>Easy and Normal show how many card names fit each empty cell. Hard shows the starting counts. Expert shows none. Easy also marks critical cells.</p></article></div><ol className={styles.stateList} aria-label="A grid in three stages">{EXAMPLE_STATES.map(state => <li key={state.title} className={styles.stateCard}><h3>{state.title}</h3><ExampleBoard state={state} /><p>{state.text}</p></li>)}</ol><p className={styles.muted}>No time limit. Time continues while help is open and only breaks ties between equal scores. Zero points ends the grid. A Perfect Grid is a victory with no errors or corrections.</p></section>}{section !== "how" && <section id="faq" className={styles.faq}><h2>FAQ</h2>{FAQ.map(([q,a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>}</>; }
