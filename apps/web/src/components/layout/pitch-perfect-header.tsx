"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SiteHeaderAuth } from "@/components/auth/site-header-auth";

// Pitch Perfect palette (docs/pitch-perfect/STAGE-4-BRIEF.md): Obsidian #14181E, Gold #D9BC7A, Ivory #F2E8D5,
// Ivory-dim #BDB5A6. Focus is Ivory, so it differs from the Gold borders.
const focus = "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#F2E8D5]";
const navLink = `inline-flex min-h-11 items-center rounded-sm px-1 text-sm text-[#BDB5A6] underline-offset-4 hover:text-[#F2E8D5] hover:underline ${focus} aria-[current=page]:text-[#F2E8D5] aria-[current=page]:underline`;

export function PitchPerfectHeader() {
  const path = usePathname().replace(/\/+$/, "");
  const current = (href: string) => (path === href ? "page" : undefined);
  return (
    <header className="border-b border-[#D9BC7A]/30 bg-[#14181E]/95 text-[#F2E8D5]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-1 px-4 py-2 sm:px-6">
        <Link href="/pitch-perfect" aria-current={current("/pitch-perfect")} className={`font-display flex min-h-11 items-center gap-2.5 rounded-sm text-lg font-semibold tracking-[0.12em] text-[#D9BC7A] ${focus}`}>
          <Image src="/design/pitch-perfect/mark-compact.webp" width={115} height={112} alt="" priority className="h-9 w-auto md:h-10" />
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
