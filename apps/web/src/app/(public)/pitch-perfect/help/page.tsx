import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Help } from "@/features/pitch-perfect/help";
import styles from "@/features/pitch-perfect/pitch-perfect.module.css";

export const metadata: Metadata = { title: "Pitch Perfect · How to play" };

export default function PitchPerfectHelpPage() {
  return <div className={styles.root}><div className={styles.main}>
    <Image className={styles.masthead} src="/design/pitch-perfect/logo-horizontal.webp" width={720} height={228} alt="" priority />
    <p className={styles.eyebrow}>Guide</p>
    <h1>How to play</h1>
    <p className={styles.lead}>Master the sequence.</p>
    <Help />
    <div className={styles.actions}><Link href="/pitch-perfect" className={styles.actionButton} style={{ width: "auto" }}>Choose a puzzle</Link></div>
  </div></div>;
}
