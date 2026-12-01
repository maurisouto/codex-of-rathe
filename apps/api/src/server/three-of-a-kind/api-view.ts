import { normalizeGuessText } from "@/lib/game/guess-normalize";
import { isTcgplayerArtUrl } from "@/lib/card-art-url";
import type { SnapshotCard } from "./api-catalog";
import { isNumericAttribute } from "./constraint-model";
import { evaluateLocalLineFeasibility, presentLineConstraint } from "./collective-constraints";
import type { MoveTransition, ScoreEvent, ThreeOfAKindRunState } from "./game-engine";
import { individualConditionDescription, individualConditionLabel, type IndividualCondition } from "./individual-conditions";

export type RunCards = Record<string, SnapshotCard>;
export type StoredOutcome = { ranked: boolean; personalBest: boolean; rank?: number | null };

function pitchLabel({ pitch, pitchLabel }: SnapshotCard): string | null {
  if (pitch.kind === "number") return ["Red", "Yellow", "Blue"][pitch.value - 1] ?? pitchLabel;
  return pitchLabel;
}

function placement(card: SnapshotCard | undefined) {
  return card ? {
    variantId: card.id,
    name: card.canonicalName,
    pitchLabel: pitchLabel(card),
    artUrl: card.imageUrl,
    fullImageUrl: card.imageUrl,
  } : null;
}

function condition(rule: IndividualCondition) {
  return { label: individualConditionLabel(rule), description: individualConditionDescription(rule) };
}

function placedNames(state: ThreeOfAKindRunState, cards: RunCards) {
  return new Set(state.cells.flatMap((id) => id ? [cards[id]!.nameKey] : []));
}

function availableDomains(state: ThreeOfAKindRunState, cards: RunCards) {
  const used = placedNames(state, cards);
  return state.snapshot.domains.map((ids, cell) => {
    const placed = state.cells[cell];
    return placed ? [cards[placed]!] : ids.flatMap((id) => used.has(cards[id]!.nameKey) ? [] : [cards[id]!]);
  });
}

function presentEvent(event: ScoreEvent, cards: RunCards) {
  return {
    ...event,
    submittedCard: placement(cards[event.submittedVariantId]),
    previousCard: event.previousVariantId ? placement(cards[event.previousVariantId]) : null,
  };
}

export function presentRun(
  state: ThreeOfAKindRunState,
  cards: RunCards,
  outcome: StoredOutcome | null,
  feedback?: MoveTransition["feedback"],
) {
  const { snapshot, result, status } = state;
  const { assistance } = snapshot;
  const active = status === "ACTIVE";
  const domains = active && (assistance.updatedCounts || snapshot.lines.length > 0) ? availableDomains(state, cards) : undefined;
  const counts = active && assistance.initialCounts ? (domains && assistance.updatedCounts
    ? domains.map((domain) => new Set(domain.map(({ nameKey }) => nameKey)).size)
    : snapshot.domains.map((domain) => new Set(domain.map((id) => cards[id]!.nameKey)).size)) : undefined;
  const criticalCells = assistance.criticalCells ? counts?.flatMap((count, cell) =>
    state.cells[cell] === null && count <= 1 ? [cell] : []) : undefined;
  const board = state.cells.map((id) => id ? cards[id]! : null);
  const lines = snapshot.lines.map((line, index) => {
    const progress = result?.lineStates[index] ?? presentLineConstraint(line, board,
      domains ? evaluateLocalLineFeasibility(line, domains) : undefined);
    const { attribute } = line;
    const missingDetails = progress.missing.map((cell) => {
      const value = isNumericAttribute(attribute) ? board[cell]?.[attribute] : undefined;
      const token = value?.kind === "special" ? value.label : value?.kind === "number" ? String(value.value) : undefined;
      return { cell, attribute, kind: token === undefined ? "missing" as const : "special" as const, token };
    });
    return { cells: line.cells, ...progress, missingDetails };
  });
  const events = state.events.map((event) => presentEvent(event, cards));
  return {
    runId: state.runId,
    revision: state.revision,
    status,
    startedAt: state.startedAt,
    elapsedMs: result?.elapsedMs ?? Math.max(0, Date.now() - state.startedAt),
    size: snapshot.size,
    difficulty: snapshot.difficulty,
    rows: snapshot.rows.map(condition),
    columns: snapshot.columns.map(condition),
    lines,
    cells: board.map((card) => placement(card ?? undefined)),
    score: state.score,
    maximumScore: snapshot.maximumScore,
    errorPenalty: snapshot.errorPenalty,
    correctionPenalty: snapshot.correctionPenalty,
    errors: state.errors,
    corrections: state.corrections,
    feasibility: state.feasibility,
    assistance: counts && {
      counts,
      candidateCounts: counts,
      initialCounts: assistance.initialCounts,
      updatedCounts: assistance.updatedCounts,
      criticalCells,
      deadlockCells: assistance.deadlockLocalization && state.feasibility === "UNSAT" ? state.deadlockCells : undefined,
    },
    ranked: outcome?.ranked,
    personalBest: outcome?.personalBest,
    rank: outcome?.rank,
    isGuest: state.userId === null,
    events,
    result: result ? {
      outcome: result.outcome,
      score: result.score,
      maximumScore: result.maximumScore,
      elapsedMs: result.elapsedMs,
      completedCells: result.completedCells,
      errors: result.errors,
      corrections: result.corrections,
      provenDeadlocks: result.provenDeadlocks ?? 0,
      perfectGrid: result.perfectGrid,
      rank: outcome?.rank,
      events,
    } : null,
    ...(feedback && { feedback }),
  };
}

