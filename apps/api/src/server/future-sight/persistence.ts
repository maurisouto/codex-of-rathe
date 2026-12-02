import { gzipSync, gunzipSync } from "node:zlib";
import { FUTURE_SIGHT_VERSIONS, type FutureSightQuestion, type FutureSightVersions } from "@gac/shared/future-sight";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { getFutureSightEngine, type FutureSightEngine } from "./engine";

export const versionKey = (versions: FutureSightVersions) => JSON.stringify([
  versions.contractVersion, versions.engineVersion, versions.scoringVersion, versions.cardDataVersion,
]);
export const currentVersionKey = versionKey(FUTURE_SIGHT_VERSIONS);

export function versionsFromKey(key: string): FutureSightVersions {
  const [contractVersion, engineVersion, scoringVersion, cardDataVersion] = JSON.parse(key);
  return { contractVersion, engineVersion, scoringVersion, cardDataVersion };
}

type Snapshot = {
  config: FutureSightEngine["config"];
  catalog: FutureSightEngine["catalog"];
  questions: FutureSightQuestion[];
  rows: string[];
};

let currentSnapshot: Uint8Array<ArrayBuffer> | undefined;
const engines = new Map<string, FutureSightEngine>();

export async function ensureSnapshot(tx: Prisma.TransactionClient) {
  if (await tx.futureSightSnapshot.findUnique({ where: { versionKey: currentVersionKey }, select: { versionKey: true } })) return;
  if (!currentSnapshot) {
    const { config, catalog, questions, rows } = getFutureSightEngine();
    const snapshot: Snapshot = {
      config, catalog,
      questions: questions.map(({ questionId, category, text }) => ({ questionId, category, text })),
      rows: rows.map((row) => Buffer.from(row).toString("base64")),
    };
    currentSnapshot = Uint8Array.from(gzipSync(JSON.stringify(snapshot)));
  }
  await tx.futureSightSnapshot.createMany({
    data: { versionKey: currentVersionKey, engine: currentSnapshot },
    skipDuplicates: true,
  });
}

export async function loadEngine(db: Prisma.TransactionClient, key: string): Promise<FutureSightEngine> {
  const cached = engines.get(key);
  if (cached) return cached;
  const versions = versionsFromKey(key);
  // Keep the v1 algorithm and scoring implementation available when adding new versions.
  if (versions.engineVersion !== "1" || versions.scoringVersion !== "1" || versions.contractVersion !== 1) {
    throw new FutureSightUnavailableError();
  }
  const stored = await db.futureSightSnapshot.findUnique({ where: { versionKey: key } });
  if (!stored) throw new FutureSightUnavailableError();
  const snapshot: Snapshot = JSON.parse(gunzipSync(stored.engine).toString());
  const { catalog, config } = snapshot;
  const rows = snapshot.rows.map((row) => Int8Array.from(Buffer.from(row, "base64")));
  const cardIndex = new Map(catalog.map((card, index) => [card.cardId, index]));
  const questions = snapshot.questions.map((question, index) => ({
    ...question,
    truth(card: FutureSightEngine["catalog"][number]) {
      const cell = rows[index]![cardIndex.get(card.cardId)!];
      return cell === -1 ? null : cell === 1 ? "yes" as const : "no" as const;
    },
  }));
  const engine: FutureSightEngine = {
    version: versions.engineVersion, config, catalog, questions, rows, cardIndex,
    isEffect: questions.map((question) => question.category === "curated_effect"),
    questionIndex: new Map(questions.map((question, index) => [question.questionId, index])),
  };
  engines.set(key, engine);
  return engine;
}

export async function resolveVersionKey(versions: FutureSightVersions) {
  const key = versionKey(versions);
  if (key !== currentVersionKey && !await prisma.futureSightSnapshot.findUnique({
    where: { versionKey: key }, select: { versionKey: true },
  })) throw new FutureSightUnavailableError();
  return key;
}

export class FutureSightUnavailableError extends Error {
  constructor() { super("This Future Sight version is unavailable."); }
}
