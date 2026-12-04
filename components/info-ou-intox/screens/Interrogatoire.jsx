"use client";

/**
 * Écran 3 — L'interrogatoire (2 questions au maximum)
 * Q1 : pronostic. Q2 : indices repérés (à charge, ou à décharge si
 * l'enquêteur juge l'information fiable) + texte libre.
 */
import { useId, useState } from "react";
import { DOUBT_OPTIONS, FREE_TEXT_MAX, PROGNOSIS_OPTIONS, TRUST_OPTIONS } from "../lib/constants";
import t from "../styles/tokens.module.css";
import s from "../styles/Interrogatoire.module.css";

export default function Interrogatoire({ caseNumber, onSubmit, onSkip }) {
  const id = useId();
  const [prognosis, setPrognosis] = useState(null);
  const [selected, setSelected] = useState([]);
  const [freeText, setFreeText] = useState("");

  const trust = prognosis === "trust";
  const options = trust ? TRUST_OPTIONS : DOUBT_OPTIONS;

  const choosePrognosis = (value) => {
    // Les cases n'ont pas le même sens à charge et à décharge : on les remet à zéro.
    if ((value === "trust") !== trust) setSelected([]);
    setPrognosis(value);
  };

  const toggle = (criterion) => {
    setSelected((prev) => (prev.includes(criterion) ? prev.filter((x) => x !== criterion) : [...prev, criterion]));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!prognosis) return;
    onSubmit({ prognosis, selected, freeText: freeText.trim() });
  };

  return (
    <section aria-labelledby={`${id}-title`}>
      <header className={s.head}>
        <p className={t.eyebrow}>Interrogatoire · Affaire n° {caseNumber}</p>
        <h2 id={`${id}-title`} className={t.title} tabIndex={-1} data-screen-title>
          À vous d&apos;interroger le suspect
        </h2>
        <p className={t.lead}>
          Deux questions, pas plus. Vos réponses ne changent pas le verdict : elles permettent de comparer votre flair
          à celui de l&apos;expert.
        </p>
      </header>

      <form className={s.form} onSubmit={handleSubmit}>
        <fieldset className={`${t.sheet} ${s.question}`}>
          <legend className={s.legend}>
            <span className={s.qNumber}>Question 1</span>
            Soupçonnez-vous cette information&nbsp;?
          </legend>
          <div className={s.choices}>
            {PROGNOSIS_OPTIONS.map((opt) => (
              <label key={opt.id} className={s.choice} data-checked={prognosis === opt.id || undefined}>
                <input
                  type="radio"
                  name={`${id}-prognosis`}
                  value={opt.id}
                  checked={prognosis === opt.id}
                  onChange={() => choosePrognosis(opt.id)}
                  className={s.radio}
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {prognosis && (
          <fieldset className={`${t.sheet} ${s.question} ${s.reveal}`}>
            <legend className={s.legend}>
              <span className={s.qNumber}>Question 2</span>
              {trust ? "Qu'est-ce qui vous rassure ?" : "Qu'est-ce qui éveille vos soupçons ?"}
              <span className={s.legendHint}>Plusieurs choix possibles</span>
            </legend>
            <div className={s.checks}>
              {options.map((opt) => (
                <label key={opt.id} className={s.check} data-checked={selected.includes(opt.id) || undefined}>
                  <input
                    type="checkbox"
                    checked={selected.includes(opt.id)}
                    onChange={() => toggle(opt.id)}
                    className={s.checkbox}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>

            <div className={s.free}>
              <label htmlFor={`${id}-free`} className={s.freeLabel}>
                Autre : dites-le avec vos propres mots <span className={s.optional}>(facultatif)</span>
              </label>
              <textarea
                id={`${id}-free`}
                className={s.freeInput}
                rows={3}
                dir="auto"
                maxLength={FREE_TEXT_MAX}
                value={freeText}
                onChange={(e) => setFreeText(e.target.value)}
                placeholder={
                  trust
                    ? "Ex. : l'article cite un organisme que je connais…"
                    : "Ex. : l'auteur est anonyme, ça me paraît scientifiquement impossible…"
                }
                aria-describedby={`${id}-free-count`}
              />
              <p id={`${id}-free-count`} className={s.freeCount}>
                <span className={t.mono}>
                  {freeText.length} / {FREE_TEXT_MAX}
                </span>{" "}
                caractères · l&apos;expert vous fera un retour sur votre remarque
              </p>
            </div>
          </fieldset>
        )}

        <div className={t.actions}>
          <button type="submit" className={t.btnPrimary} disabled={!prognosis} aria-describedby={!prognosis ? `${id}-hint` : undefined}>
            Transmettre le dossier à l&apos;expert
            <span aria-hidden="true">→</span>
          </button>
          <button type="button" className={t.btnLink} onClick={onSkip}>
            <span aria-hidden="true">⏭</span> Passer directement au verdict
          </button>
        </div>
        {!prognosis && (
          <p id={`${id}-hint`} className={s.hint}>
            Répondez d&apos;abord à la question 1 pour transmettre le dossier.
          </p>
        )}
      </form>
    </section>
  );
}