export type PublicRun = ReturnType<typeof presentRun>;

/** Prefer a printing whose art is known to resolve; otherwise keep the first printing. */
function preferReliableArt(current: SnapshotCard | undefined, candidate: SnapshotCard) {
  if (!current) return candidate;
  return !isTcgplayerArtUrl(current.imageUrl) && isTcgplayerArtUrl(candidate.imageUrl) ? candidate : current;
}

function presentSearchGroup(variants: Map<string, SnapshotCard>, representative?: SnapshotCard) {
  const first = representative ?? variants.values().next().value!;
  return {
    name: first.canonicalName,
    imageUrl: first.imageUrl,
    variants: [...variants.values()].sort((a, b) => {
      const order = (card: SnapshotCard) => card.pitch.kind === "number" ? card.pitch.value : Infinity;
      return order(a) - order(b);
    }).map((card) => ({
      id: card.id,
      pitchLabel: pitchLabel(card),
      ...(card.id === representative?.id && { current: true }),
    })),
  };
}

export function searchRunCatalog(state: ThreeOfAKindRunState, cards: RunCards, cell: number, query: string) {
  const term = normalizeGuessText(query);
  const hasQuery = [...term].length >= 3;
  const selectedId = state.cells[cell];
  const selected = selectedId ? cards[selectedId] : undefined;
  if (!hasQuery && !selected) return { results: [], current: null };
  const used = placedNames(state, cards);
  const groups = new Map<string, Map<string, SnapshotCard>>();
  const currentVariants = new Map<string, SnapshotCard>();
  for (const card of Object.values(cards)) {
    if (selected && card.nameKey === selected.nameKey) {
      if (card.id === selected.id) currentVariants.set(card.cardIdentifier, card);
      else if (currentVariants.get(card.cardIdentifier)?.id !== selected.id) currentVariants.set(card.cardIdentifier, preferReliableArt(currentVariants.get(card.cardIdentifier), card));
      continue;
    }
    if (!hasQuery || !card.nameKey.includes(term) || used.has(card.nameKey)) continue;
    const group = groups.get(card.nameKey) ?? new Map<string, SnapshotCard>();
    // A pitch option represents a logical card variant. Its reprints share the same playable facts.
    group.set(card.cardIdentifier, preferReliableArt(group.get(card.cardIdentifier), card));
    groups.set(card.nameKey, group);
  }
  const results = [...groups.entries()].sort(([left], [right]) => {
    return Number(right.startsWith(term)) - Number(left.startsWith(term)) || left.localeCompare(right);
  }).map(([, variants]) => presentSearchGroup(variants));
  const current = selected ? { ...presentSearchGroup(currentVariants, selected), currentVariantId: selected.id } : null;
  return { results, current };
}
