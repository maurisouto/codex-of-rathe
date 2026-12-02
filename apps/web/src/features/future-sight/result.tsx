"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FutureSightResult } from "@gac/shared/future-sight";
import { useAuth } from "@/components/auth/auth-context";
import { api } from "./api";
import { cormorant } from "./fonts";
import { errorMessage, errorStatus } from "./format";
import { Summary } from "./summary";
import styles from "./future-sight.module.css";

export function FutureSightResultView({ runId }: { runId: string }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <p role="status">Loading your session…</p>;
  return <ActorResult key={user?.id ?? "guest"} runId={runId} />;
}

function ActorResult({ runId }: { runId: string }) {
  const [result, setResult] = useState<FutureSightResult | null>(null), [error, setError] = useState(""), [retry, setRetry] = useState(0);
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => { if (!cancelled) setError(""); });
    api.result(runId).then(data => { if (!cancelled) setResult(data); }).catch(e => {
      if (!cancelled) setError(errorStatus(e) === 404 ? "This result is unavailable. Results are visible only to the player who completed the reading." : errorMessage(e, "Result unavailable."));
    });
    return () => { cancelled = true; };
  }, [runId, retry]);
  return <div className={`${styles.root} ${cormorant.variable}`}><div className={styles.main}>
    {result ? <Summary result={result} /> : error ? <><h1>Result</h1><div className={styles.error} role="alert"><p>{error}</p><button type="button" className={styles.secondary} onClick={() => setRetry(n => n + 1)}>Try again</button></div></> : <p role="status" className={styles.muted}>Loading result…</p>}
    <div className={styles.actions}>
      <Link href="/future-sight" className={styles.primary}>New reading</Link>
      <Link href="/future-sight/leaderboard" className={styles.secondary}>View leaderboard</Link>
    </div>
  </div></div>;
}
