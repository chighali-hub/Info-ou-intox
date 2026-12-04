/**
 * Tampon encreur (CONFIDENTIEL, verdicts…).
 * Légère rotation, double filet, texture d'encre et animation d'« impression ».
 *
 * Props :
 *  - text      : texte principal (majuscules)
 *  - subtitle  : ligne secondaire facultative
 *  - tone      : "red" | "green" | "amber" | "ink"
 *  - size      : "sm" | "md" | "lg"
 *  - rotate    : angle en degrés (défaut −6)
 *  - delay     : délai d'animation en ms
 *  - decorative: true si le texte est déjà annoncé ailleurs (aria-hidden)
 */
import s from "../styles/Tampon.module.css";

export default function Tampon({
  text,
  subtitle,
  tone = "red",
  size = "md",
  rotate = -6,
  delay = 0,
  decorative = false,
  className = "",
}) {
  return (
    <div
      className={`${s.stamp} ${className}`}
      data-tone={tone}
      data-size={size}
      style={{ "--ioi-stamp-rotate": `${rotate}deg`, "--ioi-stamp-delay": `${delay}ms` }}
      aria-hidden={decorative || undefined}
    >
      <span className={s.text}>{text}</span>
      {subtitle && <span className={s.subtitle}>{subtitle}</span>}
    </div>
  );
}
