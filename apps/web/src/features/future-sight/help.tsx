import Image from "next/image";
import { FUTURE_SIGHT_ANSWERS, type FutureSightAnswer } from "@gac/shared/future-sight";
import exampleCard from "./assets/guide-pen117.webp";
import { ALT_ART_NOTICE, ANSWER_LABELS } from "./format";
import styles from "./future-sight.module.css";
import { Pitch } from "./parts";

const FAQ: [string, string][] = [
  ["What counts as one card?", "A card is its name and pitch. Other printings, sets, promos, rarities and artworks of the same card are the same card. A different pitch is a different card. Cards without pitch are identified by name alone."],
  ["Which cards can I think of?", "Any Flesh and Blood card, including heroes, tokens, equipment and weapons. Marvel is a printing rarity with alternate artwork, not a separate card."],
  ["What does Future Sight ask about?", "Only facts printed on the card: class, talent, type, pitch, cost, power, defense, rarity, keywords and a small list of checked effects. If a card has no cost, power or defense, the true answer to a question about it is No. Sets, artists and legal formats are never asked."],
  ["What if printings of my card disagree?", "If a fact differs between printings of the same card, for example after an erratum, that question is not scored for that card."],
  ["What happens when a guess is wrong?", "Answer No. Future Sight removes that card and keeps reading. Each guess uses one step."],
  ["What happens at the step limit?", "After 30 steps, questions and guesses together, search for your card and choose it. Every card is available, even one that does not match your answers. Choosing adds no step."],
  ["Who enters the leaderboard?", "Signed-in players, with their best score. Ties go to fewer deductions, then the earlier reading. Guests can play and see their summary but do not enter the leaderboard."],
  ["What if I leave a reading?", "Unfinished readings are not restored. A reading you leave fades when you begin another, and it has no score."],
];

// Steps 1, 9 and 11 of the true reading of future-sight-red; apps/api engine.test.ts fails if the engine path changes.
const EXAMPLE: { step: number; text: string; chosen: FutureSightAnswer; caption: string; connector?: string }[] = [
  { step: 1, text: "Is it a Common card?", chosen: "yes", caption: "The seer begins wide. Future Sight is a Common. Its promo printing changes nothing, because rarity belongs to the card, not to one copy of it." },
  { step: 9, text: "Does it pitch for 3 (blue)?", chosen: "no", connector: "Seven more questions narrow the vision: no attack, no defense, neither an action nor equipment, an instant, costing exactly 1.", caption: "Pitch is part of a card's identity. A blue Future Sight would be another card entirely. Yours is red, so you answer No without hesitation." },
  { step: 11, text: "Does its text create a token?", chosen: "yes", connector: "Question 10 rules out yellow.", caption: "Future Sight conjures Sigil of Fate tokens. The last thread pulls tight." },
];

const COSTS: [string, string, string][] = [
  ["A firm Yes or No that proves wrong", "−3", "False certainty sends the seer down the wrong road. It is the costliest mistake."],
  ["I don't know", "−1", "An honest gap. It costs little, but it costs."],
  ["Probably, and right", "−0.5", "Doubt is cheap. Use it when you are less than about 75% sure."],
  ["Probably, and wrong", "−1.5", "Half the price of a false certainty. When in doubt, Probably protects you."],
];

function Example() {
  return <section className={styles.example} aria-labelledby="future-sight-example">
    <h3 id="future-sight-example">Witness a reading</h3>
    <p>Suppose you hold <strong>Future Sight</strong> in mind: the red one, a Wizard instant from Compendium of Rathe. This is how the seer finds it.</p>
    <ol className={styles.exampleStages} aria-label="A reading of Future Sight in four moments">
      {EXAMPLE.map(stage => <li key={stage.step}>
        {stage.connector && <p className={`${styles.muted} ${styles.exampleConnector}`}>{stage.connector}</p>}
        <div className={styles.examplePanel}>
          <p className={styles.eyebrow}>Question {stage.step}</p>
          <p className={styles.exampleQuestion}>{stage.text}</p>
          <ul className={styles.exampleAnswers} aria-label="Answers">{FUTURE_SIGHT_ANSWERS.map(answer => <li key={answer} className={styles.exampleChip} data-example-answer={answer} data-chosen={answer === stage.chosen || undefined}>
            {ANSWER_LABELS[answer]}{answer === stage.chosen && " · your answer"}
          </li>)}</ul>
        </div>
        <p>{stage.caption}</p>
      </li>)}
      <li>
        <details className={styles.exampleReveal}>
          <summary>Let Future Sight speak</summary>
          <div className={styles.examplePanel}>
            <p className={styles.eyebrow}>Future Sight guesses · Step 12 of 30</p>
            <div className={styles.guess}>
              <div className={styles.art} data-missing={false}><Image src={exampleCard} width={400} height={560} alt="Artwork: Future Sight (Red)" sizes="(max-width: 767px) 180px, 200px" /></div>
              <div>
                <p className={styles.exampleCardName}>Future Sight</p>
                <Pitch pitch={1} />
                <p className={styles.notice}>{ALT_ART_NOTICE}</p>
                <ul className={`${styles.exampleAnswers} ${styles.exampleGuessAnswers}`} aria-label="Answers">
                  <li className={styles.exampleChip} data-chosen>Yes, that&apos;s my card · your answer</li>
                  <li className={styles.exampleChip}>No, keep reading</li>
                </ul>
              </div>
            </div>
          </div>
          <p>Eleven questions and one true guess. Read truthfully, Future Sight is worth <strong>11 points</strong>, and every honest answer kept all of them.</p>
        </details>
      </li>
    </ol>
  </section>;
}

