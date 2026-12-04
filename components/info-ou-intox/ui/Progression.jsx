/**
 * Indicateur de progression discret :
 * Dossier › Interrogatoire › Expertise › Pièces › Verdict
 */
import { PROGRESS_STEPS } from "../lib/constants";
import s from "../styles/Progression.module.css";

export default function Progression({ screen }) {
  const current = PROGRESS_STEPS.findIndex((step) => step.screens.includes(screen));

  return (
    <nav className={s.nav} aria-label="Progression de l'enquête">
      <ol className={s.list}>
        {PROGRESS_STEPS.map((step, i) => {
          const state = i < current ? "done" : i === current ? "current" : "todo";
          return (
            <li key={step.id} className={s.item} data-state={state} aria-current={state === "current" ? "step" : undefined}>
              <span className={s.index} aria-hidden="true">
                {state === "done" ? "✓" : String(i + 1).padStart(2, "0")}
              </span>
              <span className={s.label}>{step.label}</span>
              {state === "done" && <span className={s.srOnly}> (terminé)</span>}
              {i < PROGRESS_STEPS.length - 1 && (
                <span className={s.sep} aria-hidden="true">
                  ›
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
