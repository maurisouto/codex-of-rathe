import { Hono } from "hono";
import {
  FUTURE_SIGHT_ANSWERS, FUTURE_SIGHT_VERSIONS, type FutureSightAnswer,
  type FutureSightApiError, type FutureSightSearchResponse,
} from "@gac/shared/future-sight";
import { RequestIdentityError } from "@/server/auth/request-identity-error";
import { resolveActorFromRequest } from "@/server/auth/resolve-actor";
import { getFutureSightCatalog } from "./catalog";
import { FutureSightEngineError } from "./engine";
import { getFutureSightLeaderboard } from "./leaderboard";
import { FutureSightUnavailableError } from "./persistence";
import { getFutureSightStats } from "./stats";
import {
  actOnFutureSightRun, FutureSightError, getFutureSightResult, getFutureSightRun, startFutureSightRun,
  type FutureSightAction,
} from "./store";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const VERSION = /^[a-z0-9][a-z0-9.+-]{0,63}$/i;
const SEARCH_PAGE_SIZE = 25;
const MAX_INT = 2_147_483_647;
const errorCodes = {
  400: "invalid_request", 401: "unauthorized", 404: "not_found", 409: "conflict", 503: "unavailable",
} satisfies Record<number, FutureSightApiError["code"]>;

function invalid(message = "Invalid Future Sight request."): never {
  throw new FutureSightError(400, message);
}

function id(value: string) {
  if (!UUID.test(value)) throw new FutureSightError(404, "Future Sight resource not found.");
  return value.toLowerCase();
}

function requestId(value: unknown) {
  if (typeof value !== "string" || !UUID.test(value)) invalid();
  return value.toLowerCase();
}

function objectWithFields(value: unknown, fields: string[]) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) invalid();
  const body = value as Record<string, unknown>;
  if (Object.keys(body).length !== fields.length || !fields.every((field) => Object.hasOwn(body, field))) invalid();
  return body;
}

function parseAction(kind: FutureSightAction["kind"], value: unknown): FutureSightAction {
  const fields = { answer: ["questionId", "answer"], guess: ["accepted"], card: ["cardId"] };
  const body = objectWithFields(value, ["requestId", "expectedRevision", ...fields[kind]]);
  const { expectedRevision } = body;
  if (typeof expectedRevision !== "number" || !Number.isInteger(expectedRevision) ||
      expectedRevision < 0 || expectedRevision > MAX_INT) invalid();
  const base = { requestId: requestId(body.requestId), expectedRevision };
  switch (kind) {
    case "answer":
      if (typeof body.questionId !== "string" || !body.questionId || body.questionId.length > 256 ||
          !FUTURE_SIGHT_ANSWERS.includes(body.answer as FutureSightAnswer)) invalid();
      return { ...base, kind, questionId: body.questionId, answer: body.answer as FutureSightAnswer };
    case "guess":
      if (typeof body.accepted !== "boolean") invalid();
      return { ...base, kind, accepted: body.accepted };
    case "card":
      if (typeof body.cardId !== "string" || !body.cardId || body.cardId.length > 256) invalid();
      return { ...base, kind, cardId: body.cardId };
  }
}

function integer(value: string, min: number, max: number) {
  const parsed = Number(value);
  if (!/^\d+$/.test(value) || !Number.isInteger(parsed) || parsed < min || parsed > max) invalid();
  return parsed;
}

function readVersions(query: Record<string, string>) {
  const { contractVersion, engineVersion, scoringVersion, cardDataVersion } = query;
  if ([contractVersion, engineVersion, scoringVersion, cardDataVersion].every((value) => value === undefined)) {
    return FUTURE_SIGHT_VERSIONS;
  }
  if (!contractVersion || !engineVersion || !scoringVersion || !cardDataVersion ||
      ![engineVersion, scoringVersion, cardDataVersion].every((value) => VERSION.test(value))) invalid();
  return { contractVersion: integer(contractVersion, 1, MAX_INT), engineVersion, scoringVersion, cardDataVersion };
}

function resolveActor(headers: Headers) {
  if (headers.has("authorization") && !/^Bearer\s+\S+$/i.test(headers.get("authorization")!.trim())) {
    throw new RequestIdentityError(401, "Invalid access token.");
  }
  return resolveActorFromRequest(headers);
}

function optionalActor(headers: Headers) {
  return headers.has("authorization") || headers.has("x-guest-id") ? resolveActor(headers) : null;
}

