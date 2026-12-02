import type {
  FutureSightAnswerRequest, FutureSightChooseCardRequest, FutureSightGuessRequest, FutureSightLeaderboardResponse,
  FutureSightResult, FutureSightRun, FutureSightSearchResponse, FutureSightStartRequest, FutureSightStatsResponse,
} from "@gac/shared/future-sight";
import { buildGameApiRequestHeaders } from "@/lib/auth/game-api-headers";
import { createMockApi } from "./mock";

export class ApiError extends Error { constructor(message: string, public status: number) { super(message); } }

export async function request<T>(path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const headers = await buildGameApiRequestHeaders(undefined, { retryGuestSession: true });
  if (body !== undefined) headers.set("Content-Type", "application/json");
  const response = await fetch(`/api/future-sight${path}`, { method: body === undefined ? "GET" : "POST", headers, body: body === undefined ? undefined : JSON.stringify(body), cache: "no-store", signal });
  if (!response.ok) {
    const value = await response.json().catch(() => null) as { error?: string } | null;
    throw new ApiError(value?.error ?? `Connection failed (${response.status}). Please try again.`, response.status);
  }
  return response.json() as Promise<T>;
}

export async function fetchPublicFutureSightStats(userId: string, signal?: AbortSignal): Promise<FutureSightStatsResponse> {
  const response = await fetch(`/api/future-sight/stats/${encodeURIComponent(userId)}`, { cache: "no-store", signal });
  if (!response.ok) {
    const value = await response.json().catch(() => null) as { error?: string } | null;
    throw new ApiError(value?.error ?? `Connection failed (${response.status}). Please try again.`, response.status);
  }
  return response.json() as Promise<FutureSightStatsResponse>;
}

const id = (value: string) => encodeURIComponent(value);
export const networkApi = {
  start: (body: FutureSightStartRequest) => request<FutureSightRun>("/runs", body),
  run: (runId: string) => request<FutureSightRun>(`/runs/${id(runId)}`),
  answer: (runId: string, body: FutureSightAnswerRequest) => request<FutureSightRun>(`/runs/${id(runId)}/answers`, body),
  guess: (runId: string, body: FutureSightGuessRequest) => request<FutureSightRun>(`/runs/${id(runId)}/guesses`, body),
  choose: (runId: string, body: FutureSightChooseCardRequest) => request<FutureSightRun>(`/runs/${id(runId)}/card`, body),
  result: (runId: string) => request<FutureSightResult>(`/results/${id(runId)}`),
  search: (q: string, cursor: string | null, signal?: AbortSignal) => request<FutureSightSearchResponse>(`/cards/search?${new URLSearchParams(cursor ? { q, cursor } : { q })}`, undefined, signal),
  leaderboard: () => request<FutureSightLeaderboardResponse>("/leaderboard"),
  stats: () => request<FutureSightStatsResponse>("/stats"),
};
export type FutureSightApi = typeof networkApi;

// Until the stage 3 API exists, NEXT_PUBLIC_FUTURE_SIGHT_MOCK=1 plays against an in-memory mock built from the contract fixtures.
export const api: FutureSightApi = process.env.NEXT_PUBLIC_FUTURE_SIGHT_MOCK === "1" ? createMockApi() : networkApi;
