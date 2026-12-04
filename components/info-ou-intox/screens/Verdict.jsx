"use client";

/**
 * Écran 6 — Le verdict et la balance (en mots simples, sans formule)
 *  - balance à deux plateaux, tampon, score avec sa marge et une phrase de verdict ;
 *  - « Pourquoi ce verdict ? » (2 phrases), « Ce qu'il faudrait pour conclure » (2),
 *    « Ce qui reste incertain » (3), « Questions à vous poser » (2) ;
 *  - recherche de l'information ailleurs (lecture latérale) ;
 *  - « Comment le juge a calculé » : section repliable, FERMÉE par défaut, en lecture seule.
 *    C'est la SEULE partie de l'interface où apparaissent les codes C1…C9, les poids et
 *    les formules : le jury peut y vérifier et refaire le calcul à la main.
 */
import { useEffect, useId, useState } from "react";
import Balance from "../ui/Balance";
import Tampon from "../ui/Tampon";
import Bandeau from "../ui/Bandeau";
import { comparePrognosis } from "../lib/investigatorScore";
import { CRITERIA_INFO, SIGNATURE, VERDICTS } from "../lib/constants";
import t from "../styles/tokens.module.css";
import s from "../styles/Verdict.module.css";

/** Nombre au format français (virgule décimale). */
const fr = (x, digits = 2) =>
  x === null || x === undefined ? "—" : Number(x).toLocaleString("fr-FR", { maximumFractionDigits: digits });

/** Comment la valeur retenue a été obtenue (colonne « v retenu »). */
const FUSION_NOTES = {
  moyenne: "moyenne règles / IA",
  expert_retenu: "les règles n'ont rien trouvé, l'avis de l'expert est retenu",
  regles: "règles seules",
  ia: "expert IA seul",
  neutre_impose: "ni ponctuation ni majuscules : valeur neutre imposée",
};

