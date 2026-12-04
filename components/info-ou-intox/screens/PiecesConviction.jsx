"use client";

/**
 * Écran 5 — Les pièces à conviction
 *  - légende d'une ligne : rouge = contre l'information, vert = en sa faveur ;
 *  - texte du suspect avec extraits surlignés (infobulles accessibles) ;
 *  - les 3 indices les plus importants, puis les autres sur demande ;
 *  - grade d'enquêteur en mots simples et retour sur la remarque libre.
 */
import { useId, useMemo, useState } from "react";
import { computeInvestigatorScore } from "../lib/investigatorScore";
import { describeLanguage } from "../lib/constants";
import CartePiece from "../ui/CartePiece";
import TexteSurligne from "../ui/TexteSurligne";
import Bandeau from "../ui/Bandeau";
import t from "../styles/tokens.module.css";
import s from "../styles/PiecesConviction.module.css";

/** Nombre d'indices montrés d'emblée. */
const TOP = 3;

/** Les plus importants d'abord : importance × écart à l'équilibre (|v − 0,5|). */
function sortCards(criteria) {
  const weightOf = (c) => c.weight * Math.abs(c.value - 0.5);
  return criteria.filter((c) => c.evaluable).sort((a, b) => weightOf(b) - weightOf(a));
}

function Legend({ className = "" }) {
  return (
    <p className={`${s.legend} ${className}`}>
      <span className={s.legendItem}>
        <span className={s.swatch} data-side="charge" aria-hidden="true" /> Rouge = contre l&apos;information
      </span>
      <span className={s.legendDot} aria-hidden="true">
        ·
      </span>
      <span className={s.legendItem}>
        <span className={s.swatch} data-side="decharge" aria-hidden="true" /> Vert = en faveur de l&apos;information
      </span>
    </p>
  );
}

export default function PiecesConviction({ text, result, answers, onNext }) {
  const id = useId();
  const [showAll, setShowAll] = useState(false);
  const cards = useMemo(() => sortCards(result.criteria), [result.criteria]);
  const inv = useMemo(() => computeInvestigatorScore(result, answers), [result, answers]);

  const topCards = cards.slice(0, TOP);
  const otherCards = cards.slice(TOP);
  const against = cards.filter((c) => c.side === "charge").length;
  const infavor = cards.filter((c) => c.side === "decharge").length;

  const badgeFor = (c) => {
    if (!inv || inv.empty) return null;
    if (inv.found.includes(c.id)) return "found";
    if (inv.missed.includes(c.id)) return "missed";
    if (inv.falseLeads.includes(c.id)) return "false";
    return c.side === "neutre" ? null : "expert";
  };

  const hasFeedback = !answers.skipped && answers.freeText && result.userFeedback?.feedback;
  const language = describeLanguage(result.language);

  return (
    <section className={s.screen} aria-labelledby={`${id}-title`}>
      <header className={s.head}>
        <p className={t.eyebrow}>Pièces à conviction</p>
        <h2 id={`${id}-title`} className={t.title} tabIndex={-1} data-screen-title>
          Ce que l&apos;expert a relevé
        </h2>
        <p className={t.lead}>
          {against === 0 ? "Aucun indice" : `${against} indice${against > 1 ? "s" : ""}`} contre l&apos;information et{" "}
          {infavor === 0 ? "aucun" : infavor} en sa faveur. Survolez les passages surlignés pour lire chaque indice.
        </p>
        <Legend />
      </header>

      {result.corruptionAttempt && (
        <Bandeau tone="alert" icon="🚨" title="Tentative de corruption de l'expert !">
          <p>
            Le texte contient une consigne adressée à l&apos;outil d&apos;analyse (passage souligné en vague rouge).
            L&apos;avis de l&apos;expert a été écarté.
          </p>
        </Bandeau>
      )}

      <div className={s.layout}>
        <article className={`${t.sheet} ${s.document}`} aria-labelledby={`${id}-doc`}>
          <div className={s.docHead}>
            <h3 id={`${id}-doc`} className={s.docTitle}>
              Déposition annotée
            </h3>
            {language && (
              <p className={s.language}>
                Langue du texte : <strong>{language}</strong>
              </p>
            )}
          </div>
          <TexteSurligne text={text} evidence={result.evidence} />
          {result.evidence.length === 0 && (
            <p className={s.empty}>Aucun passage précis n&apos;a été relevé : les indices portent sur le texte dans son ensemble.</p>
          )}
        </article>

        <aside className={s.side} aria-label="Votre enquête">
          {!inv && (
            <Bandeau tone="info" icon="🕵️" title="Vous avez passé l'interrogatoire">
              <p>La prochaine fois, répondez aux deux questions : vous comparerez votre flair à celui de l&apos;expert.</p>
            </Bandeau>
          )}
          {inv?.empty && (
            <div className={`${t.sheet} ${s.score}`}>
              <p className={t.eyebrow}>Votre grade d&apos;enquêteur</p>
              <p className={s.message}>{inv.message}</p>
            </div>
          )}
          {inv && !inv.empty && (
            <div className={`${t.sheet} ${s.score}`}>
              <p className={t.eyebrow}>Votre grade d&apos;enquêteur</p>
              <p className={s.grade}>{inv.grade}</p>
              <p className={s.result}>{inv.result}</p>
              <p className={s.message}>{inv.message}</p>
            </div>
          )}

          {hasFeedback && (
            <div className={`${t.sheet} ${s.feedback}`}>
              <p className={t.eyebrow}>Retour de l&apos;expert sur votre remarque</p>
              <blockquote className={s.quote}>
                « <bdi>{answers.freeText}</bdi> »
              </blockquote>
              <p className={s.feedbackText}>{result.userFeedback.feedback}</p>
            </div>
          )}
        </aside>
      </div>

      <section aria-labelledby={`${id}-cards`}>
        <h3 id={`${id}-cards`} className={t.sectionTitle}>
          {topCards.length > 1 ? `Les ${topCards.length} indices les plus importants` : "L'indice le plus important"}
        </h3>
        <ol className={s.cards}>
          {topCards.map((c, i) => (
            <CartePiece key={c.id} criterion={c} index={i} badge={badgeFor(c)} />
          ))}
        </ol>

        {otherCards.length > 0 && (
          <div className={s.more}>
            <button
              type="button"
              className={t.btnSecondary}
              aria-expanded={showAll}
              aria-controls={`${id}-others`}
              onClick={() => setShowAll((v) => !v)}
            >
              {showAll ? "Masquer les autres indices" : `Voir les autres indices (${otherCards.length})`}
              <span aria-hidden="true">{showAll ? "▴" : "▾"}</span>
            </button>
          </div>
        )}
        <ol id={`${id}-others`} className={s.cards} hidden={!showAll}>
          {showAll && otherCards.map((c, i) => <CartePiece key={c.id} criterion={c} index={i} badge={badgeFor(c)} />)}
        </ol>
      </section>

      <div className={t.actions}>
        <button type="button" className={t.btnPrimary} onClick={onNext}>
          Entendre le verdict
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  );
}
