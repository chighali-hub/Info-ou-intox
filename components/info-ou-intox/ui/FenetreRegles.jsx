"use client";

/**
 * Fenêtre modale « Revoir les règles », ouverte depuis l'en-tête du module à
 * n'importe quelle étape, SANS perdre la progression de l'enquête (le module
 * reste monté derrière la fenêtre).
 *
 * Accessibilité :
 *  - <dialog> natif ouvert avec showModal() : le reste de la page devient inerte ;
 *  - focus piégé dans la fenêtre (Tab / Maj+Tab bouclent sur ses éléments) ;
 *  - fermeture par Échap ou par les boutons « Fermer » ;
 *  - à la fermeture, le focus revient sur le bouton qui a ouvert la fenêtre.
 */
import { useEffect, useId, useRef } from "react";
import ReglesAudience from "./ReglesAudience";
import t from "../styles/tokens.module.css";
import s from "../styles/FenetreRegles.module.css";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function FenetreRegles({ open, onClose, returnFocusRef }) {
  const id = useId();
  const dialogRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      dialog.scrollTop = 0;
      closeRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  /* Retour du focus sur le bouton d'ouverture, quelle que soit la façon de fermer. */
  const handleClose = () => {
    if (open) onClose();
    returnFocusRef?.current?.focus();
  };

  /* Échap : on passe par l'état React (la fenêtre se ferme via l'effet). */
  const handleCancel = (e) => {
    e.preventDefault();
    onClose();
  };

  /* Piège à focus : Tab et Maj+Tab restent dans la fenêtre. */
  const handleKeyDown = (e) => {
    if (e.key !== "Tab") return;
    const items = [...dialogRef.current.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (items.length === 0) return;
    const first = items[0];
    const last = items.at(-1);
    if (e.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  /* Clic sur le fond (hors de la feuille) : ferme aussi la fenêtre. */
  const handleClick = (e) => {
    if (e.target === dialogRef.current) onClose();
  };

  return (
    // Le <dialog> gère lui-même Échap (événement « cancel ») ; le clic sur le fond est un raccourci
    // souris, l'équivalent clavier étant Échap et les boutons « Fermer ».
    <dialog
      ref={dialogRef}
      className={s.dialog}
      aria-labelledby={`${id}-title`}
      onClose={handleClose}
      onCancel={handleCancel}
      onKeyDown={handleKeyDown}
      onClick={handleClick}
    >
      <div className={s.frame}>
        <div className={s.bar}>
          <p className={s.barTitle} aria-hidden="true">
            <span aria-hidden="true">📜</span> Les règles de l&apos;audience
          </p>
          <button ref={closeRef} type="button" className={t.btnSecondary} onClick={onClose}>
            Fermer <span aria-hidden="true">✕</span>
          </button>
        </div>

        <div className={s.body}>{open && <ReglesAudience titleId={`${id}-title`} />}</div>

        <div className={s.foot}>
          <p className={s.footNote}>Votre enquête en cours est conservée.</p>
          <button type="button" className={t.btnPrimary} onClick={onClose}>
            Fermer et reprendre l&apos;enquête
          </button>
        </div>
      </div>
    </dialog>
  );
}