export function Help({ section }: { section?: "how" | "faq" }) {
  return <>
    {section !== "faq" && <section id="how" aria-labelledby="future-sight-how"><h2 id="future-sight-how">How to play</h2>
      <p>Future Sight is a Wizard&apos;s instant, a glimpse of what is yet to come. Here the glimpse turns toward you: hold a card in mind and let the seer find it.</p>
      <div className={styles.guide}>
        <article><h3>1. Hold a card in mind</h3><p>Any Flesh and Blood card, heroes and tokens included. Do not type it anywhere. A card is its name and its pitch; every other printing and artwork of it is the same card.</p></article>
        <article><h3>2. Answer the seer</h3><p>Each question asks about a fact printed on the card. Say Yes or No when you are certain, Probably yes or Probably no when you are less than about 75% sure, and I don&apos;t know when the memory escapes you.</p></article>
        <article><h3>3. Judge the vision</h3><p>When the sight grows clear, Future Sight names a card and shows it. {ALT_ART_NOTICE} Answer <strong>Yes, that&apos;s my card</strong> to end the reading, or <strong>No, keep reading</strong> to send the seer searching again. Each guess uses one step.</p></article>
        <article><h3>4. When the sight fades</h3><p>A reading lasts at most 30 steps, questions and guesses together. If your card is still hidden at the end, search for it and reveal it yourself. Every card can be chosen, and choosing adds no step.</p></article>
      </div>
      <Example />
      <h3>Scoring: the worth of a hidden card</h3>
      <p>Future Sight rewards two things: a card that is hard to see, and a mind that never clouds the sight.</p>
      <p><strong>What your card is worth.</strong> When the reading ends, Future Sight reads your card once more, this time as if every answer were true. Each question in that true reading is one <strong>base step</strong>, and each guess it gets wrong counts as two. That total is the most your reading can score. Most cards are worth a dozen or so; the most elusive approach twenty, and a card the seer sees at once is worth far less.</p>
      <p><strong>Nothing you say can raise it.</strong> Base steps depend only on the card. A false answer may make your reading longer, but the score always comes from the true reading, so misleading the seer can only cost you.</p>
      <p><strong>What clouds the sight.</strong> Every answer that strays from the truth takes something back:</p>
      <div className={styles.tableWrap}><table className={styles.table}>
        <thead><tr><th scope="col">Your answer</th><th scope="col">Cost</th><th scope="col">Why</th></tr></thead>
        <tbody>{COSTS.map(([answer, cost, why]) => <tr key={answer}><td>{answer}</td><td className={styles.numeric} data-label="Cost">{cost}</td><td data-label="Why">{why}</td></tr>)}</tbody>
      </table></div>
      <p><strong>A reading of Future Sight, scored.</strong> Its true reading takes 11 questions and no missed guess, so it is worth 11. Answer everything truthfully and you keep all 11. Say one firm answer wrong, admit one I don&apos;t know and hedge once correctly with Probably, and you keep 11 − 3 − 1 − 0.5 = 6.5, recorded as <strong>6</strong>.</p>
      <p className={styles.formula}>score = base steps − 3 × wrong firm answers − 1 × I don&apos;t know − 0.5 × right Probably − 1.5 × wrong Probably</p>
      <p className={styles.muted}>The score never falls below zero and is rounded down to a whole number. A question whose answer differs between printings of your card is never scored.</p>
    </section>}
    {section !== "how" && <section id="faq" className={styles.faq} aria-labelledby="future-sight-faq"><h2 id="future-sight-faq">FAQ</h2>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>}
  </>;
}
