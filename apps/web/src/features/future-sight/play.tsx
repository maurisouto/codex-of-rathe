"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FUTURE_SIGHT_ANSWERS, type FutureSightAnswer, type FutureSightCard, type FutureSightRun } from "@gac/shared/future-sight";
import { useAuth } from "@/components/auth/auth-context";
import { api } from "./api";
import { cormorant } from "./fonts";
import { ALT_ART_NOTICE, ANSWER_LABELS, cardLabel, errorMessage, errorStatus } from "./format";
import { Help } from "./help";
import { CardArt, Pitch, Wordmark } from "./parts";
import { Summary } from "./summary";
import styles from "./future-sight.module.css";

type Mutation = { kind: "answer"; questionId: string; answer: FutureSightAnswer } | { kind: "guess"; accepted: boolean } | { kind: "choose"; card: FutureSightCard };
type Attempt = { mutation: Mutation; requestId: string; expectedRevision: number };
type View = "intro" | "question" | "guess" | "choose_card" | "complete" | "abandoned";

export function viewOf(run: FutureSightRun | null): View {
  if (!run) return "intro";
  return run.status === "active" ? run.next.kind : run.status;
}

export function FutureSightPlay() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <p role="status">Loading your session…</p>;
  return <ActorPlay key={user?.id ?? "guest"} signedIn={Boolean(user)} />;
}