function search(query: string, cursor?: string): FutureSightSearchResponse {
  if (query.length > 256 || (cursor !== undefined && !/^[a-zA-Z0-9_-]{1,2048}$/.test(cursor))) invalid();
  const q = query.trim().toLowerCase();
  const cursorFor = (offset: number) => Buffer.from(JSON.stringify([FUTURE_SIGHT_VERSIONS.cardDataVersion, q, offset])).toString("base64url");
  let offset = 0;
  if (cursor !== undefined) {
    const decoded = Buffer.from(cursor, "base64url").toString();
    const match = /,(\d+)\]$/.exec(decoded);
    if (!match) invalid();
    offset = integer(match[1]!, SEARCH_PAGE_SIZE, MAX_INT);
    if (offset % SEARCH_PAGE_SIZE !== 0 || cursor !== cursorFor(offset)) invalid();
  }
  if (!q) return { cards: [], nextCursor: null };
  const matches = getFutureSightCatalog().filter((card) => card.name.toLowerCase().includes(q));
  const cards = matches.slice(offset, offset + SEARCH_PAGE_SIZE).map(({ cardId, name, pitch, imageUrl }) => ({
    cardId, name, pitch, imageUrl,
  }));
  return { cards, nextCursor: offset + SEARCH_PAGE_SIZE < matches.length ? cursorFor(offset + SEARCH_PAGE_SIZE) : null };
}

export const futureSightRoutes = new Hono();
futureSightRoutes.use("*", async (c, next) => {
  c.header("Cache-Control", "no-store");
  await next();
});

futureSightRoutes.onError((error, c) => {
  if (error instanceof FutureSightError) return c.json({ error: error.message, code: errorCodes[error.status] }, error.status);
  if (error instanceof RequestIdentityError) return c.json({ error: error.message, code: errorCodes[401] }, 401);
  if (error instanceof FutureSightUnavailableError || error instanceof FutureSightEngineError) {
    return c.json({ error: "This Future Sight version is unavailable.", code: errorCodes[503] }, 503);
  }
  throw error;
});

futureSightRoutes.post("/runs", async (c) => {
  const body = objectWithFields(await c.req.json().catch(() => null), ["requestId"]);
  const { created, run } = await startFutureSightRun(await resolveActor(c.req.raw.headers), requestId(body.requestId));
  return c.json(run, created ? 201 : 200);
});

futureSightRoutes.get("/runs/:runId", async (c) => {
  return c.json(await getFutureSightRun(await resolveActor(c.req.raw.headers), id(c.req.param("runId"))));
});

for (const [path, kind] of [["answers", "answer"], ["guesses", "guess"], ["card", "card"]] as const) {
  futureSightRoutes.post(`/runs/:runId/${path}`, async (c) => {
    const action = parseAction(kind, await c.req.json().catch(() => null));
    return c.json(await actOnFutureSightRun(await resolveActor(c.req.raw.headers), id(c.req.param("runId")), action));
  });
}

futureSightRoutes.get("/results/:runId", async (c) => {
  return c.json(await getFutureSightResult(await resolveActor(c.req.raw.headers), id(c.req.param("runId"))));
});

futureSightRoutes.get("/cards/search", async (c) => {
  const { q = "", cursor } = c.req.query();
  return c.json(search(q, cursor));
});

futureSightRoutes.get("/leaderboard", async (c) => {
  const query = c.req.query();
  const limit = integer(query.limit ?? "50", 1, 100);
  const offset = integer(query.offset ?? "0", 0, MAX_INT);
  const actor = await optionalActor(c.req.raw.headers);
  return c.json(await getFutureSightLeaderboard(readVersions(query), limit, offset, actor?.kind === "user" ? actor.userId : null));
});

futureSightRoutes.get("/stats", async (c) => {
  const actor = await resolveActor(c.req.raw.headers);
  if (actor.kind !== "user") throw new RequestIdentityError(401, "Sign in to view this resource.");
  const stats = await getFutureSightStats(actor.userId, readVersions(c.req.query()));
  if (!stats) throw new FutureSightError(404, "Future Sight player not found.");
  return c.json(stats);
});

futureSightRoutes.get("/stats/:userId", async (c) => {
  const stats = await getFutureSightStats(id(c.req.param("userId")), readVersions(c.req.query()));
  if (!stats) throw new FutureSightError(404, "Future Sight player not found.");
  return c.json(stats);
});
