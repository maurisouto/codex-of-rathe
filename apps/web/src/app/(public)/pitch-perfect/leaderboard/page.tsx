import type { Metadata } from "next";
import { PitchPerfectLeaderboard } from "@/features/pitch-perfect/leaderboard";
import styles from "@/features/pitch-perfect/pitch-perfect.module.css";

export const metadata: Metadata = { title: "Pitch Perfect · Leaderboard" };

export default function PitchPerfectLeaderboardPage() {
  return <div className={styles.root}><div className={styles.main}>
    <p className={styles.eyebrow}>Pitch Perfect</p>
    <h1>Leaderboard</h1>
    <PitchPerfectLeaderboard />
  </div></div>;
}
