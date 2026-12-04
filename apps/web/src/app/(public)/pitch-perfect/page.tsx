import type { Metadata } from "next";
import Image from "next/image";
import { PitchPerfectCatalog } from "@/features/pitch-perfect/catalog";
import styles from "@/features/pitch-perfect/pitch-perfect.module.css";

export const metadata: Metadata = { title: "Pitch Perfect" };

export default function PitchPerfectPage() {
  return <div className={styles.root}><div className={styles.main}>
    <p className={styles.eyebrow}>Codex of Rathe</p>
    <h1 className={styles.heroLogo}><Image src="/design/pitch-perfect/logo-hero.webp" width={800} height={608} alt="Pitch Perfect" priority /></h1>
    <p className={`${styles.lead} ${styles.heroLead}`}>Play one turn of Flesh and Blood and find the line that deals the most.</p>
    <PitchPerfectCatalog />
  </div></div>;
}
