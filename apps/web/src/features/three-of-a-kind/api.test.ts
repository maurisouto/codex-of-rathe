import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("@/lib/auth/game-api-headers", () => ({ buildGameApiRequestHeaders: async () => new Headers({ "x-guest-id": "actor-token" }) }));
import { api, clock } from "./api";
afterEach(() => vi.unstubAllGlobals());
describe("Three of a Kind API boundary", () => {
  it("preserves actor identity and a stable request id when retrying a placement", async () => {
    const fetcher = vi.fn().mockImplementation(() => Promise.resolve(new Response(JSON.stringify({ runId: "run" }))));
    vi.stubGlobal("fetch", fetcher);
    const action = { action: "place" as const, cell: 4, variantId: "card-red" };
    await api.act("run", action, "stable-id", 7); await api.act("run", action, "stable-id", 7);
    for (const [, init] of fetcher.mock.calls) {
      expect(init.headers.get("x-guest-id")).toBe("actor-token");
      expect(JSON.parse(init.body)).toEqual({ ...action, requestId: "stable-id", expectedRevision: 7 });
    }
  });
  it("passes name query and selected cell without condition filters", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ results: [] })));
    vi.stubGlobal("fetch", fetcher);
    await api.search("run", 8, "Bolt’n’ Shot", new AbortController().signal);
    const url = new URL(fetcher.mock.calls[0][0], "https://codex.example");
    expect(Object.fromEntries(url.searchParams)).toEqual({ cell: "8", q: "Bolt’n’ Shot" });
  });
  it("distinguishes no resumable grid from connection failures", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: "No active grid" }), { status: 404 })));
    await expect(api.resume()).rejects.toMatchObject({ status: 404, message: "No active grid" });
  });
  it("formats elapsed time as m:ss and h:mm:ss", () => {
    expect([clock(65_999), clock(3_665_000)]).toEqual(["1:05", "1:01:05"]);
  });
});
