/**
 * Bandeau d'information ou d'alerte.
 *  - tone "alert" : tentative de corruption (rouge, annoncé immédiatement) ;
 *  - tone "amber" : avertissement (mode règles seules…) ;
 *  - tone "info"  : note neutre.
 */
import s from "../styles/Bandeau.module.css";

export default function Bandeau({ tone = "info", icon, title, children }) {
  return (
    <div className={s.banner} data-tone={tone} role={tone === "alert" ? "alert" : "note"}>
      {icon && (
        <span className={s.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      <div className={s.body}>
        {title && <p className={s.title}>{title}</p>}
        {children && <div className={s.text}>{children}</div>}
      </div>
    </div>
  );
}