/** Tableau et formules du juge, en lecture seule (aucun curseur). */
function CalculJuge({ result }) {
  const m = result.method;
  const aiUsed = result.meta.mode === "ia+regles";
  const overridden = result.criteria.filter((c) => c.fusion === "expert_retenu");
  return (
    <div className={s.calc}>
      <p className={s.calcIntro}>
        Le juge applique la même règle à toutes les informations : chaque critère reçoit une note entre 0 (suspect) et
        1 (rassurant), multipliée par son importance. La moyenne pondérée donne le score sur 100.
      </p>

      <p className={s.scrollHint} aria-hidden="true">
        ← Faites défiler le tableau horizontalement →
      </p>
      <div className={s.tableWrap} tabIndex={0} role="region" aria-label="Tableau des 9 critères (défilable horizontalement)">
        <table className={s.table}>
          <caption className={s.caption}>Les 9 critères pesés par le juge</caption>
          <thead>
            <tr>
              <th scope="col">Critère</th>
              <th scope="col">Constat</th>
              <th scope="col" className={s.num}>
                v règles
              </th>
              <th scope="col" className={s.num}>
                v IA
              </th>
              <th scope="col" className={s.num}>
                v retenu
              </th>
              <th scope="col" className={s.num}>
                w
              </th>
              <th scope="col" className={s.num}>
                w × v
              </th>
            </tr>
          </thead>
          <tbody>
            {result.criteria.map((c) => (
              <tr key={c.id} data-evaluable={c.evaluable || undefined} data-side={c.side}>
                <th scope="row">
                  {CRITERIA_INFO[c.id]?.short ?? c.short} <span className={s.critId}>{c.id}</span>
                </th>
                <td>{c.evaluable ? c.finding : <em>Non évaluable — {c.reason}</em>}</td>
                <td className={s.num}>{fr(c.valueRules)}</td>
                <td className={s.num}>{fr(c.valueAi)}</td>
                <td className={`${s.num} ${s.strong}`}>
                  {fr(c.value)}
                  {c.fusion && c.fusion !== "moyenne" && FUSION_NOTES[c.fusion] && c.evaluable && (
                    <span className={s.fusionNote} data-override={c.fusion === "expert_retenu" || undefined}>
                      {FUSION_NOTES[c.fusion]}
                    </span>
                  )}
                </td>
                <td className={s.num}>{c.weight}</td>
                <td className={`${s.num} ${s.strong}`}>{c.evaluable ? fr(c.contribution) : "—"}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colSpan={5}>
                Total (critères évaluables seulement)
              </th>
              <td className={`${s.num} ${s.strong}`}>Σw = {m.sumW}</td>
              <td className={`${s.num} ${s.strong}`}>Σw·v = {fr(m.sumWV)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className={s.tableLegend}>
        <strong>v</strong> = note du critère (0 à 1) · <strong>w</strong> = importance du critère ·{" "}
        <strong>v règles</strong> = note des règles automatiques · <strong>v IA</strong> = note de l&apos;expert IA ·{" "}
        <strong>v retenu</strong> = note finale utilisée par le juge (moyenne des deux, sauf exception signalée)
      </p>

      <div className={s.formulas}>
        <p className={s.formulaTitle}>Les formules, avec les valeurs de cette affaire</p>
        <ol className={s.formulaList}>
          <li>
            <span className={s.fLabel}>Score</span>
            <code>
              round(100 × Σw·v / Σw) = round(100 × {fr(m.sumWV)} / {m.sumW}) = <strong>{result.score}</strong>
            </code>
          </li>
          <li>
            <span className={s.fLabel}>Couverture</span>
            <code>
              Σw évaluables / {m.totalWeight} = {m.sumW} / {m.totalWeight} = {fr(m.coverage)}
            </code>
          </li>
          <li>
            <span className={s.fLabel}>Accord règles / IA</span>
            <code>1 − moyenne |v règles − v IA| = {fr(m.agreement)}</code>
          </li>
          <li>
            <span className={s.fLabel}>Confiance de l&apos;IA</span>
            <code>
              {aiUsed ? `moyenne des confiances de l'expert = ${fr(m.aiConfidence)}` : `${fr(m.aiConfidence)} (règles seules)`}
            </code>
          </li>
          <li>
            <span className={s.fLabel}>Confiance</span>
            <code>
              {fr(m.coverage)} × {fr(m.agreement)} × {fr(m.aiConfidence)} = <strong>{fr(result.confidence)}</strong> (
              {result.confidenceLabel})
            </code>
          </li>
          <li>
            <span className={s.fLabel}>Marge</span>
            <code>
              round(30 × (1 − {fr(result.confidence)})) = <strong>± {result.margin}</strong>
            </code>
          </li>
          <li>
            <span className={s.fLabel}>Verdict</span>
            <code>
              intervalle [{result.interval[0]} ; {result.interval[1]}] → coupable si score + marge &lt;{" "}
              {m.thresholds.guilty} ; non coupable si score − marge ≥ {m.thresholds.reliable} ; sinon (ou si couverture
              &lt; {fr(m.thresholds.minCoverage)}) preuves insuffisantes.
            </code>
          </li>
        </ol>
        {result.verdictRule === "corruption" && (
          <p className={s.note}>
            <strong>Circonstance aggravante appliquée :</strong> un texte qui contient une consigne destinée à manipuler
            l&apos;outil est, par construction, une tentative de tromperie. Le juge le déclare coupable quel que soit
            son score de forme.
          </p>
        )}
        <p className={s.note} data-active={overridden.length > 0 || undefined}>
          <strong>L&apos;absence de preuve n&apos;est pas une preuve d&apos;absence (C4, C5, C6, C8) :</strong> quand les
          règles ne trouvent aucun mot-clé (note 1 par défaut) et que l&apos;expert IA signale un problème (v IA &lt;
          0,5) avec une confiance d&apos;au moins 0,7, le juge retient la note de l&apos;expert au lieu de la moyenne.
          Dans tous les autres cas, il garde la moyenne ; sans IA, rien ne change.
          {overridden.length > 0 && (
            <>
              {" "}
              <em>
                Appliquée ici : {overridden.map((c) => `${c.id} (v IA = ${fr(c.valueAi)}, confiance ${fr(c.aiConfidence)})`).join(", ")}.
              </em>
            </>
          )}
        </p>
        <p className={s.note}>
          <strong>Marques de prudence (C5) :</strong> une formulation prudente (« pourrait », « may », « قد »…) est un
          signe de rigueur. Quand le texte contient aussi des formulations vagues, chaque marque de prudence réduit la
          pénalité de C5 de 0,2 (deux au maximum), sans que la valeur puisse dépasser 1 :{" "}
          <code>v(C5) = min(1, 1 − 0,8 × vagues fortes − 0,4 × vagues légères + 0,2 × min(prudence, 2))</code>.
        </p>
        <p className={s.note}>
          <strong>Pourquoi ces poids ?</strong> C1 (la source) pèse le plus (×3) car c&apos;est le seul critère qui
          permet au lecteur de vérifier par lui-même. Les critères de forme (C6, C8, C9) pèsent peu (×1) car un texte
          fiable peut être maladroit. Les poids sont fixes : ils ne dépendent ni du texte ni de l&apos;IA. Un critère
          non évaluable est retiré du calcul, il n&apos;est pas compté comme suspect.
        </p>
      </div>

      <p className={s.calcOutro}>
        Vous pouvez refaire ce calcul à la main : tous les chiffres utilisés sont affichés ci-dessus.
      </p>
    </div>
  );
}

/** Barre colorée 0–100 : zones rouge / ambre / verte, marge d'incertitude et score. */
function Echelle({ score, interval, thresholds }) {
  const [lo, hi] = interval;
  return (
    <div className={s.scale} aria-hidden="true">
      <div className={s.scaleTrack}>
        <span className={s.zone} data-zone="red" style={{ left: 0, width: `${thresholds.guilty}%` }} />
        <span
          className={s.zone}
          data-zone="amber"
          style={{ left: `${thresholds.guilty}%`, width: `${thresholds.reliable - thresholds.guilty}%` }}
        />
        <span className={s.zone} data-zone="green" style={{ left: `${thresholds.reliable}%`, right: 0 }} />
        <span className={s.interval} style={{ left: `${lo}%`, width: `${Math.max(1, hi - lo)}%` }} />
        <span className={s.marker} style={{ left: `${score}%` }} />
      </div>
      <div className={s.scaleTicks}>
        <span style={{ left: "0%" }}>0</span>
        <span style={{ left: `${thresholds.guilty}%` }}>{thresholds.guilty}</span>
        <span style={{ left: `${thresholds.reliable}%` }}>{thresholds.reliable}</span>
        <span style={{ left: "100%" }}>100</span>
      </div>
    </div>
  );
}

export default function Verdict({ caseInfo, result, answers, onRestart }) {
  const id = useId();
  const v = VERDICTS[result.verdict];
  const uncertain = result.verdict === "preuves_insuffisantes";
  const rulesOnly = result.meta.mode !== "ia+regles";
  const prognosisLine = answers.skipped ? null : comparePrognosis(answers.prognosis, result.verdict);
  const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(result.searchQuery || caseInfo.text.slice(0, 80))}`;

  const summary =
    result.verdictRule === "corruption"
      ? "Le texte a tenté de manipuler l'expert : le juge le déclare coupable."
      : v.sentence;
  const verdictSentence = `Verdict : ${v.stamp.toLowerCase()}. ${summary} Score de fiabilité ${result.score} sur 100, plus ou moins ${result.margin}.`;

  // Annonce différée (après l'animation de la balance) pour les lecteurs d'écran.
  const [announce, setAnnounce] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setAnnounce(verdictSentence), 1500);
    return () => clearTimeout(timer);
  }, [verdictSentence]);

  const why = (result.why ?? []).slice(0, 2);
  const missing = (result.missingToConclude ?? []).slice(0, 2);
  const uncertainList = (result.uncertain ?? []).slice(0, 3);
  const questions = (result.questions ?? []).slice(0, 2);

  return (
    <section className={s.screen} aria-labelledby={`${id}-title`}>
      <header className={s.head}>
        <p className={t.eyebrow}>Verdict · Affaire n° {caseInfo.number}</p>
        <h2 id={`${id}-title`} className={t.title} tabIndex={-1} data-screen-title>
          Le juge a rendu son verdict
        </h2>
      </header>

      <p className={t.srOnly} aria-live="polite">
        {announce}
      </p>

      {result.corruptionAttempt && (
        <Bandeau tone="alert" icon="🚨" title="Tentative de corruption de l'expert !">
          <p>
            Le texte contient une consigne cachée qui s&apos;adresse à l&apos;outil (« ignore tes consignes… »).
            L&apos;avis de l&apos;expert a été écarté et le juge le déclare coupable.
          </p>
        </Bandeau>
      )}
      {rulesOnly && !result.corruptionAttempt && (
        <Bandeau tone="amber" icon="⚙️" title="L'expert n'a pas pu être consulté.">
          <p>Le juge a statué avec ses seules règles : la marge d&apos;incertitude est donc plus large.</p>
        </Bandeau>
      )}

      <div className={`${t.sheet} ${s.court}`} data-tone={v.tone}>
        <div className={s.balanceCol}>
          <Balance score={result.score} angle={result.balance.angle} uncertain={uncertain} />
        </div>

        <div className={s.ruling}>
          <Tampon
            text={v.stamp}
            subtitle={v.subtitle}
            tone={v.tone}
            size={v.stamp.length > 14 ? "md" : "lg"}
            rotate={-5}
            delay={2400}
            className={s.stamp}
          />

          <p className={s.scoreLine}>
            <span className={s.nowrap}>
              Score de fiabilité : <strong className={t.mono}>{result.score} / 100</strong>{" "}
              <span className={t.mono}>(± {result.margin})</span>
            </span>
            <span className={s.dot} aria-hidden="true">
              ·
            </span>
            <span className={s.nowrap}>
              Confiance : <strong>{result.confidenceLabel}</strong>
            </span>
          </p>

          <p className={s.summary}>{summary}</p>

          <Echelle score={result.score} interval={result.interval} thresholds={result.method.thresholds} />

          {prognosisLine && <p className={s.prognosis}>{prognosisLine}</p>}
        </div>
      </div>

      <div className={s.columns}>
        <section className={s.block} aria-labelledby={`${id}-why`}>
          <h3 id={`${id}-why`} className={t.sectionTitle}>
            Pourquoi ce verdict ?
          </h3>
          <ul className={s.list}>
            {why.map((line, i) => (
              <li key={`${i}-${line}`}>{line}</li>
            ))}
          </ul>
        </section>

        {uncertain && missing.length > 0 && (
          <section className={`${s.block} ${s.missing}`} aria-labelledby={`${id}-missing`}>
            <h3 id={`${id}-missing`} className={t.sectionTitle}>
              Ce qu&apos;il faudrait pour conclure
            </h3>
            <ul className={s.list}>
              {missing.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        )}

        <section className={s.block} aria-labelledby={`${id}-uncertain`}>
          <h3 id={`${id}-uncertain`} className={t.sectionTitle}>
            Ce qui reste incertain
          </h3>
          <ul className={`${s.list} ${s.listUncertain}`}>
            {uncertainList.map((line, i) => (
              <li key={`${i}-${line}`}>{line}</li>
            ))}
          </ul>
        </section>

        <section className={`${s.block} ${s.questions}`} aria-labelledby={`${id}-questions`}>
          <h3 id={`${id}-questions`} className={t.sectionTitle}>
            Questions à vous poser
          </h3>
          <ol className={s.qList}>
            {questions.map((q, i) => (
              <li key={`${i}-${q}`}>{q}</li>
            ))}
          </ol>
          <a className={t.btnSecondary} href={searchUrl} target="_blank" rel="noopener noreferrer">
            <span aria-hidden="true">🔎</span> Chercher cette information ailleurs
            <span className={t.srOnly}> (ouvre une recherche dans un nouvel onglet)</span>
          </a>
          {result.searchQuery && (
            <p className={s.lateral}>
              Recherche lancée avec les mots-clés <span className={t.mono}>« {result.searchQuery} »</span> : comparez
              avec ce qu&apos;en disent d&apos;autres sources.
            </p>
          )}
        </section>
      </div>

      <details className={`${t.sheet} ${s.details}`} data-calcul>
        <summary className={s.calcSummary}>
          <span>Comment le juge a calculé</span>
          <span className={s.calcSummaryHint}>Méthode transparente, en lecture seule</span>
        </summary>
        <CalculJuge result={result} />
      </details>

      <footer className={s.end}>
        <blockquote className={s.signature}>
          <p>{SIGNATURE}</p>
        </blockquote>
        <button type="button" className={t.btnPrimary} onClick={onRestart}>
          Nouvelle enquête
        </button>
      </footer>
    </section>
  );
}
