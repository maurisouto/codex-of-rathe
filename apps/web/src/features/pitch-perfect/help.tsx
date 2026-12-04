import styles from "./pitch-perfect.module.css";

const FAQ: [string, string][] = [
  ["Can I see the cards in my deck?", "No. Your deck stays face down in its real order, as in a game. A card is revealed only when you draw it, or when a hero lets you look at it: Dash I/O may look at the top card of the deck, and Kano looks at the top card before choosing whether to banish it."],
  ["Why can't I play this card?", "Every move on the screen is one the rules allow right now, checked by the server. A card or ability that is not offered cannot be used at this point, usually because you lack the resources or action points, or because its timing has passed."],
  ["Where do I pitch cards?", "Pitching is part of paying a cost. When a move needs resources, each way to pay it is listed with the cards it pitches, so you choose the card and its payment together."],
  ["What is the difference between Turn complete and Pitch Perfect?", "Turn complete means you finished the turn and met the objective. Pitch Perfect means your result matched the certified maximum for the puzzle: the best result its solver proved possible."],
  ["What does a damage threshold objective ask?", "Only to reach that much damage before you finish. Reaching it completes the puzzle, even with damage to spare."],
  ["What is the value objective?", "A separate scoring track. Your value is the damage you deal plus the value of the tokens you create, each with a fixed weight. The result shows damage and token value apart."],
  ["Can I undo a move?", "No. Each move is final, as in a game. You can restart the puzzle from its first state; a restart counts as a new attempt."],
  ["What is recorded?", "Signed-in players keep their progress on each puzzle and appear on the leaderboard. Guests can play every puzzle, but their results are not recorded."],
];

export function Help() {
  return <>
    <section aria-labelledby="pitch-perfect-how"><h2 id="pitch-perfect-how">How to play</h2>
      <p>Each puzzle is one turn of Flesh and Blood with a fixed hero, hand, arsenal, weapons and deck. There is no opponent and no defense: you play your turn from start to finish, and the puzzle scores it.</p>
      <ol className={styles.steps}>
        <li className={styles.panel}><h3>1. Read the board</h3><p>Check your hero&apos;s ability, your weapons, your hand and the objective. Your deck stays face down until you draw.</p></li>
        <li className={styles.panel}><h3>2. Choose a move</h3><p>Only legal moves are offered. Each says what it does: play a card, use a weapon, activate your hero, resolve an effect, close the combat chain or finish the turn.</p></li>
        <li className={styles.panel}><h3>3. Pay with care</h3><p>When a move costs resources, choose which cards to pitch. A card you pitch is one you can no longer play this turn.</p></li>
        <li className={styles.panel}><h3>4. Finish the turn</h3><p>Finish when you have done all you can. The result shows whether you completed the turn and whether it was Pitch Perfect.</p></li>
      </ol>
      <h3>Objectives</h3>
      <ul>
        <li><strong>Maximum damage:</strong> deal as much damage as you can. Any finished turn is complete; matching the certified maximum is Pitch Perfect.</li>
        <li><strong>Damage threshold:</strong> deal at least the stated damage before you finish.</li>
        <li><strong>Maximum value:</strong> damage plus the value of the tokens you create, scored as its own track.</li>
      </ul>
      <p className={styles.muted}>The certified maximum is shown only after you finish, never during a run.</p>
    </section>
    <section aria-labelledby="pitch-perfect-faq" className={styles.faq}><h2 id="pitch-perfect-faq">FAQ</h2>
      {FAQ.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
    </section>
  </>;
}
