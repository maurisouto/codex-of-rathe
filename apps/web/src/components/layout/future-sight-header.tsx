"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/auth/auth-context";
import { SiteHeaderAuth } from "@/components/auth/site-header-auth";
import { cormorant } from "@/features/future-sight/fonts";
import { Wordmark } from "@/features/future-sight/parts";
import styles from "@/features/future-sight/future-sight.module.css";

/** The play page is the Future Sight home, so there is no separate Play link. */
export function FutureSightHeader() {
  const path = usePathname().replace(/\/+$/, "");
  const { user } = useAuth();
  const current = (href: string) => (path === href ? "page" : undefined);
  return <header className={`${styles.root} ${styles.header} ${cormorant.variable}`}><div className={styles.headerInner}>
    <Link href="/future-sight" className={styles.brand} aria-current={current("/future-sight")}>
      <Image src="/design/future-sight/mark-compact.webp" width={125} height={112} alt="" priority />
      <Wordmark />
    </Link>
    <nav className={styles.nav} aria-label="Future Sight">
      <Link href="/"><span aria-hidden="true">←&nbsp;</span>Back to Codex hub</Link>
      <Link href="/future-sight/help" aria-current={current("/future-sight/help")}>How to play</Link>
      <Link href="/future-sight/leaderboard" aria-current={current("/future-sight/leaderboard")}>Leaderboard</Link>
      {user && <Link href="/future-sight/stats" aria-current={current("/future-sight/stats")}>Your archive</Link>}
    </nav>
    <div className={styles.headerAuth}><SiteHeaderAuth /></div>
  </div></header>;
}
