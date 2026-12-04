import type { Metadata } from "next";
import { PitchPerfectCatalog } from "@/features/pitch-perfect/catalog";
import styles from "@/features/pitch-perfect/pitch-perfect.module.css";

export const metadata: Metadata = { title: "Pitch Perfect" };

export default function PitchPerfectPage() {
  return <div className={styles.root}><div className={styles.main}>
    <p className={styles.eyebrow}>Codex of Rathe</p>
    <h1>Pitch Perfect</h1>
    <p className={styles.lead}>Master the sequence. Play one turn of Flesh and Blood and find the line that deals the most.</p>
    <PitchPerfectCatalog />
  </div></div>;
}
