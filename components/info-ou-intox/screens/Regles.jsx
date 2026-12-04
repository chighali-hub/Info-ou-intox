"use client";

/**
 * Écran 0 — Les règles de l'audience
 * Premier écran affiché à chaque arrivée sur le module, avant l'accueil.
 * Le même contenu est accessible à tout moment via « Revoir les règles ».
 * Le bouton de départ figure en haut de la page (visible sans défiler) et à la fin.
 */
import { useId } from "react";
import ReglesAudience from "../ui/ReglesAudience";
import Bandeau from "../ui/Bandeau";
import { SIGNATURE } from "../lib/constants";
import t from "../styles/tokens.module.css";
import s from "../styles/Regles.module.css";

export default function Regles({ onStart }) {
  const id = useId();

  return (
    <section className={s.screen} aria-labelledby={`${id}-title`}>
      <Bandeau tone="amber" icon="📜" title="Important : lisez ces règles avant de commencer." />

      <div className={`${t.sheet} ${s.sheet}`}>
        <ReglesAudience
          titleId={`${id}-title`}
          titleProps={{ tabIndex: -1, "data-screen-title": true }}
          heroAction={
            <div className={s.heroActions}>
              <button type="button" className={`${t.btnPrimary} ${s.cta}`} onClick={onStart}>
                Commencez à présenter votre information
                <span aria-hidden="true">→</span>
              </button>
              <p className={s.heroHint}>Ou prenez deux minutes pour lire les règles ci-dessous.</p>
            </div>
          }
        />

        <footer className={s.closing}>
          <blockquote className={s.signature}>
            <p>{SIGNATURE}</p>
          </blockquote>
          <button type="button" className={`${t.btnPrimary} ${s.cta}`} onClick={onStart}>
            Commencez à présenter votre information
            <span aria-hidden="true">→</span>
          </button>
        </footer>
      </div>
    </section>
  );
}
