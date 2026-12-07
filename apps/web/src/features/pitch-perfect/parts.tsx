import { createContext, useContext, useState, type ReactNode } from "react";
import type { PitchPerfectPublicCard } from "@gac/shared/pitch-perfect";
import { cardName, pitchName, textSegments } from "./format";
import styles from "./pitch-perfect.module.css";

/** Pitch with its colour and its name, so it never depends on colour alone. */
export function Pitch({ pitch }: { pitch: number | null }) {
  if (pitch === null) return null;
  return <span className={styles.pitch} data-pitch={pitch}>Pitch {pitch} ({pitchName(pitch)})</span>;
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
  // The stripe repeats the Pitch chip for a known card; a face-down position (CardBack) never has one.
  return <article className={styles.card} data-wide={wide} data-card-id={card.id} data-pitch={card.pitch ?? "none"}>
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

type Preview = { card: PitchPerfectPublicCard; note?: string; side: "left" | "right" };
const PreviewContext = createContext<((preview: Preview | null) => void) | null>(null);

/**
 * Hover-to-enlarge for the board. One preview panel for the whole board, fixed to the side of the screen away from
 * the card, so it never covers the card itself and never leaves the viewport. It also opens on keyboard focus.
 */
export function PreviewProvider({ children }: { children: ReactNode }) {
  const [preview, setPreview] = useState<Preview | null>(null);
  return <PreviewContext.Provider value={setPreview}>
    {children}
    {preview && <div className={styles.preview} data-side={preview.side} role="tooltip" id="pitch-perfect-preview">
      <div className={styles.previewArt}><CardArt card={preview.card} /></div>
      <CardView card={preview.card} wide note={preview.note} />
    </div>}
  </PreviewContext.Provider>;
}

/** A card on the board: its artwork with its name and pitch written beneath, enlarged on hover or focus. */
export function BoardCard({ card, note, label }: { card: PitchPerfectPublicCard; note?: string; label?: string }) {
  const setPreview = useContext(PreviewContext);
  const show = (element: HTMLElement) => {
    const box = element.getBoundingClientRect();
    setPreview?.({ card, note, side: box.left + box.width / 2 > window.innerWidth / 2 ? "left" : "right" });
  };
  const hide = () => setPreview?.(null);
  const name = cardName(card);
  return <figure className={styles.boardCard} data-pitch={card.pitch ?? "none"} data-card-id={card.id} tabIndex={0}
    aria-label={[label, name, card.pitch !== null ? `Pitch ${card.pitch} (${pitchName(card.pitch)})` : "", note].filter(Boolean).join(". ")}
    onMouseEnter={(event) => show(event.currentTarget)} onMouseLeave={hide} onFocus={(event) => show(event.currentTarget)} onBlur={hide}
    aria-describedby="pitch-perfect-preview" onKeyDown={(event) => { if (event.key === "Escape") hide(); }}>
    <CardArt card={card} />
    <figcaption aria-hidden="true">
      <strong>{name}</strong>
      {card.pitch !== null && <Pitch pitch={card.pitch} />}
      {note && <small>{note}</small>}
    </figcaption>
  </figure>;
}

/** An empty playmat position, labelled like the printed mat. */
export function EmptySlot({ label }: { label: string }) {
  return <div className={styles.emptySlot}><span>{label}</span></div>;
}
