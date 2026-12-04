import type { CSSProperties } from "react";
import type { PitchPerfectPublicCard } from "@gac/shared/pitch-perfect";
import { cardName, pitchName, textSegments } from "./format";
import styles from "./pitch-perfect.module.css";

const PITCH_COLORS: Record<number, string> = { 1: "#d9636a", 2: "#e1c35c", 3: "#6e9fd6" };

/** Pitch with its colour and its name, so it never depends on colour alone. */
export function Pitch({ pitch }: { pitch: number | null }) {
  if (pitch === null) return null;
  return <span className={styles.pitch} style={{ "--pitch": PITCH_COLORS[pitch] ?? "#a4aaa6" } as CSSProperties}>Pitch {pitch} ({pitchName(pitch)})</span>;
}

export function CardText({ text }: { text: string }) {
  if (!text.trim()) return <p className={styles.cardText}>No card text.</p>;
  return <p className={styles.cardText}>{textSegments(text).map((segment, index) => {
    const content = segment.symbol ? <span className={styles.symbol}>{segment.text}</span> : segment.text;
    return segment.strong ? <b key={index}>{content}</b> : <span key={index}>{content}</span>;
  })}</p>;
}

export function CardArt({ card }: { card: PitchPerfectPublicCard }) {
  // The fallback shows only without a URL or after a failed load, never behind art that is still loading.
  return <div className={styles.cardArt} data-missing={!card.art}>
    <span>Artwork unavailable</span>
    {/* eslint-disable-next-line @next/next/no-img-element -- external card art, as in the other card games */}
    {card.art && <img src={card.art} alt={`Artwork: ${cardName(card)}`} loading="lazy" onError={(event) => { event.currentTarget.hidden = true; event.currentTarget.parentElement?.setAttribute("data-missing", "true"); }} />}
  </div>;
}

export function CardView({ card, wide = false, note }: { card: PitchPerfectPublicCard; wide?: boolean; note?: string }) {
  const typeLine = [...card.classes, ...card.talents, ...card.types].join(" ") + (card.subtypes.length ? ` – ${card.subtypes.join(" ")}` : "");
  return <article className={styles.card} data-wide={wide} data-card-id={card.id}>
    <CardArt card={card} />
    <div className={styles.cardBody}>
      <strong>{cardName(card)}</strong>
      <div className={styles.cardMeta}>
        <span>{typeLine}</span>
        {card.cost !== null && <span>Cost {card.cost}</span>}
        <Pitch pitch={card.pitch} />
        {card.power !== null && <span>Power {card.power}</span>}
        {note && <span>{note}</span>}
      </div>
      <CardText text={card.text} />
    </div>
  </article>;
}

/** A face-down deck position: the server sent no identity, so there is nothing else to show. */
export function CardBack({ position }: { position: number }) {
  return <div className={styles.back} data-face-down="true">
    <strong>Face down</strong>
    <small>Deck position {position}</small>
  </div>;
}
