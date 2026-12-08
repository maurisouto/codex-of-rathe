import type { Metadata } from "next";
import { PitchPerfectPlay } from "@/features/pitch-perfect/play";
import styles from "@/features/pitch-perfect/pitch-perfect.module.css";

export const metadata: Metadata = { title: "Pitch Perfect · Play" };

export default async function PitchPerfectPlayPage({ params }: { params: Promise<{ puzzleId: string }> }) {
  const { puzzleId } = await params;
  return <div className={`${styles.root} ${styles.playRoot}`}><PitchPerfectPlay puzzleId={puzzleId} /></div>;
}
