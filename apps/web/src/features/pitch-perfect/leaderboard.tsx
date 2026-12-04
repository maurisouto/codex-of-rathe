"use client";

import { useEffect, useState } from "react";
import type { PitchPerfectLeaderboardEntry, PitchPerfectLeaderboardResponse } from "@gac/shared/pitch-perfect";
import { useAuth } from "@/components/auth/auth-context";
import { EmptyStateWell } from "@/components/ui/empty-state";
import { api, errorMessage } from "./api";
import { shortDate } from "./format";
import styles from "./pitch-perfect.module.css";

function Row({ entry, self }: { entry: PitchPerfectLeaderboardEntry; self: boolean }) {
  return <tr data-self={self}>
    <td className={styles.numeric}>{entry.rank}</td>
    <td>{entry.displayName}{self && <span className={styles.muted}> (you)</span>}</td>
    <td className={styles.numeric} data-label="Pitch Perfect">{entry.pitchPerfect}</td>
    <td className={styles.numeric} data-label="Completed">{entry.completed}</td>
    <td className={styles.numeric} data-label="Attempts">{entry.attempts}</td>
    <td className={styles.numeric} data-label="Standing reached">{shortDate(entry.reachedAt)}</td>
  </tr>;
}

export function Leaderboard({ data, selfId }: { data: PitchPerfectLeaderboardResponse; selfId: string | null }) {
  const mine = data.personalBest;
  return <>
    {data.entries.length === 0 ? <EmptyStateWell title="No completed puzzles yet" description="Signed-in players appear here after they complete a puzzle." /> :
      <div className={styles.panel}><table className={styles.table}>
        <caption className={styles.srOnly}>Pitch Perfect leaderboard</caption>
        <thead><tr>
          <th scope="col">Rank</th><th scope="col">Player</th><th scope="col"><span className={styles.star} aria-hidden="true">★ </span>Pitch Perfect</th><th scope="col">Completed</th><th scope="col">Attempts</th><th scope="col">Standing reached</th>
        </tr></thead>
        <tbody>{data.entries.map((entry) => <Row key={entry.userId} entry={entry} self={entry.userId === selfId} />)}</tbody>
      </table></div>}
    {mine && !data.entries.some((entry) => entry.userId === mine.userId) && <section className={styles.panel} aria-labelledby="pitch-perfect-mine">
      <h2 id="pitch-perfect-mine">Your standing</h2>
      <table className={styles.table}><tbody><Row entry={mine} self /></tbody></table>
    </section>}
  </>;
}

export function PitchPerfectLeaderboard() {
  const { user, isLoading } = useAuth();
  const [data, setData] = useState<PitchPerfectLeaderboardResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (isLoading) return;
    const controller = new AbortController();
    api.leaderboard(controller.signal).then(setData, (failure: unknown) => { if (!controller.signal.aborted) setError(errorMessage(failure)); });
    return () => controller.abort();
  }, [isLoading, user?.id]);
  return <section aria-labelledby="pitch-perfect-ranking">
    <h2 id="pitch-perfect-ranking">How the ranking works</h2>
    <ol>
      <li><strong>Pitch Perfect:</strong> puzzles finished at their certified maximum. More ranks higher.</li>
      <li><strong>Completed:</strong> puzzles with a complete turn, perfect or not. Breaks ties on the first key.</li>
      <li><strong>Attempts:</strong> runs started on your completed puzzles, up to your best run on each. Fewer ranks higher, and replaying a solved puzzle never costs you.</li>
      <li><strong>Standing reached:</strong> when you reached your current standing. Earlier ranks higher.</li>
    </ol>
    <p className={styles.muted}>Only signed-in players are ranked, and only on the current version of each puzzle.</p>
    {error && <p className={styles.error} role="alert">{error}</p>}
    {!data && !error && <p className={styles.muted} role="status">Loading the leaderboard…</p>}
    {data && <Leaderboard data={data} selfId={user?.id ?? null} />}
  </section>;
}
