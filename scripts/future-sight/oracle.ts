// Playtest oracle: prints the truthful answer to every engine question for one card, so the
// browser playtest can play an honest reading. Usage: npx tsx scripts/future-sight/oracle.ts [cardId]
// Without a cardId it picks the first card whose truthful replay is guessed after a missed guess.
import { getFutureSightEngine, trueAnswer, trueReplay } from "../../apps/api/src/server/future-sight/engine";

const engine = getFutureSightEngine();
const cache = new Map();
const cardId = process.argv[2] ?? engine.catalog.find((card) => {
  const replay = trueReplay(engine, card.cardId, cache);
  return !replay.replayReachedLimit && replay.replayFailedGuesses >= 1 && replay.replayQuestions <= 20;
})?.cardId;
const target = cardId === undefined ? undefined : engine.cardIndex.get(cardId);
if (target === undefined) throw new Error(`No playtest card found for ${cardId ?? "the default selection"}.`);
const card = engine.catalog[target]!;
const answers = Object.fromEntries(engine.questions.map((question, index) => [question.questionId, trueAnswer(engine, target, index)]));
console.log(JSON.stringify({ cardId: card.cardId, name: card.name, pitch: card.pitch, replay: trueReplay(engine, card.cardId, cache), answers }));
