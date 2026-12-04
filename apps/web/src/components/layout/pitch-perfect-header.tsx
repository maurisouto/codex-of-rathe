"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SiteHeaderAuth } from "@/components/auth/site-header-auth";

const navLink = "inline-flex min-h-11 items-center rounded-sm px-1 text-sm text-[var(--mist)] underline-offset-4 hover:text-[var(--parchment)] hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold-bright)] aria-[current=page]:text-[var(--parchment)] aria-[current=page]:underline";

/** Neutral Codex chrome until the Pitch Perfect brand stage adds its logo and colours. */
export function PitchPerfectHeader() {
  const path = usePathname().replace(/\/+$/, "");
  const current = (href: string) => (path === href ? "page" : undefined);
  return (
    <header className="border-b border-[var(--gold)]/25 bg-[var(--void)]/90 text-[var(--parchment)]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-1 px-4 py-2 sm:px-6">
        <Link href="/pitch-perfect" aria-current={current("/pitch-perfect")} className="font-display flex min-h-11 items-center rounded-sm text-lg font-semibold tracking-[0.12em] text-[var(--gold-bright)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold-bright)]">
          Pitch Perfect
        </Link>
        <nav aria-label="Pitch Perfect" className="order-3 flex basis-full flex-wrap gap-x-4 md:order-none md:basis-auto md:flex-1">
          <Link href="/" className={navLink}><span aria-hidden="true" className="mr-1">←</span>Back to Codex hub</Link>
          <Link href="/pitch-perfect" aria-current={current("/pitch-perfect")} className={navLink}>Puzzles</Link>
          <Link href="/pitch-perfect/help" aria-current={current("/pitch-perfect/help")} className={navLink}>How to play</Link>
          <Link href="/pitch-perfect/leaderboard" aria-current={current("/pitch-perfect/leaderboard")} className={navLink}>Leaderboard</Link>
        </nav>
        <div className="ml-auto"><SiteHeaderAuth /></div>
      </div>
    </header>
  );
}
