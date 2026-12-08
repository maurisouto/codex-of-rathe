"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PitchPerfectActionRequest, PitchPerfectRun, PitchPerfectRunAction } from "@gac/shared/pitch-perfect";
import { useAuth } from "@/components/auth/auth-context";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { api, errorMessage, errorStatus } from "./api";
import { Board, Decision, RunInfo, TurnActions } from "./board";
import { describeAction, difficultyLabel, puzzleTitle } from "./format";
import { CardText } from "./parts";
import { ResultPanel, outcome } from "./result";
import { stepOf, type Selection } from "./select";
import styles from "./pitch-perfect.module.css";

const storageKey = (actor: string, puzzleId: string) => `pitch-perfect-run:${actor}:${puzzleId}`;

export function PitchPerfectPlay({ puzzleId }: { puzzleId: string }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <p className={styles.muted} role="status">Loading your session…</p>;
  const actor = user?.id ?? "guest";
  return <ActorPlay key={actor} actor={actor} puzzleId={puzzleId} />;
}

/**
 * Plays one puzzle against the server. The screen renders only the server's redacted run and sends
 * back the exact legal action chosen, with a fresh request ID and the current revision. A network
 * failure keeps the same request for a retry; a conflict reloads the run.
 */
function ActorPlay({ actor, puzzleId }: { actor: string; puzzleId: string }) {
  const [run, setRun] = useState<PitchPerfectRun | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ message: string; retry?: () => void } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [confirm, setConfirm] = useState<{ kind: "finish"; action: PitchPerfectRunAction } | { kind: "restart" } | null>(null);
  // The decision being prepared on the board. Client-only until its exact legal action is sent.
  const [selection, setSelection] = useState<Selection | null>(null);
  const startRequest = useRef<{ requestId: string; restart: boolean } | null>(null);
  const pending = useRef<PitchPerfectActionRequest | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const lastView = useRef<string | null>(null);

  const show = useCallback((next: PitchPerfectRun) => {
    // Every run shown here is the server's current state, so an action left unsent by a network failure no
    // longer applies; a retry of that same request never passes through here. Nor does a decision still being
    // prepared on the board (restart, resume, reload after a 409): its previewed pitch belongs to the run it was made on.
    pending.current = null;
    setSelection(null);
    setRun(next);
    try { sessionStorage.setItem(storageKey(actor, puzzleId), next.runId); } catch { /* storage is optional */ }
  }, [actor, puzzleId]);

  const start = useCallback(async (restart: boolean) => {
    setBusy(true); setError(null); setNotice(null);
    // A retry after a network failure resends the same request, so the server never starts two runs.
    startRequest.current = startRequest.current?.restart === restart ? startRequest.current : { requestId: crypto.randomUUID(), restart };
    try {
      show(await api.start({ requestId: startRequest.current.requestId, puzzleId, restart }));
      startRequest.current = null;
    } catch (failure) {
      if (errorStatus(failure) !== null) startRequest.current = null;
      setError({ message: errorStatus(failure) === 404 ? "This puzzle is not in the current catalog." : errorMessage(failure), retry: errorStatus(failure) === 404 ? undefined : () => void start(restart) });
    } finally { setBusy(false); }
  }, [puzzleId, show]);

  // Show the run this tab last saw on this puzzle (so a reload never starts a new attempt), else start or resume one.
  useEffect(() => {
    let cancelled = false;
    let saved: string | null = null;
    try { saved = sessionStorage.getItem(storageKey(actor, puzzleId)); } catch { /* storage is optional */ }
    const open = async (): Promise<void> => {
      if (saved) {
        try {
          const existing = await api.run(saved);
          if (cancelled) return;
          if (existing.status !== "abandoned") return show(existing);
        } catch (failure) {
          if (cancelled) return;
          // Only a run that is gone may fall back to a start: a transient failure must not start (and count) a new attempt.
          if (errorStatus(failure) !== 404) return setError({ message: errorMessage(failure), retry: () => { setError(null); void open(); } });
        }
      }
      if (!cancelled) await start(false);
    };
    void open();
    return () => { cancelled = true; };
  }, [actor, puzzleId, show, start]);

  const refresh = useCallback(async (message: string) => {
    if (!run) return;
    try {
      show(await api.run(run.runId));
      setNotice(message);
    } catch (failure) { setError({ message: errorMessage(failure), retry: () => void refresh(message) }); }
  }, [run, show]);

  const send = useCallback(async () => {
    const request = pending.current;
    if (!run || !request) return;
    setBusy(true); setError(null); setNotice(null);
    try {
      const next = await api.act(run.runId, request);
      pending.current = null;
      show(next);
      setAnnouncement(`${describeAction(run, request.action).title}.${next.status === "complete" ? ` ${outcome(next.result).badge}.` : ""}`);
    } catch (failure) {
      const status = errorStatus(failure);
      if (status === null) {
        setError({ message: errorMessage(failure), retry: () => void send() });
      } else {
        pending.current = null;
        if (status === 409 || status === 400) await refresh("The puzzle changed since this screen last updated, so its current state was loaded. Your progress is kept; choose your next move again.");
        else setError({ message: errorMessage(failure) });
      }
    } finally { setBusy(false); }
  }, [refresh, run, show]);

  const act = useCallback((action: PitchPerfectRunAction) => {
    if (!run || run.status !== "active" || busy || pending.current) return;
    if (action.kind === "finish" || action.kind === "terra-finish") return setConfirm({ kind: "finish", action });
    pending.current = { requestId: crypto.randomUUID(), expectedRevision: run.revision, action };
    void send();
  }, [busy, run, send]);

  /**
   * Selects on the board or in the panel. A selection that leaves exactly one legal action sends it at once (no extra
   * click); anything else waits for a payment or a choice. Cancel (null) only clears client state: nothing was sent.
   */
  const choose = useCallback((next: Selection | null) => {
    if (!run || run.status !== "active" || busy || pending.current) return;
    const step = next ? stepOf(run, next) : null;
    if (step?.type === "send") { setSelection(null); act(step.action); return; }
    const previous = selection;
    setSelection(next);
    // A pitched card leaves the hand, taking focus with it: keyboard play continues on the next card that can pay.
    // A move to pick takes focus to the panel; the choices dialog focuses its own first option. Cancelling from the
    // dialog or the panel returns focus to the selected object, or to its Turn actions entry.
    requestAnimationFrame(() => {
      const focused = document.activeElement;
      const lost = !focused || focused === document.body;
      const origin = previous?.object ? `[data-object="${previous.object}"]` : `[aria-labelledby=pitch-perfect-actions] [data-subject="${previous?.subject}"]`;
      if (!step) { if (lost) (document.querySelector<HTMLElement>(origin) ?? heading.current)?.focus(); }
      else if (step.type === "pay") { if (lost) document.querySelector<HTMLElement>("[data-object][data-mark=pay]")?.focus(); }
      else if (step.type === "subject") document.getElementById("pitch-perfect-selected")?.focus();
    });
  }, [act, busy, run, selection]);

  // Escape cancels the selection (a preview open on the board takes the first Escape).
  const selecting = selection !== null && run?.status === "active" && selection.runId === run.runId && selection.revision === run.revision;
  useEffect(() => {
    if (!selecting) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) choose(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selecting, choose]);

  // Move focus to the decision (or the result) after every server update, so keyboard play continues in place.
  useEffect(() => {
    const view = run ? `${run.runId}:${run.revision}` : null;
    if (!view || lastView.current === view) return;
    const first = lastView.current === null;
    lastView.current = view;
    if (!first && run?.status === "complete" && heading.current) {
      // The result and its links, together, into view: on a 900px-tall screen focusing the heading alone left the
      // score and Play again below the fold. If they cannot all fit, the result heading comes first.
      heading.current.focus({ preventScroll: true });
      heading.current.closest("aside")?.lastElementChild?.scrollIntoView({ block: "nearest" });
      if (heading.current.getBoundingClientRect().top < 0) heading.current.scrollIntoView({ block: "start" });
    } else if (!first) heading.current?.focus();
  }, [run]);

  if (!run) return <div className={styles.main}>
    {error ? <div className={styles.error} role="alert"><p>{error.message}</p><div className={styles.actions}>
      {error.retry && <button type="button" className={styles.toggle} onClick={error.retry}>Try again</button>}
      <Link href="/pitch-perfect">Back to puzzles</Link>
    </div></div> : <p className={styles.muted} role="status">Setting up the puzzle…</p>}
  </div>;

  const finishing = confirm?.kind === "finish" ? confirm.action : null;
  return <div className={`${styles.main} ${styles.playScreen}`}>
    <p className={styles.srOnly} role="status" aria-live="polite">{announcement}</p>
    <div className={styles.top}>
      <div>
        <p className={styles.eyebrow}>{difficultyLabel(run.puzzle.difficulty)} · {run.catalog[run.state.hero]?.name ?? run.puzzle.hero}</p>
        <h1>{puzzleTitle(run.puzzle)}</h1>
        {run.catalog[run.state.hero] && <div className={styles.heroAbility}><span className={styles.eyebrow}>Hero ability</span><CardText text={run.catalog[run.state.hero]!.text} /></div>}
      </div>
      <div className={styles.actions}>
        <Link href="/pitch-perfect">All puzzles</Link>
        <Link href="/pitch-perfect/help">How to play</Link>
        {run.status === "active" && <button type="button" className={styles.toggle} aria-disabled={busy} onClick={() => !busy && setConfirm({ kind: "restart" })}>Restart puzzle</button>}
      </div>
    </div>
    <RunInfo run={run} />
    {notice && <p className={styles.notice} role="status">{notice}</p>}
    {error && <div className={styles.error} role="alert"><p>{error.message}</p>
      {error.retry && <button type="button" className={styles.toggle} onClick={error.retry}>Try again</button>}</div>}
    <div className={styles.playGrid}>
      <div className={styles.boardScroll}><Board run={run} play={run.status === "active" ? { selection, onSelect: choose } : undefined} /></div>
      {/* The selection's next step and Cancel, then the actions with no card on the board: beside the board, never over it. */}
      <aside className={styles.side} aria-label="Turn">
        {run.status === "active" && <Decision key={run.revision} run={run} disabled={busy} onAct={(action) => { setSelection(null); act(action); }} headingRef={heading}
          selection={selection} onSelect={choose} />}
        {run.status === "active" && <TurnActions run={run} disabled={busy} selection={selection} onSelect={choose} />}
        {run.status === "complete" && <>
          <ResultPanel result={run.result} headingRef={heading} />
          <div className={styles.actions}>
            <button type="button" className={styles.actionButton} style={{ width: "auto" }} aria-disabled={busy} onClick={() => !busy && void start(false)}>Play this puzzle again</button>
            <Link href="/pitch-perfect">Choose another puzzle</Link>
            <Link href="/pitch-perfect/leaderboard">Leaderboard</Link>
          </div>
        </>}
        {run.status === "abandoned" && <section className={styles.panel} aria-labelledby="pitch-perfect-abandoned">
          <h2 id="pitch-perfect-abandoned" ref={heading} tabIndex={-1}>This run was restarted</h2>
          <p>A newer run replaced this one, so it has no result.</p>
          <div className={styles.actions}><button type="button" className={styles.actionButton} style={{ width: "auto" }} aria-disabled={busy} onClick={() => !busy && void start(false)}>Continue the current run</button></div>
        </section>}
      </aside>
    </div>
    <ConfirmModal open={finishing !== null} title="Finish the turn?" destructive
      description={`This ends the puzzle and scores your turn as it stands. ${run.puzzle.objective.type === "MINIMUM_DAMAGE" ? `You need at least ${run.puzzle.objective.threshold} damage to complete it.` : "Any move left unplayed is lost."}`}
      confirmLabel="Finish the turn" cancelLabel="Keep playing"
      onCancel={() => setConfirm(null)}
      onConfirm={() => {
        if (!finishing || run.status !== "active") return;
        setConfirm(null);
        pending.current = { requestId: crypto.randomUUID(), expectedRevision: run.revision, action: finishing };
        void send();
      }} />
    <ConfirmModal open={confirm?.kind === "restart"} title="Restart this puzzle?" destructive
      description="Restarting abandons this run and starts the puzzle from its first state. It counts as a new attempt."
      confirmLabel="Restart puzzle" cancelLabel="Keep playing"
      onCancel={() => setConfirm(null)}
      onConfirm={() => { setConfirm(null); void start(true); }} />
  </div>;
}
