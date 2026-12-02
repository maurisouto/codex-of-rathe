import type { CSSProperties } from "react";
import type { FutureSightCard, FutureSightCardIdentity } from "@gac/shared/future-sight";
import { pitchColor, pitchLabel } from "./format";
import styles from "./future-sight.module.css";

export function Wordmark({ className }: { className?: string }) {
  return <span className={`${styles.wordmark} ${className ?? ""}`}><span className={styles.future}>Future</span> <span className={styles.sight}>Sight</span></span>;
}

export function Pitch({ pitch }: { pitch: FutureSightCardIdentity["pitch"] }) {
  return <span className={styles.pitch} style={{ "--pitch": pitchColor(pitch) } as CSSProperties}>{pitchLabel(pitch)}</span>;
}

/** Card artwork with the shared missing-art fallback behind it. */
export function CardArt({ card, alt = "" }: { card: FutureSightCard; alt?: string }) {
  // The fallback shows only without a URL or after a failed load, never behind an image that is still loading.
  return <div className={styles.art} data-missing={!card.imageUrl}><span className={styles.artFallback}>Artwork unavailable</span>{card.imageUrl && <img src={card.imageUrl} alt={alt} onError={event => { event.currentTarget.hidden = true; event.currentTarget.parentElement?.setAttribute("data-missing", "true"); }} />}</div>;
}
