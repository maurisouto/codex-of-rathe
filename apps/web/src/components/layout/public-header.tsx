"use client";

import { usePathname } from "next/navigation";
import { ChronicleHeader } from "@/components/layout/chronicle-header";
import { CodexHeader } from "@/components/layout/codex-header";
import { FragmentsHeader } from "@/components/layout/fragments-header";
import { FutureSightHeader } from "@/components/layout/future-sight-header";
import { PitchPerfectHeader } from "@/components/layout/pitch-perfect-header";
import { TomeHeader } from "@/components/layout/tome-header";
import { ThreeOfAKindHeader } from "@/components/layout/three-of-a-kind-header";
import { RunesHeader } from "@/components/layout/runes-header";
import { SiteHeader } from "@/components/layout/site-header";
import { getBrandFromPathname, isFutureSightPath, isPitchPerfectPath } from "@/lib/experience-brand";

/** Route-aware header by active experience brand. */
export function PublicHeader() {
  const pathname = usePathname();
  const brand = getBrandFromPathname(pathname);
  if (isFutureSightPath(pathname)) return <FutureSightHeader />;
  if (isPitchPerfectPath(pathname)) return <PitchPerfectHeader />;
  if (pathname === "/three-of-a-kind" || pathname.startsWith("/three-of-a-kind/")) return <ThreeOfAKindHeader />;
  if (pathname === "/chronicle" || pathname === "/chronicle/") return <ChronicleHeader />;
  if (pathname === "/chronicle/leaderboard" || pathname === "/chronicle/leaderboard/") {
    return <ChronicleHeader leaderboard />;
  }
  if (pathname === "/tome" || pathname === "/tome/") return <TomeHeader />;
  if (pathname === "/tome/leaderboard" || pathname === "/tome/leaderboard/") {
    return <TomeHeader leaderboard />;
  }
  if (pathname === "/runes" || pathname === "/runes/") return <RunesHeader />;
  if (pathname === "/runes/leaderboard" || pathname === "/runes/leaderboard/") return <RunesHeader leaderboard />;
  if (pathname === "/runes/stats" || pathname === "/runes/stats/") return <RunesHeader stats />;
  if (brand === "codex") return <CodexHeader />;
  if (brand === "fragments") return <FragmentsHeader />;
  return <SiteHeader />;
}
