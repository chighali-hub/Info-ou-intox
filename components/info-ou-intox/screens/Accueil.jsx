"use client";

/**
 * Écran 1 — Accueil (« Bureau des enquêtes »)
 * Saisie du texte (20 à 3000 caractères) et dossiers de démonstration.
 */
import { useId, useState } from "react";
import { DEMO_CASES } from "../lib/demoCases";
import { SIGNATURE, TEXT_MAX, TEXT_MIN } from "../lib/constants";
import t from "../styles/tokens.module.css";
import s from "../styles/Accueil.module.css";

const STEPS = [
  { n: "01", title: "Vous enquêtez", text: "Vous donnez votre intuition et les indices que vous repérez." },
  { n: "02", title: "L'expert relève", text: "Une IA relève des indices dans le texte. Elle ne juge pas." },
  { n: "03", title: "Le juge tranche", text: "Des règles fixes pèsent les indices sur une balance et rendent le verdict." },
];

export default function Accueil({ draft, onDraftChange, onOpen }) {
  const fieldId = useId();
  const counterId = useId();
  const errorId = useId();
  const [error, setError] = useState("");

  const length = draft.trim().length;
  const tooLong = length > TEXT_MAX;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (length < TEXT_MIN) {
      setError(
        length === 0
          ? "Le dossier est vide : collez d'abord une information à analyser."
          : `Le texte est trop court : ${TEXT_MIN} caractères minimum (actuellement ${length}).`,
      );
      return;
    }
    if (tooLong) {
      setError(`Le texte est trop long : ${TEXT_MAX} caractères maximum (actuellement ${length}).`);
      return;
    }
    setError("");
    onOpen(draft);
  };

  const shownError = error || (tooLong ? `Le texte dépasse la limite de ${TEXT_MAX} caractères.` : "");

  return (
    <section className={s.screen} aria-labelledby={`${fieldId}-title`}>
      <div className={s.hero}>
        <div className={s.intro}>
          <p className={t.eyebrow}>Bureau des enquêtes</p>
          <h2 id={`${fieldId}-title`} className={`${t.title} ${s.heroTitle}`} tabIndex={-1} data-screen-title>
            Cette information est-elle <em className={s.accent}>digne de confiance</em>&nbsp;?
          </h2>
          <p className={t.lead}>
            Info ou intox ? Les maths et l&apos;IA à l&apos;épreuve. Soumettez un texte : nous relevons les
            indices, nous les pesons avec une méthode explicable, et nous vous montrons ce qui reste incertain.
          </p>
          <blockquote className={s.signature}>
            <p>{SIGNATURE}</p>
          </blockquote>
        </div>

        <ol className={s.steps} aria-label="Déroulement de l'enquête">
          {STEPS.map((step) => (
            <li key={step.n} className={s.step}>
              <span className={s.stepN} aria-hidden="true">
                {step.n}
              </span>
              <div>
                <p className={s.stepTitle}>{step.title}</p>
                <p className={s.stepText}>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <form className={`${t.sheet} ${s.form}`} onSubmit={handleSubmit} noValidate>
        <label htmlFor={fieldId} className={s.label}>
          <span className={s.labelN} aria-hidden="true">
            01
          </span>
          Collez ici l&apos;information que vous voulez soumettre à l&apos;enquête
        </label>
        <textarea
          id={fieldId}
          className={s.textarea}
          value={draft}
          onChange={(e) => {
            onDraftChange(e.target.value);
            if (error) setError("");
          }}
          rows={7}
          dir="auto"
          spellCheck
          placeholder="Ex. : « Selon un rapport publié hier par… »"
          aria-invalid={shownError ? true : undefined}
          aria-describedby={`${counterId}${shownError ? ` ${errorId}` : ""}`}
        />
        <div className={s.formFoot}>
          <p id={counterId} className={s.counter} data-over={tooLong || undefined}>
            <span className={t.mono}>
              {length} / {TEXT_MAX}
            </span>{" "}
            caractères <span className={s.counterHint}>(minimum {TEXT_MIN})</span>
          </p>
          <button type="submit" className={t.btnPrimary}>
            Ouvrir le dossier
            <span aria-hidden="true">→</span>
          </button>
        </div>
        {shownError && (
          <p id={errorId} className={s.error} role="alert">
            {shownError}
          </p>
        )}
      </form>

      <section className={s.demos} aria-labelledby={`${fieldId}-demos`}>
        <div className={s.demosHead}>
          <h3 id={`${fieldId}-demos`} className={t.sectionTitle}>
            Dossiers de démonstration
          </h3>
          <p className={s.demosHint}>
            Trois affaires prêtes à instruire : une information fiable, une information trompeuse et un cas difficile
            à vérifier. Cliquez pour ouvrir le dossier.
          </p>
        </div>
        <ul className={s.demoGrid}>
          {DEMO_CASES.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                className={s.demoCard}
                onClick={() => onOpen(c.text, c.id)}
                aria-label={`Ouvrir l'affaire n° ${c.id} : ${c.title}, ${c.kind.toLowerCase()} (${c.theme})`}
                aria-describedby={`${fieldId}-demo-${c.id}`}
              >
                <span className={s.demoTop}>
                  <span className={s.demoKind} data-tone={c.tone}>
                    <span className={s.demoKindDot} aria-hidden="true" />
                    {c.kind}
                  </span>
                  <span className={s.demoNumber}>Affaire n° {c.id}</span>
                </span>
                <span className={s.demoTitle}>{c.title}</span>
                <span className={s.demoTheme}>{c.theme}</span>
                <span id={`${fieldId}-demo-${c.id}`} className={s.demoExcerpt} lang={c.lang}>
                  « {c.text.length > 92 ? `${c.text.slice(0, 92).trimEnd()}…` : c.text} »
                </span>
                <span className={s.demoCta}>
                  Ouvrir le dossier
                  <span className={s.demoCtaIcon} aria-hidden="true">
                    →
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}