function ActorPlay({ signedIn }: { signedIn: boolean }) {
  const [run, setRun] = useState<FutureSightRun | null>(null);
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [announcement, setAnnouncement] = useState("");
  const [retry, setRetry] = useState<Attempt | null>(null), [startRequestId, setStartRequestId] = useState<string | null>(null);
  const [modal, setModal] = useState<"help" | "leave" | null>(null), [destination, setDestination] = useState<string | null>(null);
  const lock = useRef(false), navigating = useRef(false), dialog = useRef<HTMLDialogElement>(null), heading = useRef<HTMLHeadingElement>(null), lastView = useRef<View>("intro");
  const view = viewOf(run);
  const active = run?.status === "active";

  // Keep focus on the answer buttons between consecutive questions; move it to the new heading when the screen changes.
  useEffect(() => {
    if (view !== lastView.current && view !== "intro") heading.current?.focus();
    lastView.current = view;
  }, [view]);
  useEffect(() => {
    if (modal && !dialog.current?.open) dialog.current?.showModal();
    else if (!modal && dialog.current?.open) dialog.current.close();
  }, [modal]);
  useEffect(() => {
    if (!active) return;
    const before = (event: BeforeUnloadEvent) => { if (!navigating.current) event.preventDefault(); };
    const click = (event: MouseEvent) => {
      const target = (event.target as HTMLElement).closest("a");
      if (!target || target.origin !== location.origin || target.target === "_blank" || target.pathname === location.pathname) return;
      event.preventDefault(); event.stopImmediatePropagation();
      if (!lock.current) { setDestination(target.href); setModal("leave"); }
    };
    window.addEventListener("beforeunload", before);
    document.addEventListener("click", click, true);
    return () => { window.removeEventListener("beforeunload", before); document.removeEventListener("click", click, true); };
  }, [active]);

  async function start() {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError(""); setRetry(null);
    // A retried start reuses its request ID so the server never opens a second reading.
    const requestId = startRequestId ?? crypto.randomUUID();
    setStartRequestId(requestId);
    try {
      const next = await api.start({ requestId });
      setStartRequestId(null); setRun(next); setModal(null);
      setAnnouncement(next.status === "active" && next.next.kind === "question" ? `Step 1. ${next.next.question.text}` : "");
    } catch (e) { setError(errorMessage(e, "Could not start a reading. Try again.")); }
    finally { lock.current = false; setBusy(false); }
  }

  async function send(attempt: Attempt) {
    if (!run || lock.current) return;
    lock.current = true; setBusy(true); setError("");
    const { mutation, requestId, expectedRevision } = attempt, base = { requestId, expectedRevision };
    try {
      const next = mutation.kind === "answer" ? await api.answer(run.runId, { ...base, questionId: mutation.questionId, answer: mutation.answer })
        : mutation.kind === "guess" ? await api.guess(run.runId, { ...base, accepted: mutation.accepted })
        : await api.choose(run.runId, { ...base, cardId: mutation.card.cardId });
      setRetry(null); setRun(next);
      setAnnouncement(next.status !== "active" ? "" : next.next.kind === "question" ? `Step ${next.stepCount + 1}. ${next.next.question.text}` : "");
    } catch (e) {
      const status = errorStatus(e);
      if (status !== null && [401, 403, 404, 409].includes(status)) {
        setRetry(null);
        try { setRun(await api.run(run.runId)); setError("Your reading changed or this session no longer owns it. The current state has been loaded; nothing was resent."); }
        catch { setRun(null); setError("This reading is no longer available. Start a new reading."); }
      } else {
        setRetry(attempt);
        setError(`${errorMessage(e, "Connection interrupted.")} Retry to safely confirm the same answer.`);
      }
    } finally { lock.current = false; setBusy(false); }
  }

  function act(mutation: Mutation) {
    if (!run || busy || retry) return;
    void send({ mutation, requestId: crypto.randomUUID(), expectedRevision: run.revision });
  }

  const errorBox = error && <div className={styles.error} role="alert"><p>{error}</p>
    {retry ? <button type="button" className={styles.primary} aria-disabled={busy} onClick={() => !busy && void send(retry)}>Retry</button>
      : !run && <button type="button" className={styles.primary} aria-disabled={busy} onClick={() => !busy && void start()}>Try again</button>}
  </div>;
  const hud = run && <div className={styles.hud}>
    <div className={styles.progress}><p>Step {Math.min(run.stepCount + 1, run.maxSteps)} of {run.maxSteps}</p><div className={styles.bar} aria-hidden="true"><span style={{ width: `${(run.stepCount / run.maxSteps) * 100}%` }} /></div></div>
    <button type="button" className={styles.secondary} onClick={() => setModal("help")}>How to play</button>
  </div>;

  return <div className={`${styles.root} ${cormorant.variable}`}><div className={styles.main}>
    <p className={styles.srOnly} role="status" aria-live="polite">{announcement}</p>
    {view === "intro" && <>
      <div className={styles.hero}>
        <Image src="/design/future-sight/mark-hero.webp" width={713} height={640} alt="" priority />
        <div><h1><Wordmark /></h1><p className={styles.lead}>Think of a card. We&apos;ll read your mind.</p></div>
      </div>
      <section className={styles.panel} aria-labelledby="future-sight-rule">
        <h2 id="future-sight-rule">Before the reading</h2>
        <p>Hold any Flesh and Blood card in mind: a hero, an attack, a token, a weapon, a piece of equipment. Never speak it and never type it. Future Sight reads only what you answer.</p>
        <div className={styles.rule}><p><strong>A card is its name and its pitch.</strong> Future Sight looks past the printing to the card itself: other sets, promos, foilings and artworks are the same card. Change the pitch and you change the card. Marvel is a printing rarity, not a separate card.</p></div>
        {errorBox}
        <div className={styles.actions}>
          <button type="button" className={styles.primary} aria-disabled={busy} onClick={() => !busy && void start()}>{busy ? "Starting…" : "Start reading"}</button>
          <p className={styles.muted}>{signedIn ? "Your completed readings can enter the leaderboard." : "Guests can play, but their readings do not enter the leaderboard. Sign in before you begin to keep your score."}</p>
        </div>
      </section>
      <Help />
    </>}

    {run?.status === "active" && run.next.kind === "question" && <>{hud}<section className={styles.panel} aria-labelledby="future-sight-question">
      <p className={styles.eyebrow}>Question {run.history.filter(entry => entry.kind === "question").length + 1}</p>
      <h1 id="future-sight-question" ref={heading} tabIndex={-1} className={styles.question} data-question-id={run.next.question.questionId}>{run.next.question.text}</h1>
      <ul className={styles.answers} aria-label="Your answer">{FUTURE_SIGHT_ANSWERS.map(answer => <li key={answer}>
        <button type="button" className={styles.answer} data-answer={answer} aria-disabled={busy || Boolean(retry)} onClick={() => run.next.kind === "question" && act({ kind: "answer", questionId: run.next.question.questionId, answer })}>{ANSWER_LABELS[answer]}</button>
      </li>)}</ul>
      <p className={`${styles.muted} ${styles.answerHint}`}>Be certain, or say Probably. A firm answer that proves wrong costs 3 points; I don&apos;t know costs 1.</p>
      {errorBox}
    </section></>}

    {run?.status === "active" && run.next.kind === "guess" && <>{hud}<section className={styles.panel} aria-labelledby="future-sight-guess">
      <p className={styles.eyebrow}>Future Sight guesses</p>
      <div className={styles.guess}>
        <CardArt card={run.next.card} alt={`Artwork: ${cardLabel(run.next.card)}`} />
        <div>
          <h1 id="future-sight-guess" ref={heading} tabIndex={-1}>Is your card {run.next.card.name}?</h1>
          <Pitch pitch={run.next.card.pitch} />
          <p className={styles.notice}>{ALT_ART_NOTICE}</p>
          <div className={styles.actions}>
            <button type="button" className={styles.primary} aria-disabled={busy || Boolean(retry)} onClick={() => act({ kind: "guess", accepted: true })}>Yes, that&apos;s my card</button>
            <button type="button" className={styles.secondary} aria-disabled={busy || Boolean(retry)} onClick={() => act({ kind: "guess", accepted: false })}>No, keep reading</button>
          </div>
          {errorBox}
        </div>
      </div>
    </section></>}

    {run?.status === "active" && run.next.kind === "choose_card" && <section className={styles.panel} aria-labelledby="future-sight-choose">
      <p className={styles.eyebrow}>Step limit reached · {run.stepCount} of {run.maxSteps}</p>
      <h1 id="future-sight-choose" ref={heading} tabIndex={-1}>Which card were you thinking of?</h1>
      <p>The sight has run its course. Search for your card and reveal it to see your summary. Every card is available, heroes and tokens included, and choosing adds no step.</p>
      <ChooseCard disabled={busy || Boolean(retry)} onChoose={card => act({ kind: "choose", card })} />
      {errorBox}
    </section>}

    {run?.status === "complete" && <>
      <Summary result={run.result} headingRef={heading} />
      <div className={styles.actions}>
        <button type="button" className={styles.primary} aria-disabled={busy} onClick={() => !busy && void start()}>New reading</button>
        <Link href="/future-sight/leaderboard" className={styles.secondary}>View leaderboard</Link>
        <Link href="/">Return to hub</Link>
      </div>
      {errorBox}
    </>}

    {run?.status === "abandoned" && <section className={styles.panel} aria-labelledby="future-sight-abandoned">
      <h1 id="future-sight-abandoned" ref={heading} tabIndex={-1}>Reading abandoned</h1>
      <p>This reading has faded and has no score. Begin a new one whenever you are ready.</p>
      <div className={styles.actions}><button type="button" className={styles.primary} aria-disabled={busy} onClick={() => !busy && void start()}>New reading</button></div>
      {errorBox}
    </section>}
  </div>
  <dialog ref={dialog} className={styles.dialog} aria-labelledby="future-sight-dialog-title" onClose={() => setModal(null)}>
    <div className={styles.dialogHeader}><h2 id="future-sight-dialog-title">{modal === "leave" ? "Leave this reading?" : "How to play"}</h2><button type="button" className={styles.secondary} onClick={() => setModal(null)}>Close</button></div>
    <div className={styles.dialogBody}>
      {modal === "help" && <Help />}
      {modal === "leave" && <><p>Unfinished readings are not restored. If you leave, this reading fades when you begin another, and it has no score.</p>
        <div className={styles.actions}><button type="button" className={styles.primary} autoFocus onClick={() => setModal(null)}>Stay</button><button type="button" className={styles.secondary} onClick={() => { navigating.current = true; if (destination) window.location.assign(destination); }}>Leave reading</button></div></>}
    </div>
  </dialog></div>;
}

