import { buildGameApiRequestHeaders } from "@/lib/auth/game-api-headers";

export type Size = 3 | 4 | 5;
export type Difficulty = "EASY" | "NORMAL" | "HARD" | "EXPERT";
export const DIFFICULTIES: Difficulty[] = ["EASY", "NORMAL", "HARD", "EXPERT"];
export type Condition = { label: string; description: string };
export type Line = Condition & { cells: number[]; state: "incomplete" | "meets-target" | "satisfied" | "impossible" | "violated" | "indeterminate"; progress: string; detail?: string; completed: number; total: number; missing: number[]; explanation: string | null; missingDetails?: { cell: number; attribute: string; kind: "missing" | "special"; token?: string }[] };
export type Placement = { variantId: string; name: string; pitchLabel: string | null; artUrl?: string; imageUrl?: string; fullImageUrl?: string };
export type ScoreEvent = { sequence: number; type: "ERROR" | "CORRECTION"; cell: number; actualDeduction: number; nominalPenalty: number; remainingScore: number; elapsedMs: number; failures: { explanation: string }[]; submittedCard?: Placement | null; previousCard?: Placement | null; reason?: string };
export type Game = {
  runId: string; revision: number; status: "ACTIVE" | "WON" | "LOST" | "ABANDONED";
  startedAt: number | string; elapsedMs?: number; size: Size; difficulty: Difficulty;
  rows: Condition[]; columns: Condition[]; lines: Line[]; cells: (Placement | null)[];
  score: number; maximumScore: number; errorPenalty: number; correctionPenalty: number;
  errors: number; corrections: number; feasibility: "SAT" | "UNSAT" | "UNKNOWN" | "PENDING";
  personalBest?: boolean; ranked?: boolean; isGuest?: boolean; events?: ScoreEvent[]; assistance?: { counts?: number[]; initialCounts?: boolean; updatedCounts?: boolean; criticalCells?: number[]; deadlockCells?: number[] };
  result: { elapsedMs: number; perfectGrid: boolean; provenDeadlocks?: number; rank?: number | null; events: ScoreEvent[] } | null;
  feedback?: { kind: string; actualDeduction: number; nominalPenalty?: number; reason?: string; failures: { explanation: string; condition?: "row" | "column" }[] };
};
export type SearchCard = { name: string; imageUrl?: string; variants: { id: string; pitchLabel: string | null; current?: boolean }[] };
export type Standing = { rank: number; player: string; score: number; elapsedMs: number; perfectGrid: boolean; completedAt: string };
export type Standings = { entries: Standing[]; yourBest: Standing | null; yourRank: number | null; total?: number };
export type Archive = { fastestTimes?: { size: Size; difficulty: Difficulty; elapsedMs: number }[]; recent?: { runId: string; size: Size; difficulty: Difficulty; outcome: string; score: number; elapsedMs: number; completedAt: string }[]; stats: { completedGames?: number; victories?: number; defeats?: number; abandoned?: number; perfectGrids?: number; totalProvenDeadlocks?: number; winRate?: number }; bests: { size: Size; difficulty: Difficulty; score: number; elapsedMs: number }[] };
export type Action = { action: "place"; cell: number; variantId: string } | { action: "remove"; cell: number } | { action: "abandon" };
export class ApiError extends Error { constructor(message: string, public status: number) { super(message); } }
export async function request<T>(path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const headers = await buildGameApiRequestHeaders(undefined, { retryGuestSession: true });
  if (body !== undefined) headers.set("Content-Type", "application/json");
  const response = await fetch(`/api/three-of-a-kind${path}`, { method: body === undefined ? "GET" : "POST", headers, body: body === undefined ? undefined : JSON.stringify(body), cache: "no-store", signal });
  if (!response.ok) {
    const value = await response.json().catch(() => null) as { error?: string; message?: string } | null;
    throw new ApiError(value?.message ?? value?.error ?? `Connection failed (${response.status}). Please try again.`, response.status);
  }
  return response.json() as Promise<T>;
}
export const api = {
  resume: () => request<Game>("/runs"),
  start: (size: Size, difficulty: Difficulty) => request<Game>("/runs", { size, difficulty }),
  game: (id: string) => request<Game>(`/runs/${encodeURIComponent(id)}`),
  search: (id: string, cell: number, q: string, signal: AbortSignal) => request<{ results: SearchCard[]; current?: SearchCard | null }>(`/runs/${encodeURIComponent(id)}/search?${new URLSearchParams({ cell: String(cell), q })}`, undefined, signal),
  act: (id: string, action: Action, requestId: string, expectedRevision: number) => request<Game>(`/runs/${encodeURIComponent(id)}/actions`, { ...action, requestId, expectedRevision }),
  standings: async (size: Size, difficulty: Difficulty, offset = 0): Promise<Standings> => {
    const data = await request<{ entries: (Standing & { displayName?: string })[]; personalBest?: Standing; yourBest?: Standing; yourRank?: number; total?: number }>(`/leaderboard?size=${size}&difficulty=${difficulty}&limit=25&offset=${offset}`);
    const own = data.yourBest ?? data.personalBest ?? null;
    return { entries: data.entries.map(entry => ({ ...entry, player: entry.player ?? entry.displayName ?? "Player" })), yourBest: own, yourRank: data.yourRank ?? own?.rank ?? null, total: data.total };
  },
  archive: async (): Promise<Archive> => {
    return request<Archive>("/stats");
  },
};
export function clock(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000)), minutes = Math.floor(seconds / 60) % 60, hours = Math.floor(seconds / 3600);
  const tail = `${String(seconds % 60).padStart(2, "0")}`;
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${tail}` : `${minutes}:${tail}`;
}
export function title(value: string) { return value.charAt(0) + value.slice(1).toLowerCase(); }
export function pitchColor(label: string | null) { return /1|red/i.test(label ?? "") ? "#ce6667" : /2|yellow/i.test(label ?? "") ? "#d7ba58" : /3|blue/i.test(label ?? "") ? "#6798cf" : "#a4aaa6"; }
