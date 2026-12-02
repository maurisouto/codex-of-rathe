import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { EmptyStateWell } from "@/components/ui/empty-state";
import { Panel } from "@/components/ui/panel";
import type { ProfileExperienceSummaries } from "@/lib/profile/types";
import { percent } from "@/features/future-sight/format";
import { cn } from "@/lib/utils/cn";

type LinkProps = { target: "_blank"; rel: "noopener noreferrer" } | null;
type Action = { href: string; label: string; ownOnly?: boolean };
type Card = {
  key: string;
  title: string;
  subtitle: string;
  played: boolean;
  lines: ReactNode[];
  emptyTitle: string;
  emptyOwn: string;
  emptyOther: string;
  playHref: string;
  playLabel: string;
  actions: Action[];
};

const MODE_LABEL = { streak: "Streak", timed: "Timed", untimed: "Untimed" } as const;

/** Same format as the Chronicle leaderboard. */
function chronicleScore(mode: "streak" | "timed" | "untimed", score: number): string {
  if (mode === "streak") return `Level ${score}`;
  const minutes = Math.floor(score / 60_000);
  const seconds = ((score % 60_000) / 1000).toFixed(3);
  return minutes ? `${minutes}:${seconds.padStart(6, "0")}` : `${seconds} s`;
}

function cards(data: ProfileExperienceSummaries, last: (iso: string | null) => string): Card[] {
  const { chronicle, tome, runes, threeOfAKind: three, futureSight } = data;
  const ago = (iso: string | null) => <>Last played: <span className="font-medium text-[inherit]">{last(iso)}</span></>;
  return [
    {
      key: "chronicle", title: "Chronicle of Rathe", subtitle: "Mini-game · trace each illustration",
      played: chronicle.bests.length > 0,
      lines: chronicle.bests.map((best) => <>{MODE_LABEL[best.mode]} best: <strong>{chronicleScore(best.mode, best.score)}</strong></>),
      emptyTitle: "No Chronicle records yet",
      emptyOwn: "Finish a verified Chronicle run while signed in to set a record.",
      emptyOther: "This reader has no Chronicle records yet.",
      playHref: "/chronicle", playLabel: "Enter Chronicle",
      actions: [{ href: "/chronicle/leaderboard", label: "Leaderboard" }],
    },
    {
      key: "tome", title: "Tome of Fyendal", subtitle: "Mini-game · artwork recall",
      played: tome.runs > 0,
      lines: [<><strong>{tome.runs}</strong> {tome.runs === 1 ? "run" : "runs"} · best score <strong>{tome.bestScore != null ? `${tome.bestScore} of 8` : "—"}</strong></>, ago(tome.lastPlayedAt)],
      emptyTitle: "No Tome runs yet",
      emptyOwn: "Finish a Tome run while signed in to save a score.",
      emptyOther: "This reader has no saved Tome runs yet.",
      playHref: "/tome", playLabel: "Enter Tome of Fyendal",
      actions: [{ href: "/tome/leaderboard", label: "Leaderboard" }],
    },
    {
      key: "runes", title: "Read the Runes", subtitle: "Mini-game · clues and one answer",
      played: runes.rounds > 0,
      lines: [
        <><strong>{runes.wins}</strong> of <strong>{runes.rounds}</strong> {runes.rounds === 1 ? "round" : "rounds"} correct</>,
        <>Best win: <strong>{runes.bestClues != null ? `${runes.bestClues} ${runes.bestClues === 1 ? "clue" : "clues"}` : "—"}</strong></>,
        ago(runes.lastPlayedAt),
      ],
      emptyTitle: "No Runes rounds yet",
      emptyOwn: "Finish a round while signed in to start your records.",
      emptyOther: "This reader has no recorded Runes rounds yet.",
      playHref: "/runes", playLabel: "Enter Read the Runes",
      actions: [{ href: "/runes/stats", label: "Your archive", ownOnly: true }, { href: "/runes/leaderboard", label: "Leaderboard" }],
    },
    {
      key: "three-of-a-kind", title: "Three of a Kind", subtitle: "Mini-game · complete the grid",
      played: three.gamesPlayed > 0,
      lines: [
        <><strong>{three.gamesPlayed}</strong> {three.gamesPlayed === 1 ? "grid" : "grids"} · <strong>{three.victories}</strong> {three.victories === 1 ? "victory" : "victories"}</>,
        <>Perfect Grids: <strong>{three.perfectGrids}</strong></>,
        ago(three.lastPlayedAt),
      ],
      emptyTitle: "No Three of a Kind grids yet",
      emptyOwn: "Finish a grid while signed in to start your archive.",
      emptyOther: "This reader has no recorded Three of a Kind grids yet.",
      playHref: "/three-of-a-kind", playLabel: "Enter Three of a Kind",
      actions: [{ href: "/three-of-a-kind/stats", label: "Your archive", ownOnly: true }, { href: "/three-of-a-kind/leaderboard", label: "Leaderboard" }],
    },
    {
      key: "future-sight", title: "Future Sight", subtitle: "Mini-game · cards that challenged the mind reader",
      played: futureSight.gamesPlayed > 0,
      lines: [
        <>Readings played: <strong>{futureSight.gamesPlayed}</strong></>,
        <>Best score: <strong>{futureSight.bestScore ?? "—"}</strong></>,
        <>Correct answers: <strong>{percent(futureSight.correctAnswerRate)}</strong></>,
        <>Distinct cards that challenged Future Sight: <strong>{futureSight.distinctCards}</strong></>,
      ],
      emptyTitle: "No Future Sight readings yet",
      emptyOwn: "Finish your first reading while signed in to build your Future Sight archive.",
      emptyOther: "This reader has no recorded Future Sight readings yet.",
      playHref: "/future-sight", playLabel: "Play Future Sight",
      actions: [{ href: "/future-sight/stats", label: "Your archive", ownOnly: true }, { href: "/future-sight/leaderboard", label: "Leaderboard" }],
    },
  ];
}

