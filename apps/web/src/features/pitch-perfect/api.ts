import type {
  PitchPerfectActionRequest, PitchPerfectLeaderboardResponse, PitchPerfectPuzzleListResponse, PitchPerfectRun,
  PitchPerfectStartRequest,
} from "@gac/shared/pitch-perfect";
import { buildGameApiRequestHeaders } from "@/lib/auth/game-api-headers";

export class ApiError extends Error { constructor(message: string, public status: number) { super(message); } }

async function request<T>(path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const headers = await buildGameApiRequestHeaders(undefined, { retryGuestSession: true });
  if (body !== undefined) headers.set("Content-Type", "application/json");
  const response = await fetch(`/api/pitch-perfect${path}`, {
    method: body === undefined ? "GET" : "POST", headers, body: body === undefined ? undefined : JSON.stringify(body), cache: "no-store", signal,
  });
  if (!response.ok) {
    const value = await response.json().catch(() => null) as { error?: string } | null;
    throw new ApiError(value?.error ?? `Connection failed (${response.status}). Please try again.`, response.status);
  }
  return response.json() as Promise<T>;
}

const id = (value: string) => encodeURIComponent(value);
export const api = {
  puzzles: (signal?: AbortSignal) => request<PitchPerfectPuzzleListResponse>("/puzzles", undefined, signal),
  start: (body: PitchPerfectStartRequest) => request<PitchPerfectRun>("/runs", body),
  run: (runId: string) => request<PitchPerfectRun>(`/runs/${id(runId)}`),
  act: (runId: string, body: PitchPerfectActionRequest) => request<PitchPerfectRun>(`/runs/${id(runId)}/actions`, body),
  leaderboard: (signal?: AbortSignal) => request<PitchPerfectLeaderboardResponse>("/leaderboards", undefined, signal),
};
export type PitchPerfectApi = typeof api;

export function errorStatus(error: unknown) {
  return error instanceof ApiError ? error.status : null;
}

export function errorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message;
  return "Connection failed. Check your connection and try again.";
}
