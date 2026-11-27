"use client";

import { Children, cloneElement, isValidElement, type ReactNode } from "react";
import Link from "next/link";
import HubHomePage from "@/app/(public)/page";
import { CodexHeader } from "@/components/layout/codex-header";
import { RouteShell } from "@/components/layout/route-shell";
import { SiteFooter } from "@/components/layout/site-footer";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import styles from "./platform-context.module.css";

// Keep the actual hub's five tiles intact; only append the design-only sixth tile.
function appendExperience(node: ReactNode, experience: ReactNode): ReactNode {
  if (!isValidElement<{ className?: string; children?: ReactNode }>(node)) return node;
  if (node.props.className === "grid gap-5 sm:grid-cols-2") {
    return cloneElement(node, undefined, node.props.children, experience);
  }
  let changed = false;
  const children = Children.map(node.props.children, child => {
    const next = appendExperience(child, experience);
    if (next !== child) changed = true;
    return next;
  });
  return changed ? cloneElement(node, undefined, children) : node;
}

export function HubPreview({ onEnter }: { onEnter: () => void }) {
  const experience = <Panel key="three-of-a-kind-design" variant="subtle" className={styles.threeTile} data-three-hub-tile>
    <div className="flex items-center justify-center"><img src="/design/three-of-a-kind/hub-logo.webp" alt="" className={styles.hubLogo} /></div>
    <h3 className="font-codex mt-3 text-xl font-semibold tracking-[0.08em] text-[#F4EAD8] sm:text-2xl">Three of a Kind</h3>
    <p className="mt-3 max-w-prose text-sm leading-relaxed text-[#CBDCCF] sm:text-[0.95rem]">Every card has its place. Find cards that meet both conditions. Complete the grid while preserving your score.</p>
    <p className="mt-3 text-xs text-[#CBDCCF]">Single player</p>
    <Button type="button" size="lg" variant="outline" className={styles.threeEntry} onClick={onEnter}>Enter Three of a Kind</Button>
  </Panel>;

  return <div className={`${styles.codexContext} magical-app-bg-codex`} data-platform-hub>
    <CodexHeader />
    <div className={styles.hubFrame}>{appendExperience(HubHomePage(), experience)}</div>
    <SiteFooter />
  </div>;
}

export function ProfileContext({ onOpenArchive }: { onOpenArchive: () => void }) {
  return <div className={`${styles.codexContext} magical-app-bg-codex`} data-platform-profile>
    <CodexHeader />
    <div className={styles.profileFrame}>
      <RouteShell title="Codex Profile" description="Your Codex identity, global tally, and cross-experience activity.">
        <div className="space-y-8">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-6">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#60A5FA]/42 bg-[#121826]/80 text-2xl font-semibold text-[#DDEBFF]" aria-hidden="true">R</div>
            <div className="min-w-0 flex-1 text-center sm:text-left">
              <h2 className="font-codex text-xl font-semibold tracking-wide text-[#E8F0FF] sm:text-2xl">Review Player</h2>
              <p className="mt-1 text-xs text-[#B8CAEA]">Member since June 2026</p>
              <p className="mt-3 text-sm leading-relaxed text-[#AFC3EC]">A reader of Rathe, one discovery at a time.</p>
              <p className="mt-2 text-xs text-[#B8CAEA]">Simulated identity and records · no production profile data</p>
            </div>
          </div>
          <section className="space-y-3" aria-labelledby="three-profile-experiences">
            <h3 id="three-profile-experiences" className="font-codex text-sm font-semibold uppercase tracking-[0.14em] text-[#AFC3EC]">Experiences</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Panel variant="subtle" className={styles.profileExperience}>
                <div><p className={styles.experienceTitle}>Guess the Card</p><p className={styles.experienceSubtitle}>Mini-game · readings across all modes</p></div>
                <div className={styles.profileFacts}><p><strong>48</strong> games played</p><p><strong>24</strong> wins · <strong>50%</strong> win rate</p><p>Best result: <strong>3 attempts</strong></p><p className={styles.lastPlayed}>Last played: Yesterday</p></div>
                <Button variant="outline" size="sm" className={styles.profileLink} asChild><Link href="/guess/profile" target="_blank" rel="noopener noreferrer">View Guess profile</Link></Button>
              </Panel>
              <Panel variant="subtle" className={styles.profileExperience}>
                <div><p className={styles.experienceTitle}>Fragments of Rathe</p><p className={styles.experienceSubtitle}>Puzzle · fragment and sliding runs</p></div>
                <div className={styles.profileFacts}><p><strong>12</strong> puzzles · <strong>9</strong> unique cards</p><p>Favored mode: <strong>Fragments</strong></p><p>Best time: <strong>2:14</strong></p><p>Best moves: <strong>22</strong></p><p className={styles.lastPlayed}>Latest piece: Art of War</p><p className={styles.lastPlayed}>Last completed: Yesterday</p></div>
                <Button variant="outline" size="sm" className={styles.profileLink} asChild><Link href="/puzzle/profile" target="_blank" rel="noopener noreferrer">Open Fragments profile</Link></Button>
                <Button variant="ghost" size="sm" className={styles.profileLink} asChild><Link href="/puzzle/leaderboard" target="_blank" rel="noopener noreferrer">Hall of records</Link></Button>
                <Button variant="ghost" size="sm" className={styles.profileLink} asChild><Link href="/puzzle" target="_blank" rel="noopener noreferrer">Return to restorations</Link></Button>
              </Panel>
              <Panel variant="subtle" className={styles.profileExperience} data-three-profile-tile>
                <div><p className={styles.experienceTitle}>Three of a Kind</p><p className={styles.experienceSubtitle}>Grid puzzle · single player</p></div>
                <div className={styles.profileFacts}><p><strong>24</strong> completed games</p><p><strong>18</strong> victories · <strong>75%</strong> win rate</p><p><strong>4</strong> Perfect Grids</p><p>3 × 3 · Normal best: <strong>3,000 points · 2:12</strong></p><p className={styles.lastPlayed}>Last completed: Today</p></div>
                <Button type="button" variant="outline" size="sm" className={styles.profileLink} onClick={onOpenArchive}>Open Three of a Kind archive</Button>
              </Panel>
            </div>
          </section>
        </div>
      </RouteShell>
    </div>
    <SiteFooter />
  </div>;
}