/** Overview tiles for the minigames that do not have their own profile page. */
export function ExperienceSummaryCards({ summaries, isOwnProfile, isCodex, linkProps, formatLastPlayed }: {
  summaries: ProfileExperienceSummaries;
  isOwnProfile: boolean;
  isCodex: boolean;
  linkProps: LinkProps;
  formatLastPlayed: (iso: string | null) => string;
}) {
  return <>{cards(summaries, formatLastPlayed).map((card) => (
    <Panel key={card.key} variant="subtle" className={cn("flex flex-col gap-3 p-4 sm:p-5", isCodex ? "border-[#60A5FA]/22 bg-[#0B0D12]/5" : "border-[var(--wine-deep)]/55")}>
      <div>
        <p className={cn("font-codex text-base font-semibold tracking-[0.06em] sm:text-lg", isCodex ? "text-[#E8F0FF]" : "text-[var(--gold-bright)]")}>{card.title}</p>
        <p className={cn("mt-1 text-xs", isCodex ? "text-[#8FA7CF]" : "text-[var(--mist)]")}>{card.subtitle}</p>
      </div>
      {card.played ? (
        <div className={cn("space-y-2 text-sm leading-relaxed [&_strong]:font-medium", isCodex ? "text-[#DDEBFF] [&_strong]:text-[#B8D4FF]" : "text-[var(--parchment)] [&_strong]:text-[var(--parchment-dim)]")}>
          {card.lines.map((line, index) => <p key={index}>{line}</p>)}
        </div>
      ) : (
        <EmptyStateWell compact title={card.emptyTitle} description={isOwnProfile ? card.emptyOwn : card.emptyOther} />
      )}
      <div className="mt-auto flex flex-wrap gap-2">
        {isOwnProfile && (
          <Button variant="outline" size="sm" asChild><Link href={card.playHref} {...(linkProps ?? {})}>{card.playLabel}</Link></Button>
        )}
        {card.actions.filter((action) => isOwnProfile || !action.ownOnly).map((action) => (
          <Button key={action.href} variant="ghost" size="sm" asChild><Link href={action.href} {...(linkProps ?? {})}>{action.label}</Link></Button>
        ))}
      </div>
    </Panel>
  ))}</>;
}
