"use client";

/**
 * Le texte du suspect, avec les extraits surlignés façon marqueur :
 * rouge = contre l'information, vert = en faveur de l'information.
 * Chaque extrait est focalisable au clavier et décrit par une infobulle
 * (affichée au survol ET au focus, fermée avec Échap).
 */
import { useId } from "react";
import { CRITERIA_INFO, SIDE_LABELS, containsArabic, importanceOf } from "../lib/constants";
import s from "../styles/TexteSurligne.module.css";

/** Découpe le texte en segments (texte brut / extrait surligné) sans chevauchement. */
function buildSegments(text, evidence) {
  const sorted = [...(evidence ?? [])]
    .filter((e) => e.start >= 0 && e.end <= text.length && e.end > e.start)
    .sort((a, b) => a.start - b.start);
  const segments = [];
  let cursor = 0;
  for (const e of sorted) {
    if (e.start < cursor) continue; // sécurité : on ignore un éventuel chevauchement
    if (e.start > cursor) segments.push({ type: "text", value: text.slice(cursor, e.start), key: `t${cursor}` });
    segments.push({ type: "mark", value: text.slice(e.start, e.end), evidence: e, key: `m${e.start}-${e.end}` });
    cursor = e.end;
  }
  if (cursor < text.length) segments.push({ type: "text", value: text.slice(cursor), key: `t${cursor}` });
  return segments;
}

export default function TexteSurligne({ text, evidence, interactive = true }) {
  const baseId = useId();
  const segments = buildSegments(text, interactive ? evidence : []);

  return (
    <p className={s.text} dir="auto" data-arabic={containsArabic(text) || undefined}>
      {segments.map((seg) => {
        if (seg.type === "text") return <span key={seg.key}>{seg.value}</span>;
        const e = seg.evidence;
        const tipId = `${baseId}-${seg.key}`;
        const sideLabel = SIDE_LABELS[e.side] ?? SIDE_LABELS.neutre;
        const importance = CRITERIA_INFO[e.criterion] ? importanceOf(CRITERIA_INFO[e.criterion].weight) : null;
        return (
          <span key={seg.key} className={s.wrap}>
            <mark
              className={s.mark}
              data-side={e.side}
              data-injection={e.criterion === "INJECTION" || undefined}
              tabIndex={0}
              aria-describedby={tipId}
              onKeyDown={(ev) => {
                if (ev.key === "Escape") ev.currentTarget.blur();
              }}
            >
              {seg.value}
            </mark>
            <span role="tooltip" id={tipId} className={s.tip} data-side={e.side} dir="ltr" lang="fr">
              <span className={s.tipHead}>
                <span className={s.tipSide}>{sideLabel}</span>
                <span className={s.tipCrit}>
                  {importance ? (
                    <>
                      {CRITERIA_INFO[e.criterion].short}{" "}
                      <span role="img" aria-label={importance.label}>
                        {importance.stars}
                      </span>
                    </>
                  ) : (
                    "Alerte"
                  )}
                </span>
              </span>
              <strong className={s.tipLabel}>{e.label}</strong>
              <span className={s.tipText}>{e.explanation}</span>
            </span>
          </span>
        );
      })}
    </p>
  );
}
