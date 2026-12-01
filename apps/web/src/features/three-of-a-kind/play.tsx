"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/auth/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Panel } from "@/components/ui/panel";
import { api, ApiError, clock, DIFFICULTIES, pitchColor, title, type Action, type Difficulty, type Game, type Line, type SearchCard, type Size } from "./api";
import { Board, lineState } from "./board";
import { Help } from "./help";
import styles from "./three-of-a-kind.module.css";

type Modal = "search" | "card" | "condition" | "help" | "faq" | "abandon" | null;
const CHECK_UNAVAILABLE = "Completion check unavailable. You can keep playing.";
const DEADLOCK = "Board cannot currently be completed. Your placement is valid. Change a placed card to continue toward a solution. No extra points deducted.";
const FULL_BOARD = "All cells are filled. A collective rule still needs attention. Change a placed card to meet the remaining rules. No extra points deducted.";
type Rejection = { title: string; submitted: string; note: string; rows: { label: string; description: string; failures: string[] }[]; other: string[]; remaining: number };

export function ThreeOfAKindPlay({ initialRunId }: { initialRunId?: string }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <p role="status">Loading your session…</p>;
  return <ActorGame key={`${user?.id ?? "guest"}:${initialRunId ?? "current"}`} initialRunId={initialRunId} />;
}
function ActorGame({ initialRunId }: { initialRunId?: string }) {
  const { user } = useAuth();
  const router = useRouter();
  const [size, setSize] = useState<Size>(3), [difficulty, setDifficulty] = useState<Difficulty>("NORMAL");
  const [destination, setDestination] = useState<string | null>(null);
  const [game, setGame] = useState<Game | null>(null), [selected, setSelected] = useState(0);
  const [busy, setBusy] = useState(false), [loading, setLoading] = useState(true), [error, setError] = useState("");
  const [modal, setModal] = useState<Modal>(null), [inspection, setInspection] = useState<{ title: string; description: string; line?: Line } | null>(null);
  const [query, setQuery] = useState(""), [cards, setCards] = useState<SearchCard[]>([]), [searching, setSearching] = useState(false), [searchError, setSearchError] = useState("");
  const [currentCard, setCurrentCard] = useState<SearchCard | null>(null);
  const [startUncertain, setStartUncertain] = useState(false);
  const [recoveryFailed, setRecoveryFailed] = useState(false);
  const [feedback, setFeedback] = useState<Rejection | null>(null), [notice, setNotice] = useState(""), [now, setNow] = useState(0), [retrySearch, setRetrySearch] = useState(0);
  const [pending, setPending] = useState<{ action: Action; requestId: string; expectedRevision: number } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null), trigger = useRef<HTMLElement | null>(null), lock = useRef(false), navigating = useRef(false), searchInput = useRef<HTMLInputElement>(null), outcomeHeading = useRef<HTMLHeadingElement>(null), boardHeading = useRef<HTMLHeadingElement>(null), sawDeadlock = useRef(false);
  const active = game?.status === "ACTIVE";
  const placed = game?.cells[selected];
  async function recover() {
    setLoading(true); setError("");
    try {
      const restored = game || initialRunId ? await api.game(game?.runId ?? initialRunId!) : await api.resume();
      setGame(restored); setSize(restored.size); setDifficulty(restored.difficulty); setPending(null); setStartUncertain(false);
      setRecoveryFailed(false);
      setModal(window.location.hash === "#faq" ? "faq" : window.location.hash === "#how" ? "help" : null);
    }
    catch (e) {
      const missingActiveRun = !initialRunId && e instanceof ApiError && e.status === 404;
      setRecoveryFailed(!missingActiveRun);
      setError(missingActiveRun ? "" : e instanceof Error ? e.message : "Unable to recover your grid.");
    }
    finally { setLoading(false); }
  }
  useEffect(() => { void recover(); /* Restore through the actor-authenticated API. */ }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (loading || game || initialRunId || !["#how", "#faq"].includes(window.location.hash)) return;
    requestAnimationFrame(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: "start" }));
  }, [loading, game, initialRunId]);
  useEffect(() => { if (!active) return; const tick = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(tick); }, [active]);
  useEffect(() => {
    const before = (event: BeforeUnloadEvent) => { if (!navigating.current) event.preventDefault(); };
    const navigate = (event: MouseEvent) => {
      const target = (event.target as HTMLElement).closest("a");
      if (!target || target.origin !== location.origin || target.target === "_blank") return;
      if (target.pathname === location.pathname && (target.hash === "#how" || target.hash === "#faq")) {
        if (!game) return;
        event.preventDefault();
        if (!lock.current) setModal(target.hash === "#faq" ? "faq" : "help");
        return;
      }
      if (!active) return;
      if (lock.current || pending) { event.preventDefault(); event.stopImmediatePropagation(); return; }
      if (target.pathname !== location.pathname) { event.preventDefault(); setDestination(target.href); setModal("abandon"); event.stopImmediatePropagation(); }
    };
    if (active) window.addEventListener("beforeunload", before);
    document.addEventListener("click", navigate, true);
    return () => { window.removeEventListener("beforeunload", before); document.removeEventListener("click", navigate, true); };
  }, [active, pending, game]);
  useEffect(() => {
    if (modal && !dialog.current?.open) { trigger.current = document.activeElement as HTMLElement; dialog.current?.showModal(); }
    else if (!modal) dialog.current?.close();
    if (modal === "search") requestAnimationFrame(() => searchInput.current?.focus());
  }, [modal]);
  useEffect(() => {
    if (game && game.status !== "ACTIVE") {
      setModal(current => current === "help" || current === "faq" ? current : null);
      requestAnimationFrame(() => outcomeHeading.current?.focus());
    }
  }, [game?.status]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (game?.feasibility === "UNSAT") sawDeadlock.current = true;
    // Strips inserted with their text are often not read, so board-wide states also go through the polite notice.
    if (game?.status !== "ACTIVE") return;
    if (game.cells.every(Boolean)) setNotice(FULL_BOARD);
    else if (game.feasibility === "UNSAT") setNotice(DEADLOCK);
    else if (game.feasibility === "UNKNOWN") setNotice(CHECK_UNAVAILABLE);
    else if (game.feasibility === "SAT" && sawDeadlock.current) {
      sawDeadlock.current = false;
      setNotice("The board can be completed again.");
    }
  }, [game?.revision, game?.feasibility]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (modal !== "search" || !game || query.trim().length < 3 && !placed) { setCards([]); setCurrentCard(null); return; }
    const controller = new AbortController();
    setSearching(true); setSearchError("");
    const timer = setTimeout(() => { api.search(game.runId, selected, query.trim(), controller.signal).then(data => { if (!controller.signal.aborted) { setCards(data.results); setCurrentCard(data.current ?? null); } }).catch(e => { if (!controller.signal.aborted) setSearchError(e instanceof Error ? e.message : "Search unavailable."); }).finally(() => { if (!controller.signal.aborted) setSearching(false); }); }, 240);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query, selected, game, placed, modal, retrySearch]);
  useEffect(() => {
    if (!game || !active || game.feasibility !== "PENDING") return;
    let cancelled = false;
    // Most checks finish within tens of milliseconds, so ask early and then back off.
    const poll = () => api.game(game.runId).then(next => { if (cancelled) return; setNotice(current => current === CHECK_UNAVAILABLE ? "" : current); if (next.revision === game.revision && next.feasibility === "PENDING") timer = setTimeout(poll, 1800); else setGame(current => current && current.revision <= next.revision ? next : current); }).catch(() => { if (cancelled) return; setNotice(CHECK_UNAVAILABLE); timer = setTimeout(poll, 1800); });
    let timer = setTimeout(poll, 250);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [game, active]);
  function close() { if (!lock.current) { setModal(null); setFeedback(null); } }
  async function start() {
    if (lock.current) return; lock.current = true; setBusy(true); setError("");
    setRecoveryFailed(false);
    try {
      let resumed: Game | null = null;
      if (startUncertain) {
        try { resumed = await api.resume(); }
        catch (e) { if (!(e instanceof ApiError && e.status === 404)) throw e; }
      }
      const next: Game = resumed?.status === "ACTIVE" ? resumed : await api.start(size, difficulty);
      setGame(next); setSize(next.size); setDifficulty(next.difficulty); setSelected(0); setNotice(""); setPending(null); setStartUncertain(false);
      // The control that started the grid unmounts, so move focus to the new board instead of the document body.
      requestAnimationFrame(() => boardHeading.current?.focus());
      if (initialRunId) router.replace("/three-of-a-kind");
    } catch (e) { setStartUncertain(true); setError(e instanceof Error ? e.message : "Could not prepare this grid. Try again."); }
    finally { lock.current = false; setBusy(false); }
  }
  async function act(action: Action, requestId = crypto.randomUUID(), expectedRevision = game?.revision ?? 0) {
    if (!game || lock.current) return; lock.current = true; setBusy(true); setError("");
    try {
      const next = await api.act(game.runId, action, requestId, expectedRevision); setPending(null);
      // A completion check may already have delivered this revision with its proof; keep that over the pending copy.
      setGame(current => !current || next.revision > current.revision || current.feasibility === "PENDING" ? next : current);
      const fb = next.feedback;
      if (fb?.kind === "invalid" && next.status === "ACTIVE" && action.action === "place") {
        const row = Math.floor(action.cell / game.size), column = action.cell % game.size;
        const nominal = fb.nominalPenalty ?? fb.actualDeduction;
        setFeedback({
          title: `Incorrect answer · −${fb.actualDeduction} points${nominal !== fb.actualDeduction ? ` (penalty ${nominal})` : ""}`,
          submitted: `${submissionLabel(action.variantId)} was not placed.`,
          note: [fb.reason === "name-already-used" ? "This card name is already on the board." : "", placed ? `${placed.name} stays in this cell.` : ""].filter(Boolean).join(" "),
          rows: [["Row", game.rows[row]!.description, "row"], ["Column", game.columns[column]!.description, "column"]].map(([label, description, side]) => ({ label, description, failures: fb.failures.filter(f => f.condition === side).map(f => f.explanation) })),
          other: fb.failures.filter(f => !f.condition).map(f => f.explanation),
          remaining: next.score,
        });
      }
      else if (fb?.kind === "terminal" || next.status !== "ACTIVE") { trigger.current = null; setModal(null); setFeedback(null); setNotice(""); if (destination && action.action === "abandon") { navigating.current = true; window.location.assign(destination); return; } }
      else {
        setModal(null); setFeedback(null);
        if (destination && action.action === "abandon") { navigating.current = true; window.location.assign(destination); return; }
        const charge = fb?.actualDeduction ? ` ${fb.actualDeduction} points deducted for the correction.` : "";
        setNotice(action.action === "place" ? `${submissionLabel(action.variantId)} accepted.${charge} ${next.score} points remain.` : game.feasibility === "UNSAT" && next.feasibility === "SAT" ? "The board can be completed again." : action.action === "remove" ? `${placed?.name ?? "Card"} removed.${charge} ${next.score} points remain.` : "Placement accepted.");
      }
    } catch (e) {
      if (e instanceof ApiError && [401, 403, 404, 409].includes(e.status)) {
        setPending(null); setModal(null); setFeedback(null);
        let refreshed = true;
        try { const fresh = await api.game(game.runId); setGame(fresh); setNotice("Your grid was refreshed. Review the current board before choosing another action."); }
        // Without a board, Try again must recover the existing grid rather than start a new one.
        catch { refreshed = false; setGame(null); setRecoveryFailed(true); }
        setError(refreshed ? "The grid changed or this session no longer owns it. The current state has been refreshed; no action was replayed." : "The grid changed or this session no longer owns it, and it could not be refreshed. No action was replayed.");
        return;
      }
      setPending({ action, requestId, expectedRevision }); setFeedback(null); setError(`${e instanceof Error ? e.message : "Connection interrupted."} Retry the same action to safely confirm its result.`); }
    finally { lock.current = false; setBusy(false); }
  }
  function submissionLabel(variantId: string) {
    const group = [...cards, ...(currentCard ? [currentCard] : [])].find(c => c.variants.some(v => v.id === variantId));
    const variant = group?.variants.find(v => v.id === variantId);
    return group ? `${group.name}, ${variant?.pitchLabel ?? "No pitch"}` : "Submitted card";
  }
  function select(cell: number) { if (lock.current || pending) return; setSelected(cell); setFeedback(null); setQuery(""); if (game?.status === "ACTIVE") setModal(game.cells[cell] ? "card" : "search"); else if (game?.cells[cell]) setModal("card"); }
  const elapsed = game?.result?.elapsedMs ?? (game ? Math.max(game.elapsedMs ?? 0, (now || Date.now()) - (typeof game.startedAt === "number" ? game.startedAt : Date.parse(game.startedAt))) : 0);
  const full = game?.cells.every(Boolean), terminal = game && !active;
  const problem = game?.feasibility === "UNSAT";
  const events = game?.result?.events ?? game?.events ?? [];
  const board = game && <Board game={game} selected={selected} onSelect={select} onInspect={(heading, description, line) => { setInspection({ title: heading, description, line }); setModal("condition"); }} />;
  const errorBox = error && <div className={styles.error} role="alert"><p>{error}</p>{pending ? <Button disabled={busy} onClick={() => void act(pending.action, pending.requestId, pending.expectedRevision)}>Retry action</Button> : <Button disabled={busy} onClick={() => void (recoveryFailed || game || initialRunId ? recover() : start())}>Try again</Button>}</div>;
  return <div className={styles.root}><div className={styles.main}>{loading ? <p role="status" className={styles.loading}>Restoring your grid…</p> : !game ? <><div className={styles.hero}><img src="/design/three-of-a-kind/logo-horizontal.webp" alt="Three of a Kind" /><div><h1>Three of a Kind</h1><p className={styles.lead}>Every card has its place.</p></div></div><Panel variant="subtle" className={`${styles.panel} ${styles.setup}`}><fieldset className={styles.fieldset} disabled={busy}><legend>Board size</legend><div className={styles.options}>{([3,4,5] as Size[]).map(n => <label className={styles.option} key={n}><input type="radio" name="size" checked={size === n} onChange={() => setSize(n)} />{n} × {n}</label>)}</div></fieldset><fieldset className={styles.fieldset} disabled={busy}><legend>Difficulty</legend><div className={`${styles.options} ${styles.difficulty}`}>{DIFFICULTIES.map(d => <label className={styles.option} key={d}><input type="radio" name="difficulty" checked={difficulty === d} onChange={() => setDifficulty(d)} />{title(d)}</label>)}</div></fieldset>{errorBox}<div className={styles.setupFoot}><Button className={styles.action} disabled={busy} onClick={() => void start()}>{busy ? "Preparing grid…" : "Start grid"}</Button><p className={styles.muted}>{user ? "Signed-in games can enter your records." : "Guest games do not enter rankings. Sign in before starting to save records."}</p></div></Panel><Help /></> : <>
    <p className={styles.eyebrow}>{game.size} × {game.size} · {title(game.difficulty)}</p>
    {terminal ? <><h1 ref={outcomeHeading} tabIndex={-1}>{game.status === "WON" ? game.result?.perfectGrid ? "Perfect Grid" : "Grid completed" : game.status === "LOST" ? "Score depleted" : "Grid abandoned"}</h1><div className={styles.statsGrid}>{[["Final score",`${game.score} / ${game.maximumScore}`],["Score retained",`${Math.round(game.score / game.maximumScore * 100)}%`],["Elapsed time",clock(elapsed)],["Completed cells",`${game.cells.filter(Boolean).length} / ${game.size ** 2}`],["Incorrect answers", game.errors],["Corrections",game.corrections],...(game.lines.length ? [["Proven deadlocks", game.result?.provenDeadlocks ?? 0]] : [])].map(([label,value]) => <div className={styles.stat} key={label}><span>{label}</span><strong>{value}</strong></div>)}</div><p className={styles.strip}>{game.personalBest && "New personal best. "}{(game.isGuest ?? !user) ? "Guest result. No leaderboard entry created." : game.status === "WON" ? "Your result has been recorded." : "This result does not qualify for rankings."}{game.status === "WON" && game.ranked && game.result?.rank != null && <span> {game.personalBest ? "Your leaderboard position" : "Your best result ranks"}: #{game.result.rank}.</span>}</p><div className={styles.actions}><Button disabled={busy} className={styles.action} onClick={() => void start()}>Play again</Button><Button variant="outline" onClick={() => { setGame(null); setError(""); }}>Start a new game</Button><Link href={`/three-of-a-kind/leaderboard?size=${game.size}&difficulty=${game.difficulty}`}>View leaderboard</Link><Link href="/">Return to hub</Link></div>{(game.result?.events ?? game.events ?? []).length > 0 && <details className={styles.breakdown}><summary>Score breakdown · {game.maximumScore - game.score} points lost</summary><div className={styles.statsGrid}>{[["Starting score", game.maximumScore],["Incorrect-answer losses", events.filter(e => e.type === "ERROR").reduce((sum,e) => sum + e.actualDeduction,0)],["Correction losses", events.filter(e => e.type === "CORRECTION").reduce((sum,e) => sum + e.actualDeduction,0)],["Final score", game.score]].map(([label,value]) => <div className={styles.stat} key={label}><span>{label}</span><strong>{value}</strong></div>)}</div><ol className={styles.events}>{(game.result?.events ?? game.events ?? []).map(event => <li key={event.sequence}><div>{(() => { const removal = event.type === "CORRECTION" && event.submittedCard?.variantId === event.previousCard?.variantId; const card = (c: NonNullable<typeof event.previousCard>) => `${c.name} · ${c.pitchLabel ?? "No pitch"}`; return <><strong>{event.type === "ERROR" ? event.previousCard ? "Incorrect replacement" : "Incorrect answer" : removal ? "Removal" : event.submittedCard?.name === event.previousCard?.name ? "Pitch change" : "Replacement"}</strong><p>R{Math.floor(event.cell / game.size) + 1}/C{event.cell % game.size + 1} · {clock(event.elapsedMs)}</p>{removal ? event.previousCard && <p>Removed: {card(event.previousCard)}</p> : <>{event.submittedCard && <p>Submitted: {card(event.submittedCard)}</p>}{event.previousCard && <p>{event.type === "ERROR" ? "Kept" : "Previously"}: {card(event.previousCard)}</p>}</>}</>; })()}{event.failures.map((f,i) => <p key={i}>{f.explanation}</p>)}</div><div>−{event.actualDeduction}<p>{event.remainingScore} remain</p>{event.actualDeduction !== event.nominalPenalty && <p>Nominal penalty {event.nominalPenalty}</p>}</div></li>)}</ol></details>}<h2>Final board</h2>{game.lines.length > 0 && <p>Collective rules · {game.lines.filter(l => l.state === "satisfied").length} of {game.lines.length} satisfied</p>}</> : <><h1 ref={boardHeading} tabIndex={-1} className={styles.srOnly}>Three of a Kind grid</h1><div className={styles.hud}><div><p className={styles.reserve}>{game.score.toLocaleString()} <small>/ {game.maximumScore.toLocaleString()} points</small></p></div><div className={styles.metrics}><div><p>Time</p><p>{clock(elapsed)}</p></div><div><p>Completed</p><p>{game.cells.filter(Boolean).length} / {game.size ** 2}</p></div></div><Button variant="outline" onClick={() => setModal("help")}>How to play</Button></div>{game.score <= Math.max(game.errorPenalty * 2, game.maximumScore * .15) && <p className={`${styles.strip} ${styles.warning}`} role="status">Low reserve. An incorrect answer costs {game.errorPenalty}; a correction costs {game.correctionPenalty}.</p>}<div className={styles.costs}><span>Incorrect answer −{game.errorPenalty}</span><span>Correction −{game.correctionPenalty}</span><span>No time limit</span></div>{(problem || full) && <div className={`${styles.strip} ${styles.warning}`}>{full ? "All cells are filled. A collective rule still needs attention. Change a placed card to meet the remaining rules." : "Board cannot currently be completed. Your placement is valid. Change a placed card to continue toward a solution."} No extra points deducted.</div>}{game.feasibility === "UNKNOWN" && <p className={styles.strip}>{CHECK_UNAVAILABLE}</p>}<div className={styles.intersection}><p><strong>R{Math.floor(selected / game.size) + 1} / C{selected % game.size + 1}</strong> · {game.rows[Math.floor(selected / game.size)].label} ∩ {game.columns[selected % game.size].label}</p>{game.lines.length > 0 && <span className={styles.muted}>Collective rules apply to the whole row or column.</span>}{(game.assistance?.updatedCounts || game.assistance?.initialCounts) && <p className={styles.muted}>{game.assistance.updatedCounts ? "Counts: available names" : "Counts: initial names"}. Counts do not guarantee a complete solution.</p>}</div></>}{errorBox}{board}<p className={notice === DEADLOCK || notice === FULL_BOARD || notice === CHECK_UNAVAILABLE && game.feasibility === "UNKNOWN" ? styles.srOnly : styles.toast} role="status" aria-live="polite">{notice}</p>{active && <div className={styles.actions}><Button variant="outline" disabled={busy || Boolean(pending)} onClick={() => { setDestination(null); setModal("abandon"); }}>Abandon grid</Button></div>}</>}
  </div><dialog ref={dialog} className={styles.dialog} aria-labelledby="three-dialog-title" onCancel={event => { if (busy) event.preventDefault(); else close(); }} onClose={() => { setModal(null); requestAnimationFrame(() => { if (trigger.current?.isConnected) trigger.current.focus(); else if (game?.status !== "ACTIVE") outcomeHeading.current?.focus(); }); }}><div className={styles.dialogHeader}><div><h2 id="three-dialog-title">{modal === "condition" ? inspection?.title : modal === "help" ? "How to play" : modal === "faq" ? "FAQ" : modal === "abandon" ? "Leave this grid?" : modal === "card" ? placed?.name : placed ? "Replace card" : "Choose a card"}</h2>{(modal === "search" || modal === "card") && game && <p className={styles.muted}>R{Math.floor(selected / game.size) + 1}/C{selected % game.size + 1} · {game.rows[Math.floor(selected / game.size)].description} · {game.columns[selected % game.size].description}</p>}</div><button type="button" className={styles.close} disabled={busy} onClick={close}>Close</button></div><div className={styles.dialogBody} aria-busy={busy}>
    {modal === "search" && <>{placed && <p className={styles.strip}>A valid replacement or pitch change costs {game?.correctionPenalty}. An incorrect answer costs {game?.errorPenalty} and keeps {placed.name}.</p>}<label className={styles.searchLabel} htmlFor="three-card-search">Card name</label><Input ref={searchInput} id="three-card-search" className={styles.searchInput} autoComplete="off" disabled={busy || Boolean(pending)} value={query} onChange={event => { setQuery(event.target.value); setFeedback(null); }} placeholder="Type at least 3 characters" /><p className={styles.muted}>Name search only. Select a pitch to submit immediately.</p>{feedback && <div className={styles.error} role="alert"><p><strong>{feedback.title}</strong></p><p>{feedback.submitted}{feedback.note && ` ${feedback.note}`}</p><ul>{feedback.rows.map(row => <li key={row.label}>{row.failures.length ? `${row.label} not satisfied. ${row.failures.join(" ")}` : `${row.label} satisfied: ${row.description}.`}</li>)}{feedback.other.map((text, i) => <li key={i}>{text}</li>)}</ul><p>{feedback.remaining.toLocaleString()} points remain.</p></div>}{errorBox}{query.trim().length < 3 && !currentCard ? <p className={styles.empty}>Type at least 3 characters to search by name.</p> : searching ? <p role="status" className={styles.loading}>Searching…</p> : searchError ? <div className={styles.error} role="alert"><p>{searchError}</p><Button onClick={() => setRetrySearch(n => n + 1)}>Retry search</Button></div> : cards.length === 0 && !currentCard ? <p role="status" className={styles.empty}>No matching cards. Try another name.</p> : <ul className={styles.results}>{[...(currentCard ? [currentCard] : []), ...cards].map(card => <li key={card.name} className={styles.searchCard}><div className={styles.thumb}><div className={styles.art}><span className={styles.artFallback}>Artwork unavailable</span>{card.imageUrl && <img src={card.imageUrl} alt="" onError={event => { event.currentTarget.hidden = true; }} />}</div></div><div className={styles.resultInfo}><strong>{card.name}</strong>{card === currentCard && <span className={styles.muted}>Change pitch · current card</span>}<div className={styles.pitchActions}>{card.variants.map(variant => <button type="button" key={variant.id} className={styles.pitchButton} style={{ borderTopColor: pitchColor(variant.pitchLabel) }} disabled={busy || Boolean(pending) || variant.id === placed?.variantId || variant.current} aria-label={`Submit ${card.name}, ${variant.pitchLabel ?? "No pitch"}`} onClick={() => void act({ action: "place", cell: selected, variantId: variant.id })}>{variant.pitchLabel ?? "No pitch"}{(variant.id === placed?.variantId || variant.current) && " · current"}</button>)}</div></div></li>)}</ul>}{busy && <p role="status" className={styles.muted}>Checking placement…</p>}</>}
    {modal === "card" && placed && <><p>{placed.pitchLabel ?? "No pitch"}</p>{(placed.fullImageUrl || placed.imageUrl || placed.artUrl) && <img className={styles.previewImage} src={placed.fullImageUrl || placed.imageUrl || placed.artUrl} alt={`Full card: ${placed.name}`} />}{active && <><div className={styles.actions}><Button disabled={busy || Boolean(pending)} onClick={() => { setQuery(""); setModal("search"); }}>Replace card · −{game?.correctionPenalty} if valid</Button><Button disabled={busy || Boolean(pending)} variant="outline" onClick={() => void act({ action: "remove", cell: selected })}>Remove card · −{game?.correctionPenalty}</Button></div><p className={styles.muted}>To change pitch, choose Replace card, then another pitch of this card. Viewing and cancelling are free.</p>{errorBox}</>}</>}
    {modal === "condition" && inspection && <><h3>Individual condition</h3><p>{inspection.description}</p>{inspection.line && <><h3>Collective rule</h3><p>{inspection.line.description}</p><h3>Current progress</h3><p>{inspection.line.detail ?? `${inspection.line.progress}.`} {inspection.line.completed} of {inspection.line.total} cards placed.</p><p>{lineState[inspection.line.state]}</p>{inspection.line.explanation && <p>{inspection.line.explanation}</p>}{!inspection.line.missingDetails?.length && inspection.line.missing.map(cell => <p key={cell}>R{Math.floor(cell / (game?.size ?? 3)) + 1}/C{cell % (game?.size ?? 3) + 1}: {game?.cells[cell]?.name} has no supported value for this rule.</p>)}{inspection.line.missingDetails?.map(detail => <p key={detail.cell}>R{Math.floor(detail.cell / (game?.size ?? 3)) + 1}/C{detail.cell % (game?.size ?? 3) + 1}: {game?.cells[detail.cell]?.name} {detail.kind === "missing" ? `has no printed ${detail.attribute}.` : `has a variable ${detail.attribute} value, ${detail.token ?? "unsupported"}, that this rule cannot use.`}</p>)}</>}</>}
    {modal === "help" && <Help section="how" />}{modal === "faq" && <Help section="faq" />}{modal === "abandon" && <><p>This grid will end as abandoned and will not qualify for rankings. No additional points are deducted.</p><div className={styles.actions}><Button autoFocus onClick={close}>Stay in grid</Button><Button variant="outline" disabled={busy} onClick={() => void act({ action: "abandon" })}>Abandon grid</Button></div>{errorBox}</>}
  </div></dialog></div>;
}
