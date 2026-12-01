"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { SiteHeaderAuth } from "@/components/auth/site-header-auth";
import styles from "@/features/three-of-a-kind/three-of-a-kind.module.css";
export function ThreeOfAKindHeader() {
  const path = usePathname();
  return <header className={`${styles.root} ${styles.header}`} style={{ minHeight: 0 }}><div className={styles.headerInner}><Link href="/three-of-a-kind"><Image src="/design/three-of-a-kind/logo-header.webp" width={260} height={72} alt="Three of a Kind" priority /></Link><nav className={styles.nav} aria-label="Three of a Kind"><Link href="/">← Back to Codex hub</Link><Link href="/three-of-a-kind" aria-current={path === "/three-of-a-kind" ? "page" : undefined}>Play</Link><Link href="/three-of-a-kind#how">How to play</Link><Link href="/three-of-a-kind#faq">FAQ</Link><Link href="/three-of-a-kind/leaderboard" aria-current={path.endsWith("/leaderboard") ? "page" : undefined}>Leaderboard</Link><Link href="/three-of-a-kind/stats" aria-current={path.endsWith("/stats") ? "page" : undefined}>Your archive</Link></nav><SiteHeaderAuth /></div></header>;
}
