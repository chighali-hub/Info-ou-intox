"use client";

/**
 * Balance de la justice à deux plateaux (SVG dessiné à la main, animé en CSS).
 *  - plateau gauche  : « Trompeuse », 100 − score ;
 *  - plateau droit   : « Fiable », score ;
 *  - angle θ = 22° × (score − 50) / 50 : la balance penche du côté le plus lourd ;
 *  - « Preuves insuffisantes » : reste proche de l'horizontale et oscille doucement.
 */
import { useId } from "react";
import s from "../styles/Balance.module.css";

/** Pile de feuillets posée sur un plateau : plus le plateau pèse, plus la pile est haute. */
function Sheets({ count, tone }) {
  return Array.from({ length: count }, (_, i) => (
    <rect
      key={i}
      x={-30 + (i % 2 ? 3 : -2)}
      y={86 - i * 7}
      width="60"
      height="6"
      rx="1"
      className={s.sheet}
      data-tone={tone}
    />
  ));
}

function Pan({ percent, tone }) {
  const sheets = Math.max(0, Math.min(6, Math.round(percent / 17)));
  return (
    <g className={s.pan}>
      {/* chaînes */}
      <path d="M0 0 L-52 92 M0 0 L52 92 M0 0 L0 92" className={s.chain} />
      <circle cx="0" cy="0" r="5" className={s.hook} />
      <Sheets count={sheets} tone={tone} />
      {/* coupelle */}
      <path d="M-66 92 Q0 140 66 92 Z" className={s.bowl} data-tone={tone} />
      <text x="0" y="146" textAnchor="middle" className={s.percent} data-tone={tone}>
        {percent} %
      </text>
    </g>
  );
}

export default function Balance({ score, angle, uncertain = false }) {
  const titleId = useId();
  const descId = useId();
  const misleading = 100 - score;
  // En cas de doute, la balance reste presque horizontale.
  const shownAngle = uncertain ? Math.max(-4, Math.min(4, angle * 0.25)) : angle;
  const leaning =
    Math.abs(shownAngle) < 1 ? "reste presque à l'équilibre" : shownAngle < 0 ? "penche du côté « Trompeuse »" : "penche du côté « Fiable »";

  return (
    <figure className={s.figure}>
      <svg
        className={s.svg}
        viewBox="-10 0 440 300"
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
        data-uncertain={uncertain || undefined}
        style={{ "--ioi-angle": `${shownAngle}deg` }}
      >
        <title id={titleId}>Balance de la justice</title>
        <desc id={descId}>
          {`Plateau « Trompeuse » : ${misleading} %. Plateau « Fiable » : ${score} %. La balance ${leaning}.`}
        </desc>

        {/* Socle et colonne */}
        <ellipse cx="210" cy="284" rx="112" ry="8" className={s.shadow} />
        <path d="M150 282 L270 282 L254 262 L166 262 Z" className={s.base} />
        <rect x="203" y="74" width="14" height="190" rx="3" className={s.pillar} />
        <path d="M196 262 L224 262 L218 248 L202 248 Z" className={s.base} />

        {/* Fléau articulé autour du pivot (210, 70) */}
        <g transform="translate(210 70)">
          <g className={s.beam}>
            <rect x="-158" y="-5" width="316" height="10" rx="5" className={s.beamBar} />
            <circle cx="-150" cy="0" r="7" className={s.beamEnd} />
            <circle cx="150" cy="0" r="7" className={s.beamEnd} />
            <g transform="translate(-150 0)">
              <Pan percent={misleading} tone="red" />
            </g>
            <g transform="translate(150 0)">
              <Pan percent={score} tone="green" />
            </g>
          </g>
          <circle cx="0" cy="0" r="12" className={s.pivot} />
          <circle cx="0" cy="0" r="4" className={s.pivotDot} />
        </g>
      </svg>

      <figcaption className={s.legend}>
        <span className={s.legendItem} data-tone="red">
          <span className={s.legendSwatch} aria-hidden="true" />
          Trompeuse <strong>{misleading} %</strong>
        </span>
        <span className={s.legendItem} data-tone="green">
          Fiable <strong>{score} %</strong>
          <span className={s.legendSwatch} aria-hidden="true" />
        </span>
      </figcaption>
    </figure>
  );
}
