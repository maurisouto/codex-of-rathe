import { Hono } from "hono";
import type { PitchPerfectApiError, PitchPerfectRunAction } from "@gac/shared/pitch-perfect";
import { RequestIdentityError } from "@/server/auth/request-identity-error";
import { resolveActorFromRequest } from "@/server/auth/resolve-actor";
import { getPitchPerfectLeaderboard } from "./leaderboard";
import {
  actOnPitchPerfectRun, getPitchPerfectResult, getPitchPerfectRun, listPitchPerfectPuzzles, PitchPerfectError,
  startPitchPerfectRun,
} from "./store";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SLUG = /^[a-z0-9][a-z0-9-]{0,127}$/;
const MAX_INT = 2_147_483_647;
const MAX_LIST = 16;
const errorCodes = {
  400: "invalid_request", 401: "unauthorized", 404: "not_found", 409: "conflict",
} satisfies Record<number, PitchPerfectApiError["code"]>;

function invalid(message = "Invalid Pitch Perfect request."): never {
  throw new PitchPerfectError(400, message);
}

function id(value: string) {
  if (!UUID.test(value)) throw new PitchPerfectError(404, "Pitch Perfect resource not found.");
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

const slug = (value: unknown): value is string => typeof value === "string" && SLUG.test(value);
/** Every field an engine action may carry, with its JSON type. Anything else is rejected. */
const ACTION_FIELDS: Record<string, (value: unknown) => boolean> = {
  kind: slug, card: slug, ability: slug, weapon: slug, token: slug, item: slug,
  mode: (value) => value === null || slug(value),
  bottom: (value) => value === null || slug(value),
  burn: (value) => value === null || slug(value),
  boost: (value) => typeof value === "boolean",
  crank: (value) => typeof value === "boolean",
  banish: (value) => typeof value === "boolean",
  pitch: (value) => Array.isArray(value) && value.length <= MAX_LIST && value.every(slug),
  cards: (value) => Array.isArray(value) && value.length <= MAX_LIST && value.every(slug),
};

/** Shape check only; the session layer decides legality against the engine's exact action list. */
function parseAction(value: unknown): PitchPerfectRunAction {
  if (typeof value !== "object" || value === null || Array.isArray(value)) invalid();
  const action = value as Record<string, unknown>;
  if (!Object.hasOwn(action, "kind")) invalid();
  for (const [field, fieldValue] of Object.entries(action)) {
    if (!Object.hasOwn(ACTION_FIELDS, field) || !ACTION_FIELDS[field]!(fieldValue)) invalid();
  }
  return action as PitchPerfectRunAction;
}

function integer(value: string, min: number, max: number) {
  const parsed = Number(value);
  if (!/^\d+$/.test(value) || !Number.isInteger(parsed) || parsed < min || parsed > max) invalid();
  return parsed;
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

export const pitchPerfectRoutes = new Hono();
pitchPerfectRoutes.use("*", async (c, next) => {
  c.header("Cache-Control", "no-store");
  await next();
});

pitchPerfectRoutes.onError((error, c) => {
  if (error instanceof PitchPerfectError) return c.json({ error: error.message, code: errorCodes[error.status] }, error.status);
  if (error instanceof RequestIdentityError) return c.json({ error: error.message, code: errorCodes[401] }, 401);
  throw error;
});

pitchPerfectRoutes.get("/puzzles", async (c) => {
  return c.json(await listPitchPerfectPuzzles(await optionalActor(c.req.raw.headers)));
});

pitchPerfectRoutes.post("/runs", async (c) => {
  const body = objectWithFields(await c.req.json().catch(() => null), ["requestId", "puzzleId", "restart"]);
  if (!slug(body.puzzleId) || typeof body.restart !== "boolean") invalid();
  const actor = await resolveActor(c.req.raw.headers);
  const { created, run } = await startPitchPerfectRun(actor, requestId(body.requestId), body.puzzleId, body.restart);
  return c.json(run, created ? 201 : 200);
});

pitchPerfectRoutes.get("/runs/:runId", async (c) => {
  return c.json(await getPitchPerfectRun(await resolveActor(c.req.raw.headers), id(c.req.param("runId"))));
});

pitchPerfectRoutes.post("/runs/:runId/actions", async (c) => {
  const body = objectWithFields(await c.req.json().catch(() => null), ["requestId", "expectedRevision", "action"]);
  const { expectedRevision } = body;
  if (typeof expectedRevision !== "number" || !Number.isInteger(expectedRevision) ||
      expectedRevision < 0 || expectedRevision > MAX_INT) invalid();
  const mutation = { requestId: requestId(body.requestId), expectedRevision, action: parseAction(body.action) };
  return c.json(await actOnPitchPerfectRun(await resolveActor(c.req.raw.headers), id(c.req.param("runId")), mutation));
});

pitchPerfectRoutes.get("/results/:runId", async (c) => {
  return c.json(await getPitchPerfectResult(await resolveActor(c.req.raw.headers), id(c.req.param("runId"))));
});

pitchPerfectRoutes.get("/leaderboards", async (c) => {
  const query = c.req.query();
  const limit = integer(query.limit ?? "50", 1, 100);
  const offset = integer(query.offset ?? "0", 0, MAX_INT);
  const actor = await optionalActor(c.req.raw.headers);
  return c.json(await getPitchPerfectLeaderboard(limit, offset, actor?.kind === "user" ? actor.userId : null));
});
