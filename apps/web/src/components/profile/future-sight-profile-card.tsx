import Link from "next/link";
import type { FutureSightStatsResponse } from "@gac/shared/future-sight";
import { Button } from "@/components/ui/button";
import { EmptyStateWell } from "@/components/ui/empty-state";
import { Panel } from "@/components/ui/panel";
import { percent } from "@/features/future-sight/format";
import { cn } from "@/lib/utils/cn";

export function FutureSightProfileCard({ data, loaded, isOwnProfile, isCodex }: {
  data: FutureSightStatsResponse | null;
  loaded: boolean;
  isOwnProfile: boolean;
  isCodex: boolean;
}) {
  const summary = data?.summary;
  const linkProps = { target: "_blank", rel: "noopener noreferrer" } as const;
  return (
    <Panel
      variant="subtle"
      className={cn("flex flex-col gap-3 p-4 sm:p-5", isCodex ? "border-[#60A5FA]/22 bg-[#0B0D12]/5" : "border-[var(--wine-deep)]/55")}
    >
      <div>
        <p className={cn("font-codex text-base font-semibold tracking-[0.06em] sm:text-lg", isCodex ? "text-[#E8F0FF]" : "text-[var(--gold-bright)]")}>
          Future Sight
        </p>
        <p className={cn("mt-1 text-xs", isCodex ? "text-[#8FA7CF]" : "text-[var(--mist)]")}>
          Mini-game · cards that challenged the mind reader
        </p>
      </div>
      {!loaded ? (
        <p role="status" className={cn("text-sm", isCodex ? "text-[#9FB5DC]" : "text-[var(--mist)]")}>Loading Future Sight stats…</p>
      ) : !summary ? (
        <p role="alert" className={cn("text-sm", isCodex ? "text-[#9FB5DC]" : "text-[var(--mist)]")}>Future Sight stats are unavailable. Try again later.</p>
      ) : summary.gamesPlayed === 0 ? (
        <EmptyStateWell
          compact
          title="No Future Sight readings yet"
          description={isOwnProfile
            ? "Finish your first reading while signed in to build your Future Sight archive."
            : "This reader has no recorded Future Sight readings yet."}
        />
      ) : (
        <dl className={cn("space-y-2 text-sm leading-relaxed", isCodex ? "text-[#DDEBFF]" : "text-[var(--parchment)]")}>
          {([
            ["Readings played", summary.gamesPlayed],
            ["Best score", summary.bestScore ?? "—"],
            ["Correct answers", percent(summary.correctAnswerRate)],
            ["Distinct cards that challenged Future Sight", summary.distinctCards],
          ] as const).map(([label, value]) => (
            <div key={label}>
              <dt className="inline">{label}: </dt>
              <dd className={cn("inline font-medium", isCodex ? "text-[#B8D4FF]" : "text-[var(--parchment-dim)]")}>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" asChild>
          <Link href="/future-sight" {...linkProps}>Play Future Sight</Link>
        </Button>
        {isOwnProfile && (
          <Button variant="ghost" size="sm" asChild>
            <Link href="/future-sight/stats" {...linkProps}>Your archive</Link>
          </Button>
        )}
        <Button variant="ghost" size="sm" asChild>
          <Link href="/future-sight/leaderboard" {...linkProps}>Leaderboard</Link>
        </Button>
      </div>
    </Panel>
  );
}
