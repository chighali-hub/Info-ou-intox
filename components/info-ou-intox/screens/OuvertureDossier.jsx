/**
 * Écran 2 — Ouverture du dossier
 * Animation d'ouverture : un dossier fermé apparaît, sa couverture bascule vers l'avant,
 * la feuille de la déposition sort du dossier, puis le contenu du dossier s'affiche
 * (sceau « CONFIDENTIEL », mentions de l'affaire, déposition du suspect).
 * L'animation est purement décorative (aria-hidden) et désactivée si l'utilisateur
 * préfère réduire les animations.
 */
import { useId } from "react";
import Tampon from "../ui/Tampon";
import { containsArabic } from "../lib/constants";
import t from "../styles/tokens.module.css";
import s from "../styles/OuvertureDossier.module.css";

export default function OuvertureDossier({ caseInfo, onStart, onBack }) {
  const titleId = useId();
  if (!caseInfo) return null;

  return (
    <section className={s.screen} aria-labelledby={titleId}>
      <div className={s.desk}>
        <div className={s.folder}>
          <span className={s.tab} aria-hidden="true">
            Affaire n° {caseInfo.number}
          </span>

          <article className={s.document}>
            <div className={s.stampSlot}>
              <Tampon text="Confidentiel" tone="red" size="md" rotate={8} delay={2350} decorative />
            </div>

            <header className={s.docHead}>
              <p className={t.eyebrow}>Parquet des fausses nouvelles · Pièce n° 1</p>
              <h2 id={titleId} className={`${t.title} ${s.docTitle}`} tabIndex={-1} data-screen-title>
                Affaire n° {caseInfo.number}
              </h2>
              <dl className={s.meta}>
                <div>
                  <dt>Date d&apos;ouverture</dt>
                  <dd>{caseInfo.date}</dd>
                </div>
                <div>
                  <dt>Suspect</dt>
                  <dd>Information transmise par l&apos;utilisateur</dd>
                </div>
                <div>
                  <dt>Chef d&apos;accusation</dt>
                  <dd>Diffusion d&apos;une information trompeuse ?</dd>
                </div>
              </dl>
            </header>

            <div className={s.statement}>
              <p className={s.statementLabel}>Déposition du suspect</p>
              <p className={s.typed} dir="auto" data-arabic={containsArabic(caseInfo.text) || undefined}>
                {caseInfo.text}
              </p>
            </div>
          </article>

          <div className={s.opening} aria-hidden="true">
            <div className={s.scene}>
              <div className={s.fBack}>
                <span className={s.fTab}>N° {caseInfo.number}</span>
              </div>
              <div className={s.fPaper}>
                <span className={s.fPaperTitle}>Déposition du suspect</span>
                <span className={s.fLine} />
                <span className={s.fLine} />
                <span className={s.fLine} />
                <span className={s.fLine} />
              </div>
              <div className={s.fFront}>
                <div className={s.fOuter}>
                  <span className={s.fLabel}>Dossier d&apos;enquête</span>
                  <span className={s.fNumber}>Affaire n° {caseInfo.number}</span>
                  <span className={s.fSeal}>Confidentiel</span>
                </div>
                <div className={s.fInner} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={t.actions}>
        <button type="button" className={t.btnPrimary} onClick={onStart}>
          Commencer l&apos;interrogatoire
          <span aria-hidden="true">→</span>
        </button>
        <button type="button" className={t.btnLink} onClick={onBack}>
          <span aria-hidden="true">←</span> Modifier le texte
        </button>
      </div>
    </section>
  );
}
