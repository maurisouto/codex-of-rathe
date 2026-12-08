import { createContext, useContext, useEffect, useId, useLayoutEffect, useMemo, useReducer, useRef, type ReactNode } from "react";
import type { PitchPerfectPublicCard } from "@gac/shared/pitch-perfect";
import { cardName, pitchName, textSegments } from "./format";
import type { Mark } from "./select";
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

type Box = { left: number; top: number; right: number; bottom: number };
export type PreviewTarget = { key: string; card: PitchPerfectPublicCard; note?: string; anchor: Box };
export type PreviewSource = "card" | "preview" | "focus";
export type PreviewState = { target: PreviewTarget | null; sources: PreviewSource[] };
export type PreviewEvent =
  | { type: "enter"; source: "card" | "focus"; target: PreviewTarget }
  | { type: "enter"; source: "preview" }
  | { type: "leave"; source: PreviewSource; key?: string }
  | { type: "dismiss" };

const CLOSED: PreviewState = { target: null, sources: [] };
/** How long a pointer may be between the card and its preview (or back) before the preview closes. */
export const PREVIEW_GRACE_MS = 200;

/**
 * Whether the enlarged card is open, from one place (WCAG 1.4.13): it stays open while the pointer is on the card or
 * on the preview, or the card has keyboard focus, and closes when none of those holds or on Escape (dismiss).
 * A leave carries the card's key, so a late leave from one card never closes another card's preview.
 */
export function previewReducer(state: PreviewState, event: PreviewEvent): PreviewState {
  switch (event.type) {
    case "enter":
      if (event.source === "preview") return state.target && !state.sources.includes("preview") ? { ...state, sources: [...state.sources, "preview"] } : state;
      if (state.target?.key === event.target.key) return { target: event.target, sources: state.sources.includes(event.source) ? state.sources : [...state.sources, event.source] };
      return { target: event.target, sources: [event.source] };
    case "leave": {
      if (!state.target || (event.key !== undefined && event.key !== state.target.key)) return state;
      const sources = state.sources.filter((source) => source !== event.source);
      return sources.length ? { ...state, sources } : CLOSED;
    }
    case "dismiss":
      return CLOSED;
  }
}

/**
 * Escape closes the preview wherever focus is (the listener is on the document while the preview is open). It marks
 * the key as used, so the same press does not also cancel a selected action: that takes a second Escape.
 */
export const dismissOnEscape = (dismiss: () => void) => (event: Pick<KeyboardEvent, "key" | "preventDefault">) => {
  if (event.key !== "Escape") return;
  event.preventDefault();
  dismiss();
};

export type PreviewController = {
  enter: (source: "card" | "focus", target: PreviewTarget) => void;
  leave: (source: PreviewSource, key: string) => void;
  enterPreview: () => void;
  /** Tells the controller which card's preview is open (after each render), for hover intent. */
  sync: (openKey: string | null) => void;
  /** Closes the preview and drops every pending timer, so nothing scheduled before can reopen or touch it. */
  dismiss: () => void;
  dispose: () => void;
};

/**
 * The timing around the reducer: a grace period for pointer leaves, and hover intent between cards. With a preview
 * open, the pointer crossing another card on its way to the preview (a fanned hand is contiguous) only takes over
 * after it rests there; reaching the preview or leaving that card cancels the switch.
 */
export function createPreviewController(dispatch: (event: PreviewEvent) => void): PreviewController {
  const timers: Partial<Record<PreviewSource | "switch", ReturnType<typeof setTimeout>>> = {};
  let switching: string | null = null, open: string | null = null;
  const cancel = (source: PreviewSource | "switch") => {
    clearTimeout(timers[source]); delete timers[source];
    if (source === "switch") switching = null;
  };
  const cancelAll = () => (Object.keys(timers) as (PreviewSource | "switch")[]).forEach(cancel);
  return {
    enter: (source, target) => {
      if (source === "card" && open !== null && open !== target.key) {
        cancel("switch");
        switching = target.key;
        // The open card's pending leave stays scheduled: it still closes the preview if the pointer goes nowhere.
        timers.switch = setTimeout(() => { cancel("switch"); dispatch({ type: "enter", source, target }); }, PREVIEW_GRACE_MS);
        return;
      }
      cancel(source);
      cancel("switch");
      dispatch({ type: "enter", source, target });
    },
    // The pointer gets a moment to cross from the card to the preview; focus leaves at once.
    leave: (source, key) => {
      if (source === "card" && switching === key) { cancel("switch"); return; }
      cancel(source);
      if (source === "focus") dispatch({ type: "leave", source, key });
      else timers[source] = setTimeout(() => { delete timers[source]; dispatch({ type: "leave", source, key }); }, PREVIEW_GRACE_MS);
    },
    enterPreview: () => { cancel("preview"); cancel("switch"); dispatch({ type: "enter", source: "preview" }); },
    sync: (openKey) => { open = openKey; },
    dismiss: () => { cancelAll(); dispatch({ type: "dismiss" }); },
    dispose: cancelAll,
  };
}

/**
 * Beside the card, on the side with more room, so the pointer can travel straight from the card onto it; never over
 * the card and never outside the viewport.
 */
