"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { PitchPerfectPuzzleListing, PitchPerfectPuzzleListResponse } from "@gac/shared/pitch-perfect";
import { useAuth } from "@/components/auth/auth-context";
import { api, errorMessage } from "./api";
import { difficultyLabel, objectiveShort, puzzleTitle } from "./format";
import styles from "./pitch-perfect.module.css";

function status(puzzle: PitchPerfectPuzzleListing) {
  const progress = puzzle.progress;
  if (!progress) return null;
  if (progress.perfect) return { tone: "perfect", label: "Pitch Perfect" };
  if (progress.completed) return { tone: "complete", label: "Turn complete" };
  if (progress.activeRunId) return { tone: "active", label: "In progress" };
  return { tone: "open", label: "Not completed" };
}

function startLabel(puzzle: PitchPerfectPuzzleListing) {
  if (puzzle.progress?.activeRunId) return "Resume puzzle";
  return puzzle.progress?.completed ? "Play again" : "Start puzzle";
}

export function PitchPerfectCatalog() {
  const { user, isLoading } = useAuth();
  const [data, setData] = useState<PitchPerfectPuzzleListResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hero, setHero] = useState("all");
  const [objective, setObjective] = useState("all");

  useEffect(() => {
    if (isLoading) return;
    const controller = new AbortController();
    api.puzzles(controller.signal).then((next) => { setData(next); setError(null); }, (failure: unknown) => { if (!controller.signal.aborted) setError(errorMessage(failure)); });
    return () => controller.abort();
  }, [isLoading, user?.id]);

  const heroes = useMemo(() => data ? [...new Set(data.puzzles.map((puzzle) => puzzle.hero))].sort((a, b) => (data.heroes[a]?.name ?? a).localeCompare(data.heroes[b]?.name ?? b)) : [], [data]);
  const visible = data?.puzzles.filter((puzzle) => (hero === "all" || puzzle.hero === hero) && (objective === "all" || puzzle.objective.type === objective)) ?? [];
  const solved = data?.puzzles.filter((puzzle) => puzzle.progress?.completed).length ?? 0;
  const perfect = data?.puzzles.filter((puzzle) => puzzle.progress?.perfect).length ?? 0;

  return <section aria-labelledby="pitch-perfect-catalog">
    <h2 id="pitch-perfect-catalog">Puzzles</h2>
    {error && <p className={styles.error} role="alert">{error}</p>}
    {!data && !error && <p className={styles.muted} role="status">Loading puzzles…</p>}
    {data && <>
      <p className={styles.muted}>
        {data.puzzles.length} puzzles. {user ? `You have completed ${solved}, ${perfect} of them at Pitch Perfect.` : "Sign in to track which puzzles you have completed."}
      </p>
      <div className={styles.filters}>
        <div className={styles.field}>
          <label htmlFor="pitch-perfect-hero">Hero</label>
          <select id="pitch-perfect-hero" className={styles.select} value={hero} onChange={(event) => setHero(event.target.value)}>
            <option value="all">All heroes</option>
            {heroes.map((id) => <option key={id} value={id}>{data.heroes[id]?.name ?? id}</option>)}
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor="pitch-perfect-objective">Objective</label>
          <select id="pitch-perfect-objective" className={styles.select} value={objective} onChange={(event) => setObjective(event.target.value)}>
            <option value="all">All objectives</option>
            <option value="MAXIMUM_DAMAGE">Maximum damage</option>
            <option value="MINIMUM_DAMAGE">Reach a damage threshold</option>
            <option value="MAXIMUM_VALUE">Maximum value</option>
          </select>
        </div>
        <p className={styles.muted} role="status" aria-live="polite">Showing {visible.length} of {data.puzzles.length}</p>
      </div>
      <ul className={styles.puzzles}>{visible.map((puzzle) => {
        const heroCard = data.heroes[puzzle.hero];
        const state = status(puzzle);
        const title = puzzleTitle(puzzle);
        return <li key={puzzle.puzzleId} className={`${styles.panel} ${styles.puzzle}`} data-puzzle-id={puzzle.puzzleId}>
          <h3>{title}</h3>
          <div className={styles.heroLine}>
            {/* eslint-disable-next-line @next/next/no-img-element -- external card art */}
            {heroCard?.art && <img src={heroCard.art} alt="" loading="lazy" />}
            <span>{heroCard?.name ?? puzzle.hero}</span>
          </div>
          <ul className={styles.tags} aria-label="Puzzle details">
            <li className={styles.tag}>Objective: {objectiveShort(puzzle.objective)}</li>
            <li className={styles.tag}>Difficulty: {difficultyLabel(puzzle.difficulty)}</li>
            <li className={styles.tag}>Deck: {puzzle.deckSize} {puzzle.deckSize === 1 ? "card" : "cards"}</li>
            {state && <li className={styles.tag} data-tone={state.tone}>{state.tone === "perfect" ? "★ " : state.tone === "complete" ? "✓ " : ""}{state.label}</li>}
          </ul>
          <div className={styles.actions}>
            <Link className={styles.actionButton} href={`/pitch-perfect/play/${encodeURIComponent(puzzle.puzzleId)}`} aria-label={`${startLabel(puzzle)}: ${title}`}>{startLabel(puzzle)}</Link>
          </div>
        </li>;
      })}</ul>
    </>}
  </section>;
}
