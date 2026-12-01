import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import type { Prisma } from "@/generated/prisma/client";
import { resolveCatalogCardArtUrl } from "@/lib/card-art-url";
import { prisma } from "@/lib/prisma";
import { getCardsBySets } from "@/server/services/card-catalog-service";
import { CATALOG_ADAPTER_VERSION, getThreeOfAKindCatalog, getThreeOfAKindCatalogHash } from "./catalog-adapter";
import type { CardVariant } from "./constraint-model";
import { SolverWorkerPool } from "./solver-worker-pool";

const { version: packageVersion } = createRequire(import.meta.url)("@flesh-and-blood/cards/package.json") as { version: string };

export type SnapshotCard = CardVariant & {
  cardIdentifier: string;
  printingIdentifier: string;
  imageUrl: string;
  set: string;
};

// Length and contents are immutable once the catalog hash has been recorded in a run.
const catalogs = new Map<string, Promise<Record<string, SnapshotCard>>>();
let current: { hash: string; pool: SolverWorkerPool; persist: () => Promise<Date> } | undefined;

export function getCurrentCatalog() {
  if (current) return current;
  const rows = getCardsBySets();
  const byId = new Map(rows.map((row) => [row.id, row]));
  const cards: SnapshotCard[] = getThreeOfAKindCatalog().map((card) => {
    const row = byId.get(card.id)!;
    return {
      ...card,
      cardIdentifier: row.cardIdentifier,
      printingIdentifier: row.printingIdentifier,
      imageUrl: resolveCatalogCardArtUrl(row.imageUrl, row.printing),
      set: row.setKey,
    };
  });
  const packageHash = getThreeOfAKindCatalogHash(rows);
  const artwork = cards.map(({ id, imageUrl, set }) => [id, imageUrl, set]).sort(([left], [right]) => left!.localeCompare(right!));
  const hash = createHash("sha256").update(packageHash).update(JSON.stringify(artwork)).digest("hex");
  let persisted: Promise<Date> | undefined;
  const persist = () => persisted ??= prisma.threeOfAKindCatalogSnapshot.createMany({
    data: {
      catalogHash: hash,
      packageVersion,
      adapterVersion: CATALOG_ADAPTER_VERSION,
      variants: cards as Prisma.InputJsonValue,
    },
    skipDuplicates: true,
  }).then(async () => {
    const stored = await prisma.threeOfAKindCatalogSnapshot.findUniqueOrThrow({
      where: { catalogHash: hash }, select: { packageVersion: true, adapterVersion: true, createdAt: true },
    });
    if (stored.packageVersion !== packageVersion || stored.adapterVersion !== CATALOG_ADAPTER_VERSION) {
      throw new Error("Three of a Kind catalog snapshot metadata does not match its hash.");
    }
    return stored.createdAt;
  }).catch((error: unknown) => {
    persisted = undefined;
    throw error;
  });
  catalogs.set(hash, Promise.resolve(indexCards(cards)));
  current = { hash, pool: new SolverWorkerPool(cards, hash), persist };
  return current;
}

function indexCards(cards: readonly SnapshotCard[]) {
  return Object.fromEntries(cards.map((card) => [card.id, card]));
}

export function readRunCatalog(hash: string, tx: Prisma.TransactionClient = prisma) {
  const cached = catalogs.get(hash);
  if (cached) return cached;
  const stored = tx.threeOfAKindCatalogSnapshot.findUniqueOrThrow({
    where: { catalogHash: hash }, select: { variants: true },
  }).then(({ variants }) => indexCards(variants as SnapshotCard[])).catch((error: unknown) => {
    catalogs.delete(hash);
    throw error;
  });
  // Keep only a few old versions in memory. Active and historical runs always retain the database copy.
  if (catalogs.size >= 4) {
    const oldest = [...catalogs.keys()].find((key) => key !== current?.hash);
    if (oldest) catalogs.delete(oldest);
  }
  catalogs.set(hash, stored);
  return stored;
}

export function closeThreeOfAKindCatalogWorkers() {
  return current?.pool.close();
}
