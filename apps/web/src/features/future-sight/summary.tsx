import type { Ref } from "react";
import type { FutureSightResult } from "@gac/shared/future-sight";
import { ANSWER_LABELS, baseStepsExplanation, cardLabel, deduction, deductionRows, points, reviewOutcome, shortDate, truthLabel } from "./format";
import { CardArt, Pitch } from "./parts";
import styles from "./future-sight.module.css";

export function Summary({ result, headingRef }: { result: FutureSightResult; headingRef?: Ref<HTMLHeadingElement> }) {
  const { score } = result;
  return <section aria-labelledby="future-sight-summary">
    <p className={styles.eyebrow}>{result.completion === "guessed" ? "Your card was read" : "Chosen at the step limit"} · {result.stepCount} steps</p>
    <h1 id="future-sight-summary" ref={headingRef} tabIndex={-1}>Summary</h1>
    <div className={styles.reveal}>
      <CardArt card={result.card} alt={`Artwork: ${cardLabel(result.card)}`} />
      <div>
        <h2>{result.card.name}</h2>
        <Pitch pitch={result.card.pitch} />
        <div className={styles.statsGrid}>
          <div className={styles.stat} data-accent="true"><span>Score</span><strong>{score.score}</strong></div>
          <div className={styles.stat}><span>Base steps</span><strong>{score.baseSteps}</strong></div>
          <div className={styles.stat}><span>Deductions</span><strong>{deduction(score.totalPenalty)}</strong></div>
          <div className={styles.stat}><span>Exact score</span><strong>{points(score.exactScore)}</strong></div>
        </div>
        <p className={styles.muted}>{baseStepsExplanation(score)} The score is the exact value rounded down.</p>
        <p className={styles.strip}>{result.recorded ? "Your result has been recorded." : "Guest result. Sign in before your next reading to enter the leaderboard."}</p>
      </div>
    </div>
    <h2>Deductions</h2>
    <div className={styles.tableWrap}><table className={styles.table}>
      <thead><tr><th scope="col">Answer</th><th scope="col">Count</th><th scope="col">Each</th><th scope="col">Total</th></tr></thead>
      <tbody>{deductionRows(score).map(row => <tr key={row.label}><td>{row.label}</td><td data-label="Count" className={styles.numeric}>{row.count}</td><td data-label="Each" className={styles.numeric}>{deduction(row.each)}</td><td data-label="Total" className={styles.numeric}>{deduction(row.total)}</td></tr>)}</tbody>
    </table></div>
    <h2>Questions</h2>
    {result.answers.length ? <div className={styles.tableWrap}><table className={styles.table}>
      <thead><tr><th scope="col">Step</th><th scope="col">Question</th><th scope="col">Your answer</th><th scope="col">True answer</th><th scope="col">Result</th></tr></thead>
      <tbody>{result.answers.map(review => { const outcome = reviewOutcome(review); return <tr key={review.step}>
        <td data-label="Step" className={styles.numeric}>{review.step}</td>
        <td data-label="Question">{review.question.text}</td>
        <td data-label="Your answer">{ANSWER_LABELS[review.answer]}</td>
        <td data-label="True answer">{truthLabel(review.trueAnswer)}</td>
        <td data-label="Result"><span className={styles.tone} data-tone={outcome.tone}>{outcome.label}</span></td>
      </tr>; })}</tbody>
    </table></div> : <p className={styles.muted}>No questions were answered.</p>}
    <h2>Missed guesses</h2>
    {result.failedGuesses.length ? <ul className={styles.guessList}>{result.failedGuesses.map(guess => <li key={guess.step}><span>Step {guess.step}</span><strong>{cardLabel(guess.card)}</strong></li>)}</ul> : <p className={styles.muted}>Future Sight did not miss a guess.</p>}
    <p className={styles.versions}>Completed {shortDate(result.completedAt)} · Engine v{result.versions.engineVersion} · Scoring v{result.versions.scoringVersion} · Card data {result.versions.cardDataVersion}</p>
  </section>;
}
