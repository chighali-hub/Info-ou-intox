/**
 * Carte d'indice façon fiche d'archive, qui se retourne à son apparition.
 * En mots simples : côté (contre / en faveur de l'information), nom du critère,
 * importance en étoiles, une seule phrase d'explication et l'extrait s'il existe.
 *
 * Props :
 *  - criterion : critère renvoyé par l'API (id, weight, side, finding, excerpt…)
 *  - index     : rang d'apparition (décale l'animation)
 *  - badge     : "found" | "missed" | "false" | "expert" | null (comparaison avec l'enquêteur)
 */
import { CRITERIA_INFO, SIDE_LABELS, containsArabic, importanceOf } from "../lib/constants";
import s from "../styles/CartePiece.module.css";

const BADGES = {
  found: { text: "Repéré par vous ✓", tone: "found" },
  missed: { text: "Manqué", tone: "missed" },
  false: { text: "Désigné par vous, non retenu", tone: "false" },
  expert: { text: "Relevé par l'expert", tone: "expert" },
};

const capitalize = (str) => (str ? str.charAt(0).toUpperCase() + str.slice(1) : "");

/** Une seule phrase d'explication. */
const firstSentence = (str) => (str ?? "").match(/^.*?[.!?…](?=\s+\p{Lu})/u)?.[0] ?? str ?? "";

export default function CartePiece({ criterion: c, index = 0, badge = null }) {
  const short = CRITERIA_INFO[c.id]?.short ?? c.short;
  const title =
    c.side === "charge" ? capitalize(c.chargeName) : c.side === "decharge" ? capitalize(c.dechargeName) : short;
  const importance = importanceOf(c.weight);
  const sideLabel = SIDE_LABELS[c.side] ?? SIDE_LABELS.neutre;
  const b = badge ? BADGES[badge] : null;

  return (
    <li className={s.card} style={{ "--ioi-card-delay": `${index * 140}ms` }}>
      <div className={s.inner}>
        <article className={s.front} data-side={c.side} aria-label={`${title} : ${sideLabel.toLowerCase()}, ${importance.label}`}>
          <header className={s.head}>
            <span className={s.side}>{sideLabel}</span>
            <span className={s.ref}>
              {short}{" "}
              <span className={s.stars} role="img" aria-label={importance.label} title={capitalize(importance.label)}>
                {importance.stars}
              </span>
            </span>
          </header>

          <h3 className={s.title}>{title}</h3>

          <p className={s.finding}>{firstSentence(c.finding)}</p>

          {c.excerpt && (
            <blockquote className={s.excerpt}>
              <span aria-hidden="true">« </span>
              <bdi className={s.excerptText} data-arabic={containsArabic(c.excerpt) || undefined}>
                {c.excerpt}
              </bdi>
              <span aria-hidden="true"> »</span>
            </blockquote>
          )}

          {b && (
            <footer className={s.foot}>
              <span className={s.badge} data-tone={b.tone}>
                {b.text}
              </span>
            </footer>
          )}
        </article>
        <div className={s.back} aria-hidden="true">
          <span className={s.backLabel}>Pièce à conviction</span>
          <span className={s.backId}>{importance.stars}</span>
        </div>
      </div>
    </li>
  );
}