function ChooseCard({ disabled, onChoose }: { disabled: boolean; onChoose: (card: FutureSightCard) => void }) {
  const [query, setQuery] = useState(""), [cards, setCards] = useState<FutureSightCard[]>([]), [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false), [error, setError] = useState(""), [attempt, setAttempt] = useState(0), [more, setMore] = useState<string | null>(null);
  const term = query.trim();
  useEffect(() => {
    if (term.length < 2) { queueMicrotask(() => { setCards([]); setCursor(null); setError(""); }); return; }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setLoading(true); setError("");
      api.search(term, more, controller.signal)
        .then(data => { setCards(current => more ? [...current, ...data.cards] : data.cards); setCursor(data.nextCursor); })
        .catch(e => { if (!controller.signal.aborted) setError(errorMessage(e, "Search unavailable.")); })
        .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, more ? 0 : 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [term, more, attempt]);
  return <div>
    <div className={styles.search}>
      <label htmlFor="future-sight-search">Card name</label>
      <input id="future-sight-search" type="search" autoComplete="off" value={query} onChange={event => { setMore(null); setQuery(event.target.value); }} placeholder="Type at least 2 characters" />
    </div>
    <div aria-live="polite">
      {term.length < 2 ? <p className={styles.muted}>Type at least 2 characters to search by name.</p>
        : error ? <div className={styles.error} role="alert"><p>{error}</p><button type="button" className={styles.secondary} onClick={() => setAttempt(n => n + 1)}>Retry search</button></div>
        : loading && !cards.length ? <p className={styles.muted}>Searching…</p>
        : !cards.length ? <p className={styles.muted}>No matching cards. Try another name.</p>
        : <p className={styles.srOnly}>{cards.length} cards found.</p>}
    </div>
    {cards.length > 0 && term.length >= 2 && <ul className={styles.results}>{cards.map(card => <li key={card.cardId} className={styles.result}>
      <CardArt card={card} />
      <div><strong>{card.name}</strong><Pitch pitch={card.pitch} /></div>
      <button type="button" className={styles.secondary} aria-disabled={disabled} aria-label={`Choose ${cardLabel(card)}`} onClick={() => !disabled && onChoose(card)}>This is my card</button>
    </li>)}</ul>}
    {cursor && term.length >= 2 && !error && <button type="button" className={styles.secondary} aria-disabled={loading} onClick={() => !loading && setMore(cursor)}>{loading ? "Loading…" : "Show more cards"}</button>}
  </div>;
}
