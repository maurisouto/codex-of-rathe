import Image from "next/image";
import type { Ref } from "react";
import type { PitchPerfectResult } from "@gac/shared/pitch-perfect";
import styles from "./pitch-perfect.module.css";

const titleCase = (value: string) => value.split("-").map((word) => word[0]!.toUpperCase() + word.slice(1)).join(" ");

/** The server's verdict. `completed` and `perfect` come computed from the server and are never re-derived here. */
export function outcome(result: PitchPerfectResult) {
  if (result.perfect) return { tone: "perfect", badge: "Pitch Perfect" } as const;
  if (result.completed) return { tone: "complete", badge: "Turn complete" } as const;
  return { tone: "missed", badge: "Objective not met" } as const;
}

function explanation(result: PitchPerfectResult) {
  const { objective } = result;
  if (objective.type === "MINIMUM_DAMAGE") {
    return result.completed
      ? `You reached the threshold of ${objective.threshold} damage. This objective asks only to reach it.`
      : `You dealt ${result.damage} damage. This puzzle needs at least ${objective.threshold}.`;
  }
  const unit = objective.type === "MAXIMUM_VALUE" ? "value" : "damage";
  if (result.perfect) return `You matched the certified maximum: ${result.maximum} ${unit}.`;
  return `Your turn is complete with ${result.score} ${unit}. The certified maximum for this puzzle is ${result.maximum}.`;
}

export function ResultPanel({ result, headingRef }: { result: PitchPerfectResult; headingRef?: Ref<HTMLHeadingElement> }) {
  const { tone, badge } = outcome(result);
  const value = result.objective.type === "MAXIMUM_VALUE" ? result.breakdown : null;
  return <section className={styles.panel} data-result={tone} aria-labelledby="pitch-perfect-result">
    <p className={styles.eyebrow}>Result</p>
    {tone === "perfect" && <Image className={styles.seal} src="/design/pitch-perfect/mark-seal.webp" width={247} height={240} alt="" />}
    <h2 id="pitch-perfect-result" ref={headingRef} tabIndex={-1}><span className={styles.badge} data-tone={tone}>{tone === "perfect" ? "★ " : tone === "complete" ? "✓ " : ""}{badge}</span></h2>
    {tone === "perfect" && <div className={styles.ornament} aria-hidden="true"><span>✦</span></div>}
    <p>{explanation(result)}</p>
    <ul className={styles.scoreGrid} aria-label="Final score">
      {value ? <>
        <li className={styles.stat}><span>Value</span><strong>{result.score}</strong></li>
        <li className={styles.stat}><span>Damage</span><strong>{value.damage}</strong><small>{value.physical} physical{value.arcane ? `, ${value.arcane} arcane` : ""}</small></li>
        <li className={styles.stat}><span>Value from damage</span><strong>{value.damageValue ?? 0}</strong></li>
        <li className={styles.stat}><span>Value from tokens</span><strong>{value.tokenValue ?? 0}</strong>
          <small>{value.tokens?.filter((token) => token.count > 0).map((token) => `${titleCase(token.type)} ×${token.count} at ${token.weight} each`).join(", ") || "No tokens generated"}</small></li>
      </> : <li className={styles.stat}><span>Damage</span><strong>{result.damage}</strong></li>}
      {result.objective.type !== "MINIMUM_DAMAGE" && <li className={styles.stat}><span>Certified maximum</span><strong>{result.maximum}</strong><small>{value ? "value" : "damage"}</small></li>}
      {result.objective.type === "MINIMUM_DAMAGE" && <li className={styles.stat}><span>Threshold</span><strong>{result.objective.threshold}</strong><small>damage</small></li>}
      <li className={styles.stat}><span>Actions</span><strong>{result.actionCount}</strong></li>
    </ul>
    <p className={styles.muted}>{result.recorded ? "Your result is recorded on your progress and the leaderboard." : "Guest result: it is not recorded. Sign in before your next run to keep your progress."}</p>
  </section>;
}
