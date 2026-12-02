"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FutureSightLeaderboardResponse, FutureSightStatsResponse } from "@gac/shared/future-sight";
import { useAuth } from "@/components/auth/auth-context";
import { api } from "./api";
import { cormorant } from "./fonts";
import { deduction, errorMessage, percent, shortDate } from "./format";
import styles from "./future-sight.module.css";

export function FutureSightRecords({ archive = false }: { archive?: boolean }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <p role="status">Loading your session…</p>;
  return <ActorRecords key={user?.id ?? "guest"} archive={archive} signedIn={Boolean(user)} />;
}

export function Leaderboard({ data, signedIn }: { data: FutureSightLeaderboardResponse; signedIn: boolean }) {
  const own = data.personalBest;
  return <>
    {data.entries.length ? <div className={styles.tableWrap}><table className={styles.table}>
      <thead><tr><th scope="col">Rank</th><th scope="col">Player</th><th scope="col">Score</th><th scope="col">Deductions</th><th scope="col">Completed</th></tr></thead>
      <tbody>{data.entries.map(entry => <tr key={entry.userId}>
        <td data-label="Rank" className={styles.numeric}>{entry.rank}</td><td data-label="Player">{entry.displayName}</td>
        <td data-label="Score" className={styles.numeric}>{entry.score}</td><td data-label="Deductions" className={styles.numeric}>{deduction(entry.totalPenalty)}</td>
        <td data-label="Completed">{shortDate(entry.completedAt)}</td>
      </tr>)}</tbody>
    </table></div> : <p className={styles.muted}>No readings recorded yet. Be the first.</p>}
    <p className={styles.strip}>{own ? <>Your best: {own.score} points · rank {own.rank} · <Link href={`/future-sight/results/${encodeURIComponent(own.runId)}`}>View result</Link></>
      : signedIn ? "Complete a reading to set your first record." : "Guests do not enter the leaderboard. Sign in before starting a reading to qualify."}</p>
  </>;
}

export function Archive({ data }: { data: FutureSightStatsResponse }) {
  const { summary } = data;
  return <div className={styles.statsGrid}>
    {([["Readings played", summary.gamesPlayed], ["Best score", summary.bestScore ?? "—"], ["Correct answers", percent(summary.correctAnswerRate)], ["Cards that challenged Future Sight", summary.distinctCards]] as const)
      .map(([label, value]) => <div className={styles.stat} key={label}><span>{label}</span><strong>{value}</strong></div>)}
  </div>;
}

function ActorRecords({ archive, signedIn }: { archive: boolean; signedIn: boolean }) {
  const [board, setBoard] = useState<FutureSightLeaderboardResponse | null>(null), [stats, setStats] = useState<FutureSightStatsResponse | null>(null);
  const [loading, setLoading] = useState(!archive || signedIn), [error, setError] = useState(""), [retry, setRetry] = useState(0);
  useEffect(() => {
    if (archive && !signedIn) return;
    let cancelled = false;
    queueMicrotask(() => { if (!cancelled) { setLoading(true); setError(""); } });
    (archive ? api.stats().then(data => { if (!cancelled) setStats(data); }) : api.leaderboard().then(data => { if (!cancelled) setBoard(data); }))
      .catch(e => { if (!cancelled) setError(errorMessage(e, "Records unavailable.")); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [archive, signedIn, retry]);
  return <div className={`${styles.root} ${cormorant.variable}`}><div className={styles.main}>
    <p className={styles.eyebrow}>Future Sight</p>
    <h1>{archive ? "Your archive" : "Leaderboard"}</h1>
    <p className={styles.lead}>{archive ? "Your readings and personal records, separate from other Codex experiences." : "Best score per player. Fewer deductions break a tie, then the earlier reading."}</p>
    {error ? <div className={styles.error} role="alert"><p>{error}</p><button type="button" className={styles.secondary} onClick={() => setRetry(n => n + 1)}>Retry records</button></div>
      : archive && !signedIn ? <p className={styles.strip}>Sign in to view your archive. Guest readings do not create account records.</p>
      : loading ? <p role="status" className={styles.muted}>Loading records…</p>
      : archive ? stats && <><Archive data={stats} /><p className={styles.muted}>Abandoned readings are not counted.</p></>
      : board && <Leaderboard data={board} signedIn={signedIn} />}
    <div className={styles.actions}>
      <Link href="/future-sight" className={styles.primary}>Play Future Sight</Link>
      {archive ? <Link href="/future-sight/leaderboard" className={styles.secondary}>View leaderboard</Link> : signedIn && <Link href="/future-sight/stats" className={styles.secondary}>Your archive</Link>}
      {archive && <Link href="/profile">View Codex profile</Link>}
    </div>
  </div></div>;
}
