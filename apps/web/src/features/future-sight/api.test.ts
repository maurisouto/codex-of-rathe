import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("@/lib/auth/game-api-headers", () => ({ buildGameApiRequestHeaders: vi.fn(async () => new Headers({ "x-guest-id": "actor-token" })) }));
import { futureSightFixtures } from "@gac/shared/future-sight/fixtures";
import { buildGameApiRequestHeaders } from "@/lib/auth/game-api-headers";
import { ApiError, fetchPublicFutureSightStats, networkApi } from "./api";

afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });
const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status });

describe("Future Sight API boundary", () => {
  it("loads public profile stats without creating a guest session or attaching viewer identity", async () => {
    const fetcher = vi.fn().mockResolvedValue(json(futureSightFixtures.stats));
    vi.stubGlobal("fetch", fetcher);
    const signal = new AbortController().signal;
    await expect(fetchPublicFutureSightStats("reader/one", signal)).resolves.toEqual(futureSightFixtures.stats);
    expect(fetcher).toHaveBeenCalledWith("/api/future-sight/stats/reader%2Fone", { cache: "no-store", signal });
    expect(buildGameApiRequestHeaders).not.toHaveBeenCalled();
  });
  it.each([404, 503])("surfaces a public profile stats error (%s) instead of returning empty stats", async (status) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({ error: "Profile stats unavailable." }, status)));
    const error = await fetchPublicFutureSightStats("reader").catch(e => e);
    expect(error).toBeInstanceOf(ApiError);
    expect([error.message, error.status]).toEqual(["Profile stats unavailable.", status]);
  });
  it("handles a non-JSON stats error response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Unavailable", { status: 502 })));
    await expect(fetchPublicFutureSightStats("reader")).rejects.toMatchObject({ status: 502, message: "Connection failed (502). Please try again." });
  });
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
