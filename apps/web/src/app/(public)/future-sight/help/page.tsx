import type { Metadata } from "next";
import Link from "next/link";
import { cormorant } from "@/features/future-sight/fonts";
import { Help } from "@/features/future-sight/help";
import { Wordmark } from "@/features/future-sight/parts";
import styles from "@/features/future-sight/future-sight.module.css";
export const metadata: Metadata = { title: "Future Sight · How to play" };
export default function HelpPage() {
  return <div className={`${styles.root} ${cormorant.variable}`}><div className={styles.main}>
    <p className={styles.eyebrow}>Guide</p>
    <h1><Wordmark /></h1>
    <p className={styles.lead}>Think of a card. We&apos;ll read your mind.</p>
    <p className={styles.lead}>Every card leaves a trace in the mind that holds it. Future Sight follows that trace, one question at a time, until the card stands revealed.</p>
    <Help />
    <div className={styles.actions}><Link href="/future-sight" className={styles.primary}>Play Future Sight</Link></div>
  </div></div>;
}
