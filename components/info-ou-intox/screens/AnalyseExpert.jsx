"use client";

/**
 * Écran 4 — L'expert analyse
 * Écran d'attente : les étapes se cochent une à une pendant l'unique
 * appel à /api/analyze (lancé par le composant racine).
 * En cas d'échec réseau : message clair + « Réessayer ».
 */
import { useEffect, useId, useState } from "react";
import { ANALYSIS_STEPS } from "../lib/constants";
import Bandeau from "../ui/Bandeau";
import t from "../styles/tokens.module.css";
import s from "../styles/AnalyseExpert.module.css";

const STEP_MS = 640;

export default function AnalyseExpert({ status, error, onRetry, onRestart }) {
  const id = useId();
  const [step, setStep] = useState(0);

  // Avance l'étape affichée ; la dernière reste « en cours » jusqu'à la réponse.
  useEffect(() => {
    if (status !== "loading") return undefined;
    const timer = setInterval(() => {
      setStep((prev) => Math.min(prev + 1, ANALYSIS_STEPS.length - 1));
    }, STEP_MS);
    return () => clearInterval(timer);
  }, [status]);

  const done = status === "done";
  const failed = status === "error";
  const current = done ? ANALYSIS_STEPS.length : step;
  const liveText = failed
    ? "L'analyse a échoué."
    : done
      ? "Analyse terminée. Ouverture des pièces à conviction."
      : ANALYSIS_STEPS[current];

  return (
    <section className={s.screen} aria-labelledby={`${id}-title`} aria-busy={!done && !failed}>
      <header className={s.head}>
        <p className={t.eyebrow}>Expertise en cours</p>
        <h2 id={`${id}-title`} className={t.title} tabIndex={-1} data-screen-title>
          L&apos;expert examine le dossier
        </h2>
        <p className={t.lead}>
          L&apos;expert (une IA) relève des indices dans le texte. Il ne juge pas : c&apos;est le juge — une formule
          mathématique transparente — qui pèsera ces indices et rendra le verdict.
        </p>
      </header>

      <div className={`${t.sheet} ${s.panel}`}>
        <div className={s.visual} aria-hidden="true" data-paused={failed || undefined}>
          <div className={s.page}>
            {Array.from({ length: 7 }, (_, i) => (
              <span key={i} className={s.line} style={{ width: `${[92, 78, 86, 64, 90, 72, 48][i]}%` }} />
            ))}
          </div>
          <svg className={s.loupe} viewBox="0 0 64 64" focusable="false">
            <circle cx="26" cy="26" r="17" fill="rgba(149,228,214,0.12)" stroke="currentColor" strokeWidth="5" />
            <path d="M39 39 L56 56" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
          </svg>
        </div>

        <ol className={s.steps}>
          {ANALYSIS_STEPS.map((label, i) => {
            const state = i < current ? "done" : i === current && !failed ? "active" : "todo";
            return (
              <li key={label} className={s.step} data-state={state}>
                <span className={s.box} aria-hidden="true">
                  {state === "done" ? "✓" : ""}
                </span>
                <span>{label}</span>
                <span className={t.srOnly}>
                  {state === "done" ? " — terminé" : state === "active" ? " — en cours" : " — en attente"}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <p className={t.srOnly} aria-live="polite">
        {liveText}
      </p>

      {failed && (
        <div className={s.error}>
          <Bandeau tone="alert" icon="⚠️" title="L'expert n'a pas pu rendre son rapport">
            <p>{error || "Une erreur inattendue est survenue."}</p>
          </Bandeau>
          <div className={t.actions}>
            <button type="button" className={t.btnPrimary} onClick={onRetry}>
              Réessayer
            </button>
            <button type="button" className={t.btnLink} onClick={onRestart}>
              Nouvelle enquête
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
