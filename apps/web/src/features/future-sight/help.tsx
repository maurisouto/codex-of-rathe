import { ALT_ART_NOTICE } from "./format";
import styles from "./future-sight.module.css";

const FAQ: [string, string][] = [
  ["What counts as one card?", "A card is its name and pitch. Other printings, sets, promos, rarities and artworks of the same card are the same card. A different pitch is a different card. Cards without pitch are identified by name alone."],
  ["Which cards can I think of?", "Any Flesh and Blood card, including heroes, tokens, equipment and weapons. Marvel is a printing rarity with alternate artwork, not a separate card."],
  ["What does Future Sight ask about?", "Only facts printed on the card: class, talent, type, pitch, cost, power, defense, rarity, keywords and a small list of checked effects. If a card has no cost, power or defense, the true answer to a question about it is No. Sets, artists and legal formats are never asked."],
  ["What if printings of my card disagree?", "If a fact differs between printings of the same card, for example after an erratum, that question is not scored for that card."],
  ["What happens when a guess is wrong?", "Answer No. Future Sight removes that card and keeps reading. Each guess uses one step."],
  ["What happens at the step limit?", "After 30 steps, questions and guesses together, search for your card and choose it. Every card is available, even one that does not match your answers. Choosing adds no step."],
  ["Who enters the leaderboard?", "Signed-in players, with their best score. Ties go to fewer deductions, then the earlier reading. Guests can play and see their summary but do not enter the leaderboard."],
  ["What if I leave a reading?", "Unfinished readings are not restored. A reading you leave is abandoned when you start another, and it has no score."],
];

export function Help({ section }: { section?: "how" | "faq" }) {
  return <>
    {section !== "faq" && <section id="how" aria-labelledby="future-sight-how"><h2 id="future-sight-how">How to play</h2>
      <div className={styles.guide}>
        <article><h3>1. Think of a card</h3><p>Any Flesh and Blood card. Don&apos;t type it anywhere. A card is its name and pitch; other versions and artworks are the same card.</p></article>
        <article><h3>2. Answer honestly</h3><p>Choose Yes, Probably yes, I don&apos;t know, Probably no or No. Use Probably when you are less than about 75% sure.</p></article>
        <article><h3>3. Confirm the guess</h3><p>When Future Sight guesses, it shows the card. {ALT_ART_NOTICE} Answer Yes to finish or No to keep going.</p></article>
      </div>
      <h3>Scoring</h3>
      <p>The harder your card is to read, the more points you earn. After the reading, the server replays your card with truthful answers. Each question in that replay is one base step and each missed guess counts as two.</p>
      <p className={styles.formula}>score = base steps − 3 × wrong firm answers − 1 × I don&apos;t know − 0.5 × right Probably − 1.5 × wrong Probably</p>
      <p className={styles.muted}>The score never goes below zero and is rounded down to a whole number. Base steps depend only on the card, so wrong answers and I don&apos;t know never raise them.</p>
    </section>}
    {section !== "how" && <section id="faq" className={styles.faq} aria-labelledby="future-sight-faq"><h2 id="future-sight-faq">FAQ</h2>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>}
  </>;
}
