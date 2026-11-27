"use client";

import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Panel } from "@/components/ui/panel";
import { BOARDS, CARDS, type Pitch, type PrototypeCard } from "./fixtures";
import styles from "./prototype.module.css";
import { HubPreview, ProfileContext } from "./platform-context";

type Size = 3 | 4 | 5;
type Difficulty = "Easy" | "Normal" | "Hard" | "Expert";
type Page = "hub" | "setup" | "play" | "results" | "leaderboard" | "archive" | "help" | "profile" | "loading";
type Placement = { cardId: string; pitch: Pitch };
type Penalty = { kind: string; cell: number; card: string; pitch: Pitch; previous?: string; previousPitch?: Pitch; nominalCost?: number; details: string[]; time: number; cost: number; remaining: number };
type Game = { placements: (Placement | null)[]; score: number; errors: number; corrections: number; events: Penalty[]; deadlock: boolean; elapsed: number; outcome: "victory" | "defeat" | "abandoned" | null };
type Dialog = "search" | "actions" | "preview" | "help" | "condition" | "abandon" | "settings" | null;
const MAX = 3000, ERROR = 200, CORRECTION = 100;
const COLORS: Record<string, string> = { "1": "#ed8a8e", "2": "#efcf65", "3": "#86b7ef", none: "#bbc7c0" };
const DIFFICULTIES: Difficulty[] = ["Easy", "Normal", "Hard", "Expert"];
const SCENARIOS = ["Empty board", "Partially completed", "Nearly complete", "Incorrect answer", "Both conditions fail", "Strategic placement", "Deadlocked", "Low score", "Victory", "Defeat", "Perfect Grid", "Penalty breakdown", "Mobile stress", "Board preparation", "Start failure", "Search loading", "Search failure", "Submission failure", "Connectivity interrupted", "Unavailable configuration", "Empty leaderboard", "Leaderboard loading", "Leaderboard error", "Unranked player", "Tied results", "Personal best", "Missing records", "Initial loading", "Recovery", "Abandonment", "Historical result", "Missing artwork", "Compound feedback", "Codex profile"];
const assistance: Record<Difficulty, string> = {
  Easy: "Updated candidate counts, critical-cell indicators and extra deadlock guidance.",
  Normal: "Initial and updated candidate counts. Global deadlock notifications.",
  Hard: "Initial candidate counts only. Counts do not update after placements.",
  Expert: "No candidate counts or critical-cell indicators. Global deadlock notifications.",
};
const FAQ = [
  ["Can I use the same card with a different pitch?", "No. Each card name can appear only once, regardless of pitch, edition or artwork. Removing or replacing a card makes that name available again."],
  ["Why was my answer incorrect?", "A card must satisfy both the row and column conditions. Feedback identifies every failed requirement and the points deducted. A submission costs one error penalty even when both conditions fail."],
  ["Why can a correct answer make the board unsolvable?", "A card can fit its own cell while using a name needed elsewhere. The placement is valid, but the current arrangement may prevent a complete solution. You can continue and correct earlier choices. The deadlock itself costs no points."],
  ["Can I remove or replace a card?", "Yes. A successful removal, direct replacement or pitch change costs one correction. An incorrect replacement keeps the original card and costs only one error penalty. Viewing a card, opening search or cancelling costs nothing."],
  ["Why did I lose points?", "Incorrect answers and successful corrections use your score reserve. Correct first placements do not add or remove points. Open the optional score breakdown after a game to see every deduction."],
  ["Does time affect my score?", "No. There is no time limit. Elapsed time only breaks ties between equal final scores on the leaderboard."],
  ["Why are candidate counts unavailable?", "Assistance depends on difficulty. Hard shows initial counts only; Expert hides them. A positive count never guarantees that the full board is solvable."],
  ["Can a board have multiple solutions?", "Yes. There is no single target card for a cell. Any available card variant satisfying both conditions can be valid, while names remain unique across the board."],
  ["How are leaderboards ranked?", "Each board-size and difficulty combination has its own ranking: final score descending, then elapsed time ascending. No additional ranking criterion is applied."],
  ["What happens when new cards are released?", "The catalog and board compatibility will be reviewed during implementation. The design does not promise automatic inclusion or changes to past records."],
];
function clock(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  return hours ? `${hours}:${String(Math.floor(seconds / 60) % 60).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}` : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
const HISTORY: { label: string; scenario: string; size: Size; difficulty: Difficulty; score: number; elapsed: number }[] = [
  {label: "Perfect Grid", scenario: "Perfect Grid", size: 3, difficulty: "Normal", score: 3000, elapsed: 132},
  {label: "Victory", scenario: "Victory", size: 3, difficulty: "Normal", score: 2800, elapsed: 183},
  {label: "Defeat", scenario: "Defeat", size: 3, difficulty: "Normal", score: 0, elapsed: 250},
  {label: "Perfect Grid", scenario: "Perfect Grid", size: 5, difficulty: "Expert", score: 3000, elapsed: 480},
  {label: "Abandoned", scenario: "Abandonment", size: 4, difficulty: "Hard", score: 3000, elapsed: 91},
];
function pitchLabel(p: Pitch) { return p === null ? "No pitch" : `Pitch ${p}`; }
function pitchColor(p: Pitch) { return COLORS[p === null ? "none" : String(p)]; }
function cardById(id: string) { return CARDS.find(c => c.id === id)!; }
function variantOf(p: Placement) { const c = cardById(p.cardId); return c.variants.find(v => v.pitch === p.pitch) ?? c.variants[0]; }
function emptyGame(size: Size): Game { return { placements: Array(size * size).fill(null), score: MAX, errors: 0, corrections: 0, events: [], deadlock: false, elapsed: 0, outcome: null }; }
function Action({ children, secondary, ...props }: React.ComponentProps<typeof Button> & { secondary?: boolean }) {
  return <Button {...props} className={`${styles.action} ${secondary ? styles.secondary : ""} ${props.className ?? ""}`} size="md">{children}</Button>;
}
function Art({ placement, unavailable = false }: { placement: Placement; unavailable?: boolean }) {
  const [failed, setFailed] = useState(false);
  const variant = variantOf(placement);
  return <div className={styles.art}>{failed || unavailable ? <span className={styles.muted}>Artwork unavailable</span> : <img src={variant.artUrl || variant.fullImageUrl} alt="" onError={() => setFailed(true)} />}</div>;
}
function FullCard({ placement, unavailable = false }: { placement: Placement; unavailable?: boolean }) {
  const [failed, setFailed] = useState(false);
  return failed || unavailable ? <p role="status">Card artwork unavailable. {cardById(placement.cardId).name} · {pitchLabel(placement.pitch)}</p> : <img className={styles.previewImage} src={variantOf(placement).fullImageUrl} alt={`Full card: ${cardById(placement.cardId).name}, ${pitchLabel(placement.pitch)}`} onError={() => setFailed(true)} />;
}

export function ThreePrototype() {
  const [page, setPage] = useState<Page>("hub");
  const [size, setSize] = useState<Size>(3);
  const [difficulty, setDifficulty] = useState<Difficulty>("Normal");
  const [member, setMember] = useState(false);
  const [game, setGame] = useState<Game>(() => emptyGame(3));
  const [selected, setSelected] = useState(0);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [condition, setCondition] = useState("");
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [matches, setMatches] = useState<PrototypeCard[]>([]);
  const [feedback, setFeedback] = useState<{ title: string; details: string[] } | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [startState, setStartState] = useState<"idle" | "loading" | "error" | "unavailable">("idle");
  const [technical, setTechnical] = useState("");
  const [scenario, setScenario] = useState("Empty board");
  const [exitIntent, setExitIntent] = useState<"abandon" | "practice">("abandon");
  const [archiveSize, setArchiveSize] = useState<Size>(3);
  const [archiveDifficulty, setArchiveDifficulty] = useState<Difficulty>("Normal");
  const [tutorial, setTutorial] = useState(false);
  const [returnPage, setReturnPage] = useState<Page>("setup");
  const [leaderSize, setLeaderSize] = useState<Size>(3);
  const [leaderDifficulty, setLeaderDifficulty] = useState<Difficulty>("Normal");
  const modal = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  const baseBoard = BOARDS[size];
  const board = ["Mobile stress", "Compound feedback"].includes(scenario) ? {
    ...baseBoard,
    rows: baseBoard.rows.map((r,i) => i === 0 ? {...r,label:"Class: Ranger and card type: Action (both requirements)"} : r),
    columns: baseBoard.columns.map((c,i) => scenario === "Compound feedback" && i === 4 ? {...c,label:"Defense exactly 3 and pitch exactly 1",shortLabel:"Def 3 / P1",matchingVariants:c.matchingVariants.filter(v => v.pitch === 1)} : i === 3 ? {...c,label:"Resource cost is exactly 0 — not a card without a cost"} : c),
    cells: baseBoard.cells.map(c => scenario === "Compound feedback" && c.column === 4 ? {...c,allowed:c.allowed.filter(v => v.pitch === 1),candidateCount:new Set(c.allowed.filter(v => v.pitch === 1).map(v => v.cardId)).size} : c),
  } : baseBoard;
  const placed = game.placements[selected];
  const completeCount = game.placements.filter(Boolean).length;
  const existingBest = HISTORY.filter(h => h.size === size && h.difficulty === difficulty && ["Victory", "Perfect Grid"].includes(h.scenario)).sort((a,b) => b.score - a.score || a.elapsed - b.elapsed)[0];
  const isPersonalBest = game.outcome === "victory" && (!existingBest || game.score > existingBest.score || game.score === existingBest.score && game.elapsed < existingBest.elapsed);
  function standings(forSize: Size, forDifficulty: Difficulty, ties = false) {
    const previousBest = HISTORY.filter(h => h.size === forSize && h.difficulty === forDifficulty && ["Victory", "Perfect Grid"].includes(h.scenario)).sort((a,b) => b.score - a.score || a.elapsed - b.elapsed)[0];
    const currentEligible = member && !tutorial && game.outcome === "victory" && size === forSize && difficulty === forDifficulty;
    const useCurrent = currentEligible && (!previousBest || game.score > previousBest.score || game.score === previousBest.score && game.elapsed < previousBest.elapsed);
    const personal = useCurrent ? {score:game.score,elapsed:game.elapsed} : previousBest;
    const entries = [{player:"Oakwarden",score:3000,elapsed:120},{player:"Silverleaf",score:3000,elapsed:ties ? 120 : 163},{player:"Pathfinder",score:2900,elapsed:125}];
    if (member && technical !== "Unranked player" && personal) entries.push({player:"Review Player",score:personal.score,elapsed:personal.elapsed});
    const sorted = entries.sort((a,b) => b.score - a.score || a.elapsed - b.elapsed);
    let lastRank = 0;
    return sorted.map((entry,index) => { const previous=sorted[index-1]; lastRank=previous && previous.score===entry.score && previous.elapsed===entry.elapsed ? lastRank : index+1; return {...entry,rank:lastRank}; });
  }
  const resultPosition = standings(size,difficulty).find(e => e.player === "Review Player");
  const boardEntries = standings(leaderSize,leaderDifficulty,technical === "Tied results");
  const boardPersonal = boardEntries.find(e => e.player === "Review Player");
  const archiveWins = [...HISTORY.filter(h => h.size === archiveSize && h.difficulty === archiveDifficulty && ["Victory", "Perfect Grid"].includes(h.scenario)), ...(member && !tutorial && game.outcome === "victory" && size === archiveSize && difficulty === archiveDifficulty ? [{label:"Current preview",scenario:"Victory",size,difficulty,score:game.score,elapsed:game.elapsed}] : [])];
  const archiveBest = [...archiveWins].sort((a,b) => b.score-a.score || a.elapsed-b.elapsed)[0];
  const archiveFastest = [...archiveWins].sort((a,b) => a.elapsed-b.elapsed)[0];

  useEffect(() => () => { if (pending.current) clearTimeout(pending.current); }, []);
  useEffect(() => {
    if (page !== "play" || game.outcome) return;
    const timer = setInterval(() => setGame(g => ({ ...g, elapsed: g.elapsed + 1 })), 1000);
    return () => clearInterval(timer);
  }, [page, game.outcome]);
  useEffect(() => {
    if (game.outcome && page === "play") { setDialog(null); setPage("results"); }
  }, [game.outcome, page]);
  useEffect(() => { heading.current?.focus(); }, [page]);
  useEffect(() => {
    const node = modal.current;
    if (!node) return;
    if (dialog && !node.open) node.showModal();
    if (!dialog && node.open) node.close();
    if (dialog === "search") requestAnimationFrame(() => searchInput.current?.focus());
    if (dialog === "abandon") requestAnimationFrame(() => node.querySelector<HTMLButtonElement>("[data-safe-exit]")?.focus());
  }, [dialog]);
  useEffect(() => {
    if (dialog !== "search" || query.trim().length < 3) { setMatches([]); setSearching(false); return; }
    setSearching(true);
    const timer = setTimeout(() => {
      const used = new Set(game.placements.filter(p => p).map(p => p!.cardId));
      setMatches(CARDS.filter(c => !used.has(c.id) && c.name.toLowerCase().includes(query.trim().toLowerCase())));
      setSearching(false);
    }, 240);
    return () => clearTimeout(timer);
  }, [query, dialog, game.placements, selected]);

  function open(kind: Dialog) { trigger.current = document.activeElement as HTMLElement; setDialog(kind); }
  function close() { setDialog(null); }
  function navigate(next: Page) {
    if (page === "play" && !game.outcome && next !== "help") { setExitIntent("abandon"); setReturnPage(next); open("abandon"); return; }
    setTechnical(""); setPage(next);
  }
  function beginExample() {
    if (page === "play" && !game.outcome) { setExitIntent("practice"); setDialog("abandon"); return; }
    launchExample();
  }
  function launchExample() {
    resetReview(); setSize(3); setDifficulty("Easy"); setGame(emptyGame(3)); setSelected(0); setTutorial(true); setPage("play");
    setNotice("Practice: select R1/C1, search Three and select Pitch 1. No statistics are affected.");
  }
  function resetReview() { setTechnical(""); setFeedback(null); setNotice(""); setDialog(null); setQuery(""); setBusy(false); if (pending.current) clearTimeout(pending.current); }
  function start(practice = false) {
    resetReview(); setTutorial(practice); setStartState("loading");
    pending.current = setTimeout(() => { setGame(emptyGame(size)); setSelected(0); setPage("play"); setStartState("idle"); setNotice(practice ? "Practice grid. No records or statistics are affected." : "Grid ready. Complete cells in any order."); }, 550);
  }
  function openCell(index: number) {
    setSelected(index); setFeedback(null); setQuery("");
    open(game.placements[index] ? "actions" : "search");
  }
  function actual(card: PrototypeCard, pitch: Pitch, attr: string) {
    const v = card.variants.find(x => x.pitch === pitch)!;
    if (attr === "class") return card.classes.join(" / ");
    if (attr === "pitch") return pitch === null ? "No pitch" : String(pitch);
    if (attr === "cost") return v.cost === null ? "No cost" : String(v.cost);
    if (attr === "defense") return v.defense === null ? "No defense" : String(v.defense);
    return "See verified fixture metadata";
  }
  function explain(card: PrototypeCard, pitch: Pitch) {
    const row = board.rows[Math.floor(selected / size)];
    const column = board.columns[selected % size];
    return [row, column].map(c => {
      const satisfies = c.matchingVariants.some(v => v.cardId === card.id && v.pitch === pitch);
      if (["Mobile stress", "Compound feedback"].includes(scenario) && c.attribute === "class" && c.expected === "Ranger") {
        const ranger = c.matchingVariants.some(v => v.cardId === card.id && v.pitch === pitch);
        const action = card.types.includes("Action");
        return {satisfies:ranger && action,text:`Class Ranger — ${ranger ? "satisfied" : "not satisfied"}; selected class ${card.classes.join(" / ")}. Card type Action — ${action ? "satisfied" : "not satisfied"}; selected type ${card.types.join(" / ")}.`};
      }
      if (scenario === "Compound feedback" && c.attribute === "defense") {
        const defense = card.variants.find(v => v.pitch === pitch)!.defense;
        return {satisfies,text:`Defense exactly 3 and pitch exactly 1 — ${satisfies ? "satisfied" : "not satisfied"}. Defense: expected 3, actual ${defense ?? "none"} (${defense === 3 ? "satisfied" : "not satisfied"}). Pitch: expected 1, actual ${pitch ?? "none"} (${pitch === 1 ? "satisfied" : "not satisfied"}).`};
      }
      return { satisfies, text: `${c.label} — ${satisfies ? "satisfied" : `not satisfied. Expected ${c.expected}; selected card has ${actual(card, pitch, c.attribute)}`}.` };
    });
  }
  function submit(card: PrototypeCard, pitch: Pitch) {
    if (busy || game.outcome) return;
    setBusy(true); setFeedback(null);
    pending.current = setTimeout(() => {
      setBusy(false);
      if (technical === "Submission failure" || technical === "Connectivity interrupted" || technical === "Recovery") { setFeedback({ title: "Simulated connection failure — no points deducted", details: ["Your board and search are unchanged. Retry when ready."] }); return; }
      const detail = explain(card, pitch);
      const valid = detail.every(x => x.satisfies);
      const old = game.placements[selected];
      if (valid && old?.cardId === card.id && old.pitch === pitch) { setFeedback({ title: "This variant is already placed", details: ["Choose another pitch or card. No points deducted."] }); return; }
      const nominalCost = valid ? old ? CORRECTION : 0 : ERROR;
      const cost = Math.min(game.score, nominalCost);
      const createsDeadlock = valid && size === 5 && selected === 0 && card.id === "remorseless";
      const restores = valid && game.deadlock && selected === 0 && !!old && !createsDeadlock;
      const remaining = Math.max(0, game.score - cost);
      const placements = [...game.placements];
      if (valid) placements[selected] = { cardId: card.id, pitch };
      const penalty: Penalty = { kind: valid ? old?.cardId === card.id ? "Pitch correction" : "Card replacement" : old ? "Incorrect replacement" : "Incorrect submission", cell: selected, card: card.name, pitch, previous: old ? cardById(old.cardId).name : undefined, previousPitch: old?.pitch, nominalCost, details: detail.map(x => x.text), time: game.elapsed, cost, remaining };
      setGame(g => ({ ...g, placements, score: remaining, errors: g.errors + (valid ? 0 : 1), corrections: g.corrections + (valid && old ? 1 : 0), events: cost ? [...g.events, penalty] : g.events, deadlock: createsDeadlock ? true : restores ? false : g.deadlock, outcome: remaining === 0 ? "defeat" : valid && placements.every(Boolean) ? "victory" : null }));
      if (valid) { close(); setNotice(`${card.name} placed. ${cost ? `${cost} correction points deducted; ${remaining.toLocaleString()} remain.` : "Score unchanged."}${restores ? " The scripted board is solvable again." : createsDeadlock ? " Valid placement, but the board is now unsolvable. No extra points deducted." : ""}`); }
      else setFeedback({ title: `Incorrect answer — ${cost} points deducted`, details: [`${card.name} · ${pitchLabel(pitch)}`, ...detail.map(x => x.text), ...(cost < nominalCost ? [`Nominal penalty: ${nominalCost}; only ${cost} points remained to deduct.`] : []), `${remaining.toLocaleString()} points remain.${old ? " Original card unchanged." : ""}`] });
    }, 280);
  }
  function remove() {
    if (!placed || busy || game.outcome) return;
    const cost = Math.min(game.score, CORRECTION);
    const restores = game.deadlock && selected === 0;
    const remaining = game.score - cost;
    setGame(g => ({ ...g, placements: g.placements.map((p, i) => i === selected ? null : p), score: remaining, corrections: g.corrections + 1, deadlock: restores ? false : g.deadlock, outcome: remaining === 0 ? "defeat" : null, events: [...g.events, { kind: "Card removal", cell: selected, card: cardById(placed.cardId).name, pitch: placed.pitch, details: ["Removed a valid card."], time: g.elapsed, nominalCost: CORRECTION, cost, remaining }] }));
    close(); setNotice(`Card removed — ${cost} points deducted. ${remaining.toLocaleString()} remain.${restores ? " The scripted board is solvable again." : ""}`);
  }
  function loadScenario(value: string, historical?: typeof HISTORY[number]) {
    resetReview(); setScenario(value); setTutorial(false); setStartState("idle");
    const currentSize: Size = historical?.size ?? (["Mobile stress", "Strategic placement", "Deadlocked", "Incorrect answer", "Penalty breakdown"].includes(value) ? 5 : value === "Both conditions fail" ? 3 : size);
    if (currentSize !== size) setSize(currentSize);
    if (historical) setDifficulty(historical.difficulty);
    const b = BOARDS[currentSize];
    const solved = b.cells.map(c => ({ cardId: c.cardId, pitch: c.pitch }));
    let next = emptyGame(currentSize);
    const populated = ["Partially completed", "Deadlocked", "Low score", "Mobile stress", "Recovery", "Missing artwork", "Abandonment"].includes(value);
    if (populated) next.placements = solved.map((p, i) => i < Math.ceil(currentSize * currentSize / 2) ? p : null);
    if (value === "Nearly complete") next.placements = solved.map((p, i) => i === solved.length - 1 ? null : p);
    if (["Victory", "Perfect Grid", "Penalty breakdown", "Personal best"].includes(value)) { next.placements = solved; next.outcome = "victory"; next.elapsed = 183; }
    if (value === "Victory" || value === "Penalty breakdown") {
      const fixtures: Omit<Penalty, "remaining">[] = [
        {kind:"Incorrect submission",cell:0,card:"Art of War",pitch:2,nominalCost:200,details:["Class: Ranger — not satisfied. Selected card is Generic.","Pitch 1 — not satisfied. Selected card has pitch 2."],time:15,cost:200},
        {kind:"Card removal",cell:0,card:"Blizzard Bolt",pitch:1,details:["Valid Ranger / Pitch 1 placement removed."],time:39,cost:100},
        {kind:"Card replacement",cell:0,card:"Three of a Kind",pitch:1,previous:"Blizzard Bolt",previousPitch:1,nominalCost:100,details:["A later Blizzard Bolt placement was directly replaced by Three of a Kind. One correction cost."],time:63,cost:100},
        {kind:"Incorrect replacement",cell:0,card:"Art of War",pitch:2,previous:"Three of a Kind",previousPitch:1,nominalCost:200,details:["Class: Ranger — not satisfied. Selected card is Generic.","Pitch 1 — not satisfied. Selected card has pitch 2.","Three of a Kind remained unchanged."],time:87,cost:200},
        {kind:"Pitch correction",cell:3,card:"Bolt'n' Shot",pitch:1,previous:"Bolt'n' Shot",previousPitch:2,nominalCost:100,details:["Pitch 2 changed to pitch 1. Both satisfy Ranger / Cost 0. One correction cost."],time:111,cost:100},
      ];
      let remaining = MAX;
      const chosen = value === "Penalty breakdown" ? fixtures : [fixtures[0]];
      next.events = chosen.map(e => ({...e, remaining: remaining -= e.cost}));
      next.score = remaining; next.errors = chosen.filter(e => e.kind.startsWith("Incorrect")).length; next.corrections = chosen.length - next.errors;
    }
    if (value === "Deadlocked") { next.placements[0] = { cardId: "remorseless", pitch: 1 }; next.placements = next.placements.map((p, i) => i > 0 && p?.cardId === "remorseless" ? null : p); next.deadlock = true; next.elapsed = 42; setNotice("Valid placement. The current arrangement prevents a complete solution. No deadlock points deducted."); }
    if (value === "Low score") { next.score = 100; next.errors = 14; next.corrections = 1; next.elapsed = 227; next.events = Array.from({length: 14}, (_, i) => ({ kind: "Incorrect submission", cell: 0, card: "Art of War", pitch: 2 as Pitch, nominalCost: 200, details: ["Class: Ranger — not satisfied (Generic). Pitch 1 — not satisfied (Pitch 2)."], time: i * 14, cost: 200, remaining: MAX - (i + 1) * 200 })); next.events.push({kind: "Card removal", cell: 0, card: "Three of a Kind", pitch: 1, nominalCost: 100, details: ["Valid Ranger / Pitch 1 placement removed."], time: 210, cost: 100, remaining: 100}); }
    if (value === "Defeat") { next.score = 0; next.errors = 15; next.outcome = "defeat"; next.elapsed = 250; next.events = Array.from({length: 15}, (_, i) => ({ kind: "Incorrect submission", cell: 0, card: "Art of War", pitch: 2 as Pitch, nominalCost: 200, details: ["Class: Ranger — not satisfied (Generic). Pitch 1 — not satisfied (Pitch 2)."], time: i * 16, cost: 200, remaining: MAX - (i + 1) * 200 })); }
    if (value === "Personal best") next.elapsed = 110;
    if (value === "Abandonment") { next.outcome = "abandoned"; next.elapsed = 91; }
    if (value === "Missing artwork") setTechnical(value);
    if (value === "Recovery") { next.elapsed=42; setTechnical(value); setNotice("A connection was interrupted. Your displayed board is unchanged; no points were deducted."); }
    if (value === "Low score") next.placements[0] = null;
    if (historical) next.elapsed = historical.elapsed;
    setGame(next); setSelected(value === "Nearly complete" ? solved.length - 1 : value === "Incorrect answer" ? 4 : 0);
    setPage(next.outcome ? "results" : "play");
    if (value === "Board preparation") { setPage("setup"); setStartState("loading"); }
    if (value === "Start failure") { setPage("setup"); setStartState("error"); }
    if (value === "Unavailable configuration") { setPage("setup"); setStartState("unavailable"); }
    if (["Search loading", "Search failure", "Submission failure", "Connectivity interrupted"].includes(value)) { setTechnical(value); setQuery("Three"); setDialog("search"); }
    if (value === "Incorrect answer" || value === "Both conditions fail") { setDialog("search"); setQuery(value === "Incorrect answer" ? "Three" : "Art of War"); }
    if (value === "Strategic placement") { setDialog("search"); setQuery("Remorseless"); setNotice("Scripted strategic scenario: submit Remorseless in R1/C1 to see a valid placement create a deadlock."); }
    if (["Empty leaderboard", "Leaderboard loading", "Leaderboard error", "Unranked player", "Tied results"].includes(value)) { setLeaderSize(currentSize); setLeaderDifficulty(historical?.difficulty ?? difficulty); setTechnical(value); if (value === "Unranked player") setMember(true); setPage("leaderboard"); }
    if (value === "Initial loading") { setTechnical(value); setPage("loading"); }
    if (value === "Codex profile") { setPage("profile"); setMember(true); }
    if (value === "Historical result") { loadScenario("Victory",HISTORY[1]); return; }
    if (value === "Compound feedback") { setSize(5); setGame(emptyGame(5)); setSelected(4); setDialog("search"); setQuery("Three"); setTechnical(value); }
    if (value === "Missing records") { setMember(true); setTechnical(value); setPage("archive"); }
  }
  function renderBoard(final = false) {
    const initialOnly = difficulty === "Hard";
    const used = new Set(game.placements.filter(Boolean).map(p => p!.cardId));
    return <div className={styles.board} style={{ "--board-size": size, gridTemplateColumns: `minmax(58px, ${size === 5 ? "15%" : "19%"}) repeat(${size}, minmax(0, 1fr))` } as CSSProperties} role="group" aria-label={`${size} by ${size} card grid`}>
      <div className={styles.boardCorner}>Row / Col</div>
      {board.columns.map((c, i) => <button type="button" key={`c${i}`} className={styles.condition} data-active={!final && selected % size === i} aria-label={`Column ${i + 1}: ${c.label}`} onClick={() => { setCondition(`Column ${i + 1}: ${c.label}`); open("condition"); }}><span className={styles.conditionCode}>C{i + 1}</span><span className={styles.conditionLabel}>{c.label}</span><span className={styles.shortCondition}>{scenario === "Compound feedback" && c.attribute === "defense" ? "Def 3/P1" : c.attribute === "defense" ? `Def ${c.expected}` : c.shortLabel}</span></button>)}
      {board.rows.map((r, row) => <Row key={row}>
        <button type="button" className={styles.condition} data-active={!final && Math.floor(selected / size) === row} aria-label={`Row ${row + 1}: ${r.label}`} onClick={() => { setCondition(`Row ${row + 1}: ${r.label}`); open("condition"); }}><span className={styles.conditionCode}>R{row + 1}</span><span className={styles.conditionLabel}>{r.label}</span><span className={styles.shortCondition}>{r.shortLabel}</span></button>
        {Array.from({ length: size }, (_, col) => { const index = row * size + col; const p = game.placements[index]; const cell = board.cells[index]; const count = initialOnly ? cell.candidateCount : new Set(cell.allowed.filter(v => !used.has(v.cardId)).map(v => v.cardId)).size; return <button type="button" key={index} className={styles.cell} data-selected={!final && selected === index} aria-current={!final && selected === index ? "true" : undefined} data-filled={!!p} disabled={final && !p} aria-label={`Row ${row + 1}, column ${col + 1}. ${!final && selected === index ? "Selected. " : ""} ${r.label}; ${board.columns[col].label}. ${p ? `${cardById(p.cardId).name}, ${pitchLabel(p.pitch)}. ${final ? "View full card. Read-only." : "View or correct card."}` : `Empty.${difficulty === "Easy" && count === 1 ? " Critical cell." : ""}${difficulty !== "Expert" ? ` ${count} ${initialOnly ? "initial " : ""}candidate names.` : ""}`}`} onClick={() => { if (final) { setSelected(index); if (p) open("preview"); } else openCell(index); }}>
          {p ? <><Art placement={p} unavailable={technical === "Missing artwork"} /><span className={styles.pitch} style={{ background: pitchColor(p.pitch) }} /><span className={styles.cellName}><strong>{cardById(p.cardId).name}</strong><small>{p.pitch === null ? "—" : `P${p.pitch}`}</small></span></> : <span className={styles.emptyCell}><span aria-hidden="true">+</span>{difficulty !== "Expert" && <span className={styles.count}>{count} <span className={styles.srOnly}>{initialOnly ? "initial" : "available"} candidate names</span></span>}</span>}

          {difficulty === "Easy" && !p && count === 1 && <span className={styles.critical} aria-label="Critical cell">!</span>}
        </button>; })}
      </Row>)}
    </div>;
  }
  function helpContent() { return <>
    <h2>Every card has its place.</h2><p className={styles.lead}>One condition per row. One per column. Choose a card variant that meets both.</p>
    <div className={styles.guideGrid}>
      <article><h3>Choose a cell</h3><p>Select any empty cell. Its full row and column conditions appear together. On small screens, tap a row or column code to inspect its label.</p></article>
      <article><h3>Name the card</h3><p>Enter at least three characters. Search uses names only and hides names already used elsewhere on the board.</p></article>
      <article><h3>Choose its pitch</h3><p>Select a pitch action to submit immediately. Only actual variants appear. You do not need a separate confirmation.</p></article>
    </div>
    <Panel variant="subtle" className={styles.panel}><h3>Verified example: Three of a Kind</h3><p>Ranger · Action · Pitch 1 · Cost 1 · Defense 2. It satisfies “Ranger” and “Pitch 1”. It fails “Defense 3”.</p><p className={styles.muted}>Card attributes sourced from the installed Flesh and Blood catalog. Tutorial rounds never affect records.</p><div className={styles.actions}><Action onClick={beginExample}>Try the example</Action></div></Panel>
    <div className={styles.guideGrid}><article><h3>Protect your reserve</h3><p>First correct placements leave your score unchanged. Errors cost {ERROR}; successful removals, replacements and pitch changes cost {CORRECTION}. A failed replacement keeps the original and costs only one error.</p></article><article><h3>Plan the whole board</h3><p>A valid placement may leave no complete solution. A deadlock is a warning, not defeat, and has no extra penalty. Correct earlier choices to recover; no answers are revealed.</p></article><article><h3>Finish with points</h3><p>Complete all cells with points remaining to win. Zero points ends the grid. No errors and no corrections earns a Perfect Grid. Time only breaks leaderboard ties.</p></article></div>
    <p>{assistance[difficulty]} Assistance availability is provisional. Candidate counts refer to distinct names and never guarantee a full solution.</p>
    <h2 id="prototype-faq">FAQ</h2><div className={styles.faq}>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
  </>; }

  return <div className={styles.root}>
    <aside className={styles.review} aria-label="Isolated design review controls"><details><summary>Design review · simulated data · no records saved</summary><div className={styles.reviewControls}><label>Scenario<select value={scenario} onChange={e => loadScenario(e.target.value)}>{SCENARIOS.map(x => <option key={x}>{x}</option>)}</select></label><label>Session<select value={member ? "member" : "guest"} onChange={e => setMember(e.target.value === "member")}><option value="guest">Guest</option><option value="member">Registered user (simulated)</option></select></label><Action secondary onClick={() => loadScenario(scenario)}>Reload scenario</Action></div><p>Review controls only. Predefined catalog subset and board states; no real condition engine, solver, persistence or API writes. Logo edge cleanup and scale variants remain under review.</p><details><summary>Fixture names for review</summary><p>{CARDS.map(c => c.name).join(" · ")}</p></details></details></aside>
    {page !== "hub" && page !== "profile" && <header className={styles.header}><div className={styles.headerInner}><button type="button" className={styles.brand} onClick={() => navigate("setup")} aria-label="Three of a Kind setup"><img src="/design/three-of-a-kind/emblem.webp" alt="" /><span>Three of a Kind</span></button><nav className={styles.nav} aria-label="Three of a Kind"><button type="button" onClick={() => navigate("hub")}>← Back to Codex hub</button>{page !== "play" ? <><button type="button" onClick={() => { setReturnPage(page === "help" ? returnPage : page); setPage("help"); }}>How to play</button><button type="button" onClick={() => { setReturnPage(page === "help" ? returnPage : page); setPage("help"); setTimeout(() => document.getElementById("prototype-faq")?.scrollIntoView(), 50); }}>FAQ</button></> : <button type="button" onClick={() => open("help")}>How to play & FAQ</button>}<button type="button" aria-current={page === "leaderboard" ? "page" : undefined} onClick={() => navigate("leaderboard")}>Leaderboard</button><button type="button" aria-current={page === "archive" ? "page" : undefined} onClick={() => navigate("archive")}>Your archive</button></nav><span className={styles.account}>{member ? "REVIEW USER" : "GUEST"}</span></div></header>}
    {page === "hub" && <HubPreview onEnter={() => setPage("setup")} />}
    {page === "profile" && <ProfileContext onOpenArchive={() => {setMember(true); setTechnical(""); setPage("archive");}} />}
    <main className={styles.main} hidden={page === "hub" || page === "profile"}>

      {page === "loading" && <Panel variant="subtle" className={styles.panel}><h1 ref={heading} tabIndex={-1}>Three of a Kind</h1><div className={styles.loading} role="status"><div className={styles.skeleton} />Loading Three of a Kind…</div><Action secondary onClick={() => {setTechnical("");setPage("setup");}}>Finish simulated loading</Action></Panel>}
      {page === "setup" && <><h1 className={styles.srOnly} ref={heading} tabIndex={-1}>Set up Three of a Kind</h1><Panel variant="subtle" className={`${styles.panel} ${styles.hero}`}><img src="/design/three-of-a-kind/logo-horizontal.webp" alt="Three of a Kind" /><div><p className={styles.eyebrow}>Single player</p><h2>Every card has its place.</h2><p className={styles.lead}>Match cards to intersecting conditions. Plan your choices and preserve your score.</p></div></Panel><Panel variant="subtle" className={`${styles.panel} ${styles.setup}`}><fieldset className={styles.fieldset}><legend>Board size</legend><div className={styles.options}>{([3, 4, 5] as Size[]).map(n => <label key={n} className={styles.option}><input type="radio" name="size" checked={size === n} onChange={() => { setSize(n); setStartState("idle"); }} />{n} × {n}</label>)}</div></fieldset><fieldset className={styles.fieldset}><legend>Difficulty</legend><div className={`${styles.options} ${styles.difficulty}`}>{DIFFICULTIES.map(d => <label key={d} className={styles.option}><input type="radio" name="difficulty" checked={difficulty === d} onChange={() => { setDifficulty(d); setStartState("idle"); }} />{d}</label>)}</div></fieldset><p className={styles.lead}>{assistance[difficulty]}</p><p className={styles.muted}>Size and difficulty are independent. No time limit. Scores are revealed after grid preparation.</p>{startState === "loading" ? <div className={styles.loading} role="status"><div className={styles.skeleton} />Preparing your grid…<div className={styles.actions}><Action secondary onClick={() => { if (pending.current) clearTimeout(pending.current); setStartState("idle"); }}>Cancel preparation</Action></div></div> : startState === "error" || startState === "unavailable" ? <div className={styles.error} role="alert"><p>{startState === "error" ? "Simulated start failure. Your configuration is preserved." : "Simulated unavailability. This configuration cannot be prepared right now."}</p><Action onClick={() => start()}>Try again</Action></div> : <div className={styles.setupFoot}><Action onClick={() => start()}>Start grid</Action><p className={styles.muted}>{member ? "Registered-player preview. Records shown later are simulated." : "Guest preview. Games do not enter rankings."}</p></div>}</Panel><div className={styles.actions}><Action secondary onClick={() => { setReturnPage("setup"); setPage("help"); }}>How to play</Action><Action secondary onClick={beginExample}>Practice grid</Action></div></>}
      {page === "play" && <><div className={styles.hud}><div><p className={styles.eyebrow}>{tutorial ? "Practice · " : ""}{size} × {size} · {difficulty}</p><h1 className={styles.srOnly} ref={heading} tabIndex={-1}>Three of a Kind grid</h1><p className={`${styles.reserve} ${game.score <= 500 ? styles.low : ""}`} aria-label={`Score ${game.score} of ${MAX}`}>{game.score.toLocaleString()} <small>/ {MAX.toLocaleString()} points</small></p></div><div className={styles.metrics}><div><p className={styles.muted}>Time</p><p aria-label={`Elapsed ${clock(game.elapsed)}`}>{clock(game.elapsed)}</p></div><div><p className={styles.muted}>Completed</p><p>{completeCount} / {size * size}</p></div></div><Action secondary onClick={() => open("settings")}>Settings</Action></div><div className={styles.costs}><span>Incorrect answer −{ERROR}</span><span>Correction −{CORRECTION}</span><span>No time limit</span></div>{game.score <= 500 && <p className={`${styles.strip} ${styles.warning}`}>Low reserve. An incorrect answer costs {ERROR}; a correction costs {CORRECTION}.</p>}{technical === "Recovery" && <div className={`${styles.strip} ${styles.warning}`} role="status"><strong>Connection interrupted</strong><p>The displayed grid and score are preserved. Retry the connection before submitting again.</p><Action secondary onClick={() => {setTechnical("");setNotice("Connection restored. Grid unchanged; no points deducted.");}}>Retry connection</Action></div>}{game.deadlock && <div className={`${styles.strip} ${styles.warning}`} role="status"><strong>Board unsolvable</strong><p>Your last placement is individually valid. Change an earlier choice to restore a complete solution. No extra points deducted.</p>{difficulty === "Easy" && <p>Review the first completed row. This is additional guidance, not an answer.</p>}</div>}<div className={styles.intersection}><p><strong>R{Math.floor(selected / size) + 1} / C{selected % size + 1}</strong> · {board.rows[Math.floor(selected / size)].label} <span aria-hidden="true">∩</span> {board.columns[selected % size].label}</p><span className={styles.muted}>{difficulty === "Hard" ? "Counts: initial names" : difficulty === "Expert" ? "Assistance: off" : "Counts: available names"}</span></div>{renderBoard()}<div className={styles.toast} role="status" aria-live="polite" style={{ marginTop: 16 }}>{notice}</div><div className={styles.actions}><Action secondary onClick={() => { setExitIntent("abandon"); setReturnPage("setup"); open("abandon"); }}>Back to setup</Action></div></>}
      {page === "results" && <><p className={styles.eyebrow}>{game.outcome === "victory" ? "The grid is complete" : "The grid has ended"}</p><h1 ref={heading} tabIndex={-1}>{game.outcome === "victory" ? game.errors === 0 && game.corrections === 0 ? "Perfect Grid" : "Grid completed" : game.outcome === "defeat" ? "Score depleted" : "Grid abandoned"}</h1><p className={styles.lead}>{size} × {size} · {difficulty} · {game.outcome === "victory" ? "Every card found its place." : "Review your final board or start a new grid."}</p><div className={styles.statsGrid}>{[["Final score", `${game.score.toLocaleString()} / ${MAX.toLocaleString()}`], ["Score retained", `${Math.round(game.score / MAX * 100)}%`], ["Completed cells", `${completeCount} / ${size * size}`], ["Elapsed time", clock(game.elapsed)], ["Incorrect answers", game.errors], ["Corrections", game.corrections]].map(([label, value]) => <div className={styles.stat} key={label}><span>{label}</span><strong>{value}</strong></div>)}</div><p className={styles.strip}>{tutorial ? "Practice complete. No records, rankings or statistics affected." : member ? `Simulated account result. ${game.outcome === "victory" ? `${isPersonalBest ? "New personal best." : "Your existing personal best is retained."} ${resultPosition ? `Best record: ${resultPosition.score.toLocaleString()} · ${clock(resultPosition.elapsed)} · rank ${resultPosition.rank} in ${size} × ${size} / ${difficulty}.` : "No ranked record in this segment."}` : "This result is not a victory and does not enter the leaderboard."}` : "Guest result. No record saved and no leaderboard entry created."}</p><div className={styles.actions}><Action onClick={() => start(tutorial)}>Play again</Action><Action secondary onClick={() => setPage("setup")}>Start a new game</Action><Action secondary onClick={() => { setLeaderSize(size); setLeaderDifficulty(difficulty); setPage("leaderboard"); }}>View leaderboard</Action><Action secondary onClick={() => setPage("hub")}>Return to hub</Action></div>{game.events.length > 0 ? <details className={styles.breakdown}><summary>Score breakdown · {MAX - game.score} points lost</summary><div className={styles.statsGrid}>{[["Starting score", MAX], ["Incorrect-answer losses", game.events.filter(e => e.kind.startsWith("Incorrect")).reduce((n, e) => n + e.cost, 0)], ["Correction losses", game.events.filter(e => !e.kind.startsWith("Incorrect")).reduce((n, e) => n + e.cost, 0)], ["Final score", game.score]].map(([label, value]) => <div className={styles.stat} key={label}><span>{label}</span><strong>{Number(value).toLocaleString()}</strong></div>)}</div><ol className={styles.events}>{game.events.map((event, i) => <li key={i}><div><strong>{event.kind}</strong><p>R{Math.floor(event.cell / size) + 1}/C{event.cell % size + 1} · {event.card} · {pitchLabel(event.pitch)}</p>{event.previous && <p className={styles.muted}>Previously: {event.previous}{event.previousPitch !== undefined ? ` · ${pitchLabel(event.previousPitch)}` : ""}</p>}<p className={styles.muted}>{event.details.join(" ")}</p></div><div><strong>−{event.cost}</strong>{event.nominalCost && event.nominalCost !== event.cost && <p className={styles.muted}>Nominal penalty {event.nominalCost}; actual deduction {event.cost}</p>}<p className={styles.muted}>{clock(event.time)} · {event.remaining.toLocaleString()} remain</p></div></li>)}</ol></details> : <p className={styles.strip}>No points lost. No penalty history to inspect.</p>}<h2 style={{ margin: "28px 0 16px" }}>Final board</h2>{renderBoard(true)}</>}
      {page === "leaderboard" && <><h1 ref={heading} tabIndex={-1}>Leaderboard</h1><p className={styles.lead}>Highest final score. Fastest elapsed time breaks a tie. Exact ties share a rank.</p><Panel variant="subtle" className={styles.panel}>
        <div className={styles.inputRow}><label>Board size <select value={leaderSize} onChange={e => {setLeaderSize(Number(e.target.value) as Size);setTechnical("");}}>{[3,4,5].map(n => <option key={n} value={n}>{n} × {n}</option>)}</select></label><label>Difficulty <select value={leaderDifficulty} onChange={e => {setLeaderDifficulty(e.target.value as Difficulty);setTechnical("");}}>{DIFFICULTIES.map(d => <option key={d}>{d}</option>)}</select></label></div>
        <p className={styles.muted}>Simulated entries · {leaderSize} × {leaderSize} · {leaderDifficulty}</p>
        {technical === "Leaderboard loading" ? <div className={styles.loading} role="status"><div className={styles.skeleton} />Loading standings…<div className={styles.actions}><Action secondary onClick={() => setTechnical("")}>Finish simulated loading</Action></div></div> : technical === "Leaderboard error" ? <div className={styles.error} role="alert"><p>Simulated leaderboard failure. Your selected filters are preserved.</p><Action onClick={() => setTechnical("")}>Retry standings</Action></div> : technical === "Empty leaderboard" ? <div className={styles.empty}><h2>No records yet</h2><p>No victories have been recorded in this review segment.</p></div> : <>
          <div className={styles.tableWrap}><table className={styles.table}><thead><tr><th scope="col">Rank</th><th scope="col">Player</th><th scope="col">Score</th><th scope="col">Time</th></tr></thead><tbody>{boardEntries.map(entry => <tr key={entry.player}><td>{entry.rank}</td><td>{entry.player}{entry.score === MAX && <span className={styles.muted}> · Perfect Grid</span>}</td><td>{entry.score.toLocaleString()}</td><td>{clock(entry.elapsed)}</td></tr>)}</tbody></table></div>
          <p className={styles.strip}>{!member ? "Guest preview. Sign in before a real game to qualify; no sign-in is performed here." : boardPersonal ? `Your simulated best: ${boardPersonal.score.toLocaleString()} · ${clock(boardPersonal.elapsed)} · rank ${boardPersonal.rank} in ${leaderSize} × ${leaderSize} / ${leaderDifficulty}.` : "You have no ranked victory in this review segment yet. Complete a grid with points remaining to qualify."}</p>
          {technical === "Tied results" && <p className={styles.muted}>Oakwarden and Silverleaf have the same score and elapsed time, so both rank 1. The next rank is 3; no third performance criterion is used.</p>}
          <div className={styles.actions}><Action secondary disabled>Previous</Action><span className={styles.muted}>Page 1 of 1</span><Action secondary disabled>Next</Action></div>
        </>}
      </Panel><div className={styles.actions}><Action onClick={() => {setTechnical("");setPage("setup");}}>Play Three of a Kind</Action></div></>}

      {page === "archive" && <><p className={styles.eyebrow}>Three of a Kind</p><h1 ref={heading} tabIndex={-1}>Your archive</h1><div className={styles.actions}><Action secondary onClick={() => setPage("profile")}>View Codex profile</Action></div>
        {!member ? <Panel variant="subtle" className={styles.panel}><h2>Your records belong here</h2><p>Guest games do not create an account history. Select the simulated registered session in design-review controls to inspect this view.</p></Panel> : technical === "Missing records" ? <Panel variant="subtle" className={styles.panel}><h2>No grids completed yet</h2><p>Your results will appear after your first recorded game.</p><Action onClick={() => {setTechnical("");setPage("setup");}}>Start a grid</Action></Panel> : <>
          <div className={styles.statsGrid}>{[["Completed games","24"],["Victories","18"],["Defeats","6"],["Win rate","75%"],["Perfect Grids","4"],["Abandoned","1"]].map(([label,value]) => <div className={styles.stat} key={label}><span>{label}</span><strong>{value}</strong></div>)}</div><p className={styles.muted}>Preset account summary; the current review result does not increment these totals. Win rate is victories divided by victories plus defeats; abandoned grids are shown separately and never qualify for rankings.</p>
          <Panel variant="subtle" className={styles.panel}><h2>Personal records</h2><div className={styles.inputRow}><label>Board size <select value={archiveSize} onChange={e => setArchiveSize(Number(e.target.value) as Size)}>{[3,4,5].map(n => <option key={n} value={n}>{n} × {n}</option>)}</select></label><label>Difficulty <select value={archiveDifficulty} onChange={e => setArchiveDifficulty(e.target.value as Difficulty)}>{DIFFICULTIES.map(d => <option key={d}>{d}</option>)}</select></label></div>
            <p className={styles.muted}>{archiveSize} × {archiveSize} / {archiveDifficulty} · best completion time among victories in this configuration.</p>
            {archiveBest && archiveFastest ? <div className={styles.statsGrid}><div className={styles.stat}><span>Best score</span><strong>{archiveBest.score.toLocaleString()}</strong><p className={styles.muted}>{clock(archiveBest.elapsed)}</p></div><div className={styles.stat}><span>Best completion time</span><strong>{clock(archiveFastest.elapsed)}</strong><p className={styles.muted}>{archiveFastest.score.toLocaleString()} points</p></div></div> : <div className={styles.empty}>No personal record in this configuration yet.</div>}
            <h2 style={{marginTop:24}}>Recent grids</h2>{HISTORY.map((entry,i) => <div className={styles.history} key={i}><div><strong>{entry.label}</strong><p className={styles.muted}>{entry.size} × {entry.size} · {entry.difficulty} · simulated history</p></div><span>{entry.score.toLocaleString()} · {clock(entry.elapsed)}</span><Action secondary onClick={() => loadScenario(entry.scenario,entry)}>View result</Action></div>)}
          </Panel><p className={styles.muted}>Recent rows are a representative subset of the simulated summary, not a complete replay. No global Codex or other-game statistics are changed.</p>
        </>}
      </>}

      {page === "help" && <><button type="button" className={styles.return} onClick={() => setPage(returnPage)}>← Return</button><h1 ref={heading} tabIndex={-1}>How to play</h1>{helpContent()}</>}
    </main>
    {page !== "hub" && page !== "profile" && <footer className={styles.foot}>Design prototype · Flesh and Blood card imagery belongs to its respective owners. Simulated play never enters production records.</footer>}
    <dialog ref={modal} className={styles.dialog} aria-labelledby="three-dialog-title" onCancel={e => { if (busy) e.preventDefault(); else close(); }} onClose={() => { setDialog(null); requestAnimationFrame(() => { const fallback = document.querySelector<HTMLButtonElement>(`[data-selected="true"]`); const target = trigger.current?.isConnected ? trigger.current : fallback; target?.focus(); }); }}>
      <div className={styles.dialogHeader}><div><h2 id="three-dialog-title">{dialog === "search" ? placed ? "Replace card" : "Choose a card" : dialog === "actions" ? cardById(placed?.cardId ?? CARDS[0].id).name : dialog === "preview" ? "Card preview" : dialog === "help" ? "How to play & FAQ" : dialog === "condition" ? "Grid condition" : dialog === "abandon" ? "Leave this grid?" : "Settings"}</h2>{(dialog === "search" || dialog === "actions") && <p className={styles.muted}>R{Math.floor(selected / size) + 1}/C{selected % size + 1} · {board.rows[Math.floor(selected / size)].label} · {board.columns[selected % size].label}</p>}</div><button type="button" className={styles.close} disabled={busy} onClick={close}>Close</button></div>
      <div className={styles.dialogBody} aria-busy={busy || undefined}>
      {dialog === "search" && <>{placed && <p className={styles.strip}>A valid replacement or pitch change costs {CORRECTION}. An incorrect answer costs {ERROR} and keeps {cardById(placed.cardId).name}.</p>}<label className={styles.searchLabel} htmlFor="three-card-search">Card name</label><Input id="three-card-search" ref={searchInput} className={styles.searchInput} value={query} onChange={e => setQuery(e.target.value)} placeholder="Type at least 3 characters" autoComplete="off" disabled={busy} aria-describedby="three-search-hint" /><p className={styles.muted} id="three-search-hint">Name search only. Select a pitch to submit immediately.</p>{feedback && <div className={styles.error} role="alert"><h3>{feedback.title}</h3><ul>{feedback.details.map((d, i) => <li key={i}>{d}</li>)}</ul>{technical && <Action secondary onClick={() => { setTechnical(""); setFeedback(null); }}>Retry connection</Action>}</div>}{busy ? <p role="status" className={styles.loading}>Checking placement…</p> : query.trim().length < 3 ? <p className={styles.empty}>Enter {3 - query.trim().length} more {query.trim().length === 2 ? "character" : "characters"} to search.</p> : searching || technical === "Search loading" ? <div className={styles.loading} role="status"><div className={styles.skeleton} />Searching…{technical && <Action secondary onClick={() => setTechnical("")}>Finish simulated loading</Action>}</div> : technical === "Search failure" ? <div className={styles.error} role="alert"><p>Simulated search failure. Your text is preserved.</p><Action onClick={() => setTechnical("")}>Retry search</Action></div> : matches.length === 0 ? <p className={styles.empty} role="status">No matching cards. Try another name.</p> : <ul className={styles.results} aria-label="Card name results">{matches.map(card => <li className={styles.searchCard} key={card.id}><div className={styles.thumb}><Art placement={{cardId: card.id, pitch: card.variants[0].pitch}} /></div><div className={styles.resultInfo}><strong>{card.name}</strong><div className={styles.pitchActions}>{card.variants.map(v => <button type="button" className={styles.pitchButton} style={{ borderTopColor: pitchColor(v.pitch) }} key={v.pitch ?? "none"} aria-label={`Submit ${card.name}, ${pitchLabel(v.pitch)}`} onClick={() => submit(card, v.pitch)} disabled={busy}>{pitchLabel(v.pitch)}</button>)}</div></div></li>)}</ul>}</>}
      {dialog === "actions" && placed && <><p>{pitchLabel(placed.pitch)} · Valid placement</p><div className={styles.actions}><Action onClick={() => setDialog("preview")}>View full card · free</Action><Action secondary onClick={() => { setQuery(""); setFeedback(null); setDialog("search"); }}>Replace · −{CORRECTION}</Action><Action secondary onClick={remove}>Remove · −{CORRECTION}</Action></div><h3 style={{ marginTop: 24 }}>Change pitch</h3><p className={styles.muted}>Successful change −{CORRECTION}; incorrect change −{ERROR}. The original stays if incorrect.</p><div className={styles.pitchActions}>{cardById(placed.cardId).variants.map(v => <button type="button" key={v.pitch ?? "none"} className={styles.pitchButton} style={{ borderTopColor: pitchColor(v.pitch) }} disabled={v.pitch === placed.pitch || busy} onClick={() => { setQuery(cardById(placed.cardId).name); setDialog("search"); submit(cardById(placed.cardId), v.pitch); }}>{pitchLabel(v.pitch)}{v.pitch === placed.pitch ? " · current" : ""}</button>)}</div><p className={styles.muted}>Opening, viewing and cancelling never deduct points.</p></>}
      {dialog === "preview" && placed && <><FullCard key={`${placed.cardId}-${placed.pitch}`} placement={placed} unavailable={technical === "Missing artwork"} /><p>{cardById(placed.cardId).name} · {pitchLabel(placed.pitch)}</p>{!game.outcome && <div className={styles.actions}><Action secondary onClick={() => setDialog("actions")}>Back to card actions</Action></div>}</>}
      {dialog === "condition" && <p className={styles.fullCondition}>{condition}</p>}
      {dialog === "help" && helpContent()}
      {dialog === "settings" && <><h3>Motion and sound</h3><p>Reduced motion follows your device setting. All gameplay feedback is available as text.</p><p className={styles.muted}>This experience is silent. The platform currently has no active shared sound system, so there is no sound switch to configure.</p></>}
      {dialog === "abandon" && <><p>{exitIntent === "practice" ? "Starting practice will end the active grid as abandoned. Cancel to keep playing your current grid." : "Your current grid will end as abandoned. It will not qualify as a victory or leaderboard submission."} No additional points are deducted.</p><div className={styles.actions}><Action data-safe-exit onClick={close}>Stay in grid</Action><Action secondary onClick={() => { if (exitIntent === "practice") launchExample(); else {close(); setGame(g => ({ ...g, outcome: "abandoned" })); setPage("results");} }}>{exitIntent === "practice" ? "Abandon and start practice" : "Abandon grid"}</Action></div><p className={styles.muted}>This prototype saves no history. Abandoned games are shown separately from wins and defeats in the archive fixture; win rate uses decided games only.</p></>}
      </div>
    </dialog>
  </div>;
}
function Row({ children }: { children: ReactNode }) { return <>{children}</>; }