export function placePreview(anchor: Box, viewport: { width: number; height: number }, height: number, gap = 8, margin = 12) {
  const right = viewport.width - anchor.right - gap - margin, left = anchor.left - gap - margin;
  const side = right >= left ? "right" : "left";
  const width = Math.min(620, Math.max(side === "right" ? right : left, 0));
  const top = Math.max(margin, Math.min((anchor.top + anchor.bottom) / 2 - height / 2, viewport.height - height - margin));
  return { side, width, left: side === "right" ? anchor.right + gap : anchor.left - gap - width, top } as const;
}

const PreviewContext = createContext<PreviewController | null>(null);

/** Hover-to-enlarge for the board: one preview panel, opened by hover or focus on any board card. */
export function PreviewProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(previewReducer, CLOSED);
  const panel = useRef<HTMLDivElement>(null);
  const controller = useMemo(() => createPreviewController(dispatch), []);
  useEffect(() => controller.sync(state.target?.key ?? null), [controller, state.target]);
  const target = state.target;
  useEffect(() => {
    if (!target) return;
    const onKey = dismissOnEscape(controller.dismiss);
    // Capture runs before the selection's own Escape listener on the document.
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [target, controller]);
  useEffect(() => controller.dispose, [controller]);
  useLayoutEffect(() => {
    const element = panel.current;
    // Under 900 px the stylesheet docks the preview as a bottom sheet instead.
    if (!element || !target || window.innerWidth < 900) return;
    const viewport = { width: window.innerWidth, height: window.innerHeight };
    element.style.width = `${placePreview(target.anchor, viewport, 0).width}px`;
    const place = placePreview(target.anchor, viewport, element.offsetHeight);
    Object.assign(element.style, { left: `${place.left}px`, top: `${place.top}px` });
    element.dataset.side = place.side;
  }, [target]);
  const key = target?.key ?? "";
  return <PreviewContext.Provider value={controller}>
    {children}
    {target && <div ref={panel} className={styles.preview} role="tooltip" id="pitch-perfect-preview"
      onMouseEnter={controller.enterPreview} onMouseLeave={() => controller.leave("preview", key)}>
      <div className={styles.previewArt}><CardArt card={target.card} /></div>
      <CardView card={target.card} wide note={target.note} />
    </div>}
  </PreviewContext.Provider>;
}

/** What a marked card says in words, so a mark never depends on its colour. */
export const MARK_LABELS: Record<Mark | "pitched", string> = { legal: "Playable", pay: "Can pay", selected: "Selected", pitched: "Pitched, not sent yet" };

/** A board card's part in direct play: its object key, its mark and what activating it does. */
export type Interaction = { object: string; mark?: Mark | "pitched"; onActivate?: () => void };

/**
 * A card on the board: its artwork with its name and pitch written beneath, enlarged on hover or focus. A marked card
 * says so in its caption; one that can be activated is a button (click, Enter or Space). A compact card (graveyard,
 * banished, combat chain, equipment) is its artwork alone, with no caption: its name, pitch and note are in its
 * accessible name and in the enlarged card, and a mark is still written beside it.
 */
export function BoardCard({ card, note, label, interaction, compact = false }: {
  card: PitchPerfectPublicCard; note?: string; label?: string; interaction?: Interaction; compact?: boolean;
}) {
  const preview = useContext(PreviewContext);
  const key = useId();
  const enter = (source: "card" | "focus", element: HTMLElement) => {
    const { left, top, right, bottom } = element.getBoundingClientRect();
    preview?.enter(source, { key, card, note, anchor: { left, top, right, bottom } });
  };
  const name = cardName(card);
  const mark = interaction?.mark;
  // Acting on a card closes its enlarged view, so the marks it changes (and the cards it covered) are in sight.
  const activate = interaction?.onActivate && (() => { preview?.dismiss(); interaction.onActivate!(); });
  const chip = mark && <span className={styles.markChip} data-chip={mark}>{MARK_LABELS[mark]}</span>;
  return <figure className={styles.boardCard} data-pitch={card.pitch ?? "none"} data-card-id={card.id} data-compact={compact || undefined} tabIndex={0}
    data-object={interaction?.object} data-mark={mark} role={activate ? "button" : undefined}
    aria-label={[label, name, card.pitch !== null ? `Pitch ${card.pitch} (${pitchName(card.pitch)})` : "", note, mark && MARK_LABELS[mark]].filter(Boolean).join(". ")}
    aria-describedby="pitch-perfect-preview"
    onClick={activate}
    onKeyDown={activate && ((event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      activate();
    })}
    onMouseEnter={(event) => enter("card", event.currentTarget)} onMouseLeave={() => preview?.leave("card", key)}
    // Keyboard focus opens the preview; the focus a mouse click gives does not, or it would stay open over the board.
    onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) enter("focus", event.currentTarget); }} onBlur={() => preview?.leave("focus", key)}>
    <CardArt card={card} />
    {compact ? chip && <span className={styles.compactMark} aria-hidden="true">{chip}</span> : <figcaption aria-hidden="true">
      <strong>{name}</strong>
      {card.pitch !== null && <Pitch pitch={card.pitch} />}
      {note && <small>{note}</small>}
      {chip}
    </figcaption>}
  </figure>;
}

/** An empty playmat position, labelled like the printed mat; a compact one is a short labelled strip. */
export function EmptySlot({ label, compact = false }: { label: string; compact?: boolean }) {
  return <div className={styles.emptySlot} data-compact={compact || undefined}><span>{label}</span></div>;
}
