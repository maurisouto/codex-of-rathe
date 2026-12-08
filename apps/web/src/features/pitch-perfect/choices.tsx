"use client";

import { useEffect, useId, useRef, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import type { Question } from "./select";
import styles from "./pitch-perfect.module.css";

type Props = {
  title: string; question: Question; step: number; onAnswer: (value: string) => void; onBack?: () => void; onCancel: () => void; disabled: boolean;
};

/**
 * The choices dialog (play-screen Stage C): the selected decision is paid for, and the legal variants left differ in
 * something else. One question at a time, one option per distinct value; nothing is sent until one variant is left.
 * Cancel (or Escape, handled with the selection) clears the selection; Back withdraws the last answer.
 */
export function ChoicesDialog(props: Props) {
  if (typeof document === "undefined") return null;
  return createPortal(<div className={styles.choicesBackdrop} role="presentation"><Choices {...props} /></div>, document.body);
}

/** The dialog itself, rendered into the portal (and on its own in tests, which have no DOM). */
export function Choices({ title, question, step, onAnswer, onBack, onCancel, disabled }: Props) {
  const titleId = useId();
  const promptId = useId();
  const dialog = useRef<HTMLDivElement>(null);

  // Each new question starts on its first option, so keyboard play continues inside the dialog.
  useEffect(() => {
    dialog.current?.querySelector<HTMLElement>("[data-option]")?.focus();
  }, [question]);

  // Focus stays in the dialog while it is open (aria-modal): Tab and Shift+Tab wrap around its buttons.
  const trap = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !dialog.current) return;
    const buttons = [...dialog.current.querySelectorAll<HTMLElement>("button")];
    const first = buttons[0], last = buttons.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  };

  return <div ref={dialog} className={`${styles.root} ${styles.choices}`} role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={promptId}
    id="pitch-perfect-choices" onKeyDown={trap}>
    <p className={styles.eyebrow}>{step > 1 ? `Choice ${step}` : "Choose how"}</p>
    <h2 id={titleId}>{title}</h2>
    <p id={promptId} className={styles.choicesPrompt}>{question.prompt}</p>
    <ul className={styles.groups}>{question.options.map((option) =>
      <li key={option.value}>
        <button type="button" className={styles.actionButton} data-option={option.value} data-field={question.field}
          data-actions={JSON.stringify(option.actions)} data-action={option.actions.length === 1 ? JSON.stringify(option.actions[0]) : undefined}
          aria-disabled={disabled} onClick={() => !disabled && onAnswer(option.value)}>
          <span>{option.label}</span>
        </button>
      </li>)}</ul>
    <div className={styles.actions}>
      {onBack && <button type="button" className={styles.toggle} aria-disabled={disabled} onClick={() => !disabled && onBack()}>Back</button>}
      <button type="button" id="pitch-perfect-choices-cancel" className={styles.toggle} aria-disabled={disabled} onClick={() => !disabled && onCancel()}>Cancel</button>
    </div>
  </div>;
}
