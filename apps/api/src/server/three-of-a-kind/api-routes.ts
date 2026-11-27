import { Hono, type Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { RequestIdentityError } from "@/server/auth/request-identity-error";
import { requireUserActor, resolveActorFromRequest } from "@/server/auth/resolve-actor";
import { isRecord } from "./constraint-model";
import { GRID_DIFFICULTIES, GRID_SIZES, type GridDifficulty, type GridSize } from "./grid-generator";
import {
  actOnThreeOfAKindRun,
  getThreeOfAKindRun,
  searchThreeOfAKindRun,
  startThreeOfAKindRun,
  ThreeOfAKindError,
  type ActionInput,
} from "./api-store";
import { getThreeOfAKindArchive, getThreeOfAKindLeaderboard } from "./api-results";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_OFFSET = 2_147_483_647;

function isSize(value: unknown): value is GridSize {
  return typeof value === "number" && GRID_SIZES.includes(value as GridSize);
}

function isDifficulty(value: unknown): value is GridDifficulty {
  return typeof value === "string" && GRID_DIFFICULTIES.includes(value as GridDifficulty);
}

function nonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function integerQuery(value: string | undefined): number {
  return value && /^\d+$/.test(value) ? Number(value) : NaN;
}

function parseAction(value: unknown): ActionInput | null {
  if (!isRecord(value) || typeof value.requestId !== "string" || !UUID.test(value.requestId)) return null;
  if (!nonNegativeInteger(value.expectedRevision)) return null;
  const details = { requestId: value.requestId.toLowerCase(), expectedRevision: value.expectedRevision };
  if (value.action === "abandon") return { ...details, action: "abandon" };
  if (!nonNegativeInteger(value.cell)) return null;
  if (value.action === "remove") return { ...details, action: "remove", cell: value.cell };
  if (value.action === "place" && typeof value.variantId === "string" && value.variantId.length > 0 && value.variantId.length <= 256) {
    return { ...details, action: "place", cell: value.cell, variantId: value.variantId };
  }
  return null;
}

function errorResponse(error: unknown, c: Context) {
  if (error instanceof ThreeOfAKindError) {
    if (error.status === 503) c.header("Retry-After", "2");
    return c.json({ error: error.message }, error.status);
  }
  if (error instanceof RequestIdentityError) return c.json({ error: error.message }, error.status as ContentfulStatusCode);
  throw error;
}

export const threeOfAKindRoutes = new Hono();
threeOfAKindRoutes.use("*", async (c, next) => {
  c.header("Cache-Control", "no-store");
  await next();
});

threeOfAKindRoutes.get("/runs", async (c) => {
  try {
    return c.json(await getThreeOfAKindRun(await resolveActorFromRequest(c.req.raw.headers)));
  } catch (error) { return errorResponse(error, c); }
});

threeOfAKindRoutes.post("/runs", async (c) => {
  const body: unknown = await c.req.json().catch(() => null);
  if (!isRecord(body) || !isSize(body.size) || !isDifficulty(body.difficulty) || body.practice !== undefined) {
    return c.json({ error: "Choose a valid grid size and difficulty." }, 400);
  }
  try {
    const actor = await resolveActorFromRequest(c.req.raw.headers);
    return c.json(await startThreeOfAKindRun(actor, body.size, body.difficulty), 201);
  } catch (error) { return errorResponse(error, c); }
});

threeOfAKindRoutes.get("/runs/:runId", async (c) => {
  const runId = c.req.param("runId");
  if (!UUID.test(runId)) return c.json({ error: "Three of a Kind grid not found." }, 404);
  try {
    return c.json(await getThreeOfAKindRun(await resolveActorFromRequest(c.req.raw.headers), runId.toLowerCase()));
  } catch (error) { return errorResponse(error, c); }
});

threeOfAKindRoutes.get("/runs/:runId/search", async (c) => {
  const runId = c.req.param("runId");
  if (!UUID.test(runId)) return c.json({ error: "Three of a Kind grid not found." }, 404);
  const { q = "", cell } = c.req.query();
  const index = integerQuery(cell);
  if (!nonNegativeInteger(index) || q.length > 256) return c.json({ error: "Choose a valid cell and card name." }, 400);
  try {
    const actor = await resolveActorFromRequest(c.req.raw.headers);
    return c.json(await searchThreeOfAKindRun(actor, runId.toLowerCase(), index, q));
  } catch (error) { return errorResponse(error, c); }
});

threeOfAKindRoutes.post("/runs/:runId/actions", async (c) => {
  const runId = c.req.param("runId");
  if (!UUID.test(runId)) return c.json({ error: "Three of a Kind grid not found." }, 404);
  const action = parseAction(await c.req.json().catch(() => null));
  if (!action) return c.json({ error: "Choose a valid Three of a Kind action." }, 400);
  try {
    const actor = await resolveActorFromRequest(c.req.raw.headers);
    return c.json(await actOnThreeOfAKindRun(actor, runId.toLowerCase(), action));
  } catch (error) { return errorResponse(error, c); }
});

threeOfAKindRoutes.get("/leaderboard", async (c) => {
  const { size: rawSize = "3", difficulty = "NORMAL", limit: rawLimit = "50", offset: rawOffset = "0" } = c.req.query();
  const size = integerQuery(rawSize);
  const limit = integerQuery(rawLimit);
  const offset = integerQuery(rawOffset);
  if (!isSize(size) || !isDifficulty(difficulty) || !nonNegativeInteger(limit) || limit < 1 || limit > 100 ||
      !nonNegativeInteger(offset) || offset > MAX_OFFSET) {
    return c.json({ error: "Choose a valid leaderboard configuration and page." }, 400);
  }
  try {
    const { headers } = c.req.raw;
    const actor = headers.has("authorization") || headers.has("x-guest-id") ? await resolveActorFromRequest(headers) : null;
    return c.json(await getThreeOfAKindLeaderboard({ size, difficulty, limit, offset, userId: actor?.kind === "user" ? actor.userId : null }));
  } catch (error) { return errorResponse(error, c); }
});

threeOfAKindRoutes.get("/stats", async (c) => {
  try {
    const { userId } = await requireUserActor(c.req.raw.headers);
    return c.json(await getThreeOfAKindArchive(userId));
  } catch (error) { return errorResponse(error, c); }
});
