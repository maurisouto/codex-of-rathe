import type { Metadata } from "next";
import Link from "next/link";
import { Help } from "@/features/pitch-perfect/help";
import styles from "@/features/pitch-perfect/pitch-perfect.module.css";

export const metadata: Metadata = { title: "Pitch Perfect · How to play" };

export default function PitchPerfectHelpPage() {
  return <div className={styles.root}><div className={styles.main}>
    <p className={styles.eyebrow}>Guide</p>
    <h1>Pitch Perfect</h1>
    <p className={styles.lead}>Master the sequence.</p>
    <Help />
    <div className={styles.actions}><Link href="/pitch-perfect" className={styles.actionButton} style={{ width: "auto" }}>Choose a puzzle</Link></div>
  </div></div>;
}
