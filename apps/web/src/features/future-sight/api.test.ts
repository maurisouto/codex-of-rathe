import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("@/lib/auth/game-api-headers", () => ({ buildGameApiRequestHeaders: async () => new Headers({ "x-guest-id": "actor-token" }) }));
import { futureSightFixtures } from "@gac/shared/future-sight/fixtures";
import { ApiError, networkApi } from "./api";

afterEach(() => vi.unstubAllGlobals());
const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status });

describe("Future Sight API boundary", () => {
  it("sends contract mutations with actor identity and a stable request id on retry", async () => {
    const fetcher = vi.fn().mockImplementation(() => Promise.resolve(json(futureSightFixtures.question)));
    vi.stubGlobal("fetch", fetcher);
    await networkApi.answer("run/1", futureSightFixtures.answer);
    await networkApi.answer("run/1", futureSightFixtures.answer);
    for (const [url, init] of fetcher.mock.calls) {
      expect(url).toBe("/api/future-sight/runs/run%2F1/answers");
      expect(init.method).toBe("POST");
      expect(init.headers.get("x-guest-id")).toBe("actor-token");
      expect(JSON.parse(init.body)).toEqual(futureSightFixtures.answer);
    }
  });
  it("maps every planned route", async () => {
    const fetcher = vi.fn().mockImplementation(() => Promise.resolve(json({})));
    vi.stubGlobal("fetch", fetcher);
    const base = { requestId: "r", expectedRevision: 2 };
    await networkApi.start({ requestId: "r" });
    await networkApi.run("a");
    await networkApi.guess("a", { ...base, accepted: false });
    await networkApi.choose("a", { ...base, cardId: "c" });
    await networkApi.result("a");
    await networkApi.leaderboard();
    await networkApi.stats();
    expect(fetcher.mock.calls.map(([url, init]) => `${init.method} ${url}`)).toEqual([
      "POST /api/future-sight/runs", "GET /api/future-sight/runs/a", "POST /api/future-sight/runs/a/guesses",
      "POST /api/future-sight/runs/a/card", "GET /api/future-sight/results/a", "GET /api/future-sight/leaderboard", "GET /api/future-sight/stats",
    ]);
    expect(JSON.parse(fetcher.mock.calls[3][1].body)).toEqual({ ...base, cardId: "c" });
  });
  it("passes the search text and opaque cursor only when present", async () => {
    const fetcher = vi.fn().mockImplementation(() => Promise.resolve(json(futureSightFixtures.search)));
    vi.stubGlobal("fetch", fetcher);
    await networkApi.search("Bolt’n’ Shot", null);
    await networkApi.search("Runes", "next page");
    const params = fetcher.mock.calls.map(([url]) => Object.fromEntries(new URL(url, "https://codex.example").searchParams));
    expect(params).toEqual([{ q: "Bolt’n’ Shot" }, { q: "Runes", cursor: "next page" }]);
  });
  it("surfaces the contract error body and HTTP status", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({ error: "Stale revision.", code: "conflict" }, 409)));
    const error = await networkApi.run("a").catch(e => e);
    expect(error).toBeInstanceOf(ApiError);
    expect([error.message, error.status]).toEqual(["Stale revision.", 409]);
  });
});
