"use client";

/**
 * Info ou Intox ? — Le Dossier d'enquête
 * Point d'entrée UNIQUE du module : <InfoOuIntox />
 *
 * Gère l'état de l'enquête et l'enchaînement des écrans :
 *   Règles de l'audience → Accueil → Ouverture du dossier → Interrogatoire
 *   → Analyse de l'expert → Pièces à conviction → Verdict
 * Les règles s'affichent à chaque arrivée, puis restent accessibles à toute
 * étape via « Revoir les règles » (fenêtre modale, la progression est conservée).
 *
 * Props (facultatives) :
 *   - apiUrl    : URL de l'API d'analyse (défaut : "/api/analyze")
 *   - className : classe CSS supplémentaire sur la racine du module
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { Geist, Geist_Mono, Host_Grotesk, IBM_Plex_Sans_Arabic } from "next/font/google";

import Regles from "./screens/Regles";
import Accueil from "./screens/Accueil";
import OuvertureDossier from "./screens/OuvertureDossier";
import Interrogatoire from "./screens/Interrogatoire";
import AnalyseExpert from "./screens/AnalyseExpert";
import PiecesConviction from "./screens/PiecesConviction";
import Verdict from "./screens/Verdict";
import Progression from "./ui/Progression";
import FenetreRegles from "./ui/FenetreRegles";
import { SCREENS } from "./lib/constants";

import t from "./styles/tokens.module.css";
import s from "./styles/InfoOuIntox.module.css";

/* Polices du projet du sujet national, chargées par next/font
   (auto-hébergées au build, aucune requête vers Google côté client). */
const display = Host_Grotesk({
  subsets: ["latin", "latin-ext"],
  variable: "--ioi-font-display",
  display: "swap",
});
const ui = Geist({
  subsets: ["latin", "latin-ext"],
  variable: "--ioi-font-ui",
  display: "swap",
});
const mono = Geist_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--ioi-font-mono",
  display: "swap",
});
/* Police arabe, utilisée uniquement pour les caractères arabes du texte du suspect
   (pas de préchargement : elle n'est téléchargée que si de l'arabe s'affiche). */
const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600"],
  variable: "--ioi-font-arabic",
  display: "swap",
  preload: false,
});

const EMPTY_ANSWERS = { skipped: false, prognosis: null, selected: [], freeText: "" };

/** Temps minimal d'affichage de l'écran d'analyse (les étapes doivent se lire). */
const MIN_ANALYSIS_MS = 2800;
const MIN_ANALYSIS_MS_REDUCED = 700;

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/** Attente annulable. */
function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    const id = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(id);
      reject(new DOMException("Annulé", "AbortError"));
    });
  });
}

/** Numéro d'affaire généré pour un texte libre (hors dossiers de démo). */
function generateCaseNumber() {
  return String(45 + Math.floor(Math.random() * 955)).padStart(3, "0");
}

export default function InfoOuIntox({ apiUrl = "/api/analyze", className = "" }) {
  const [screen, setScreen] = useState(SCREENS.REGLES);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [caseInfo, setCaseInfo] = useState(null); // { number, date, demoId, text }
  const [answers, setAnswers] = useState(EMPTY_ANSWERS);
  const [result, setResult] = useState(null);
  const [analysis, setAnalysis] = useState({ status: "idle", error: "", attempt: 0 });

  const rootRef = useRef(null);
  const mainRef = useRef(null);
  const controllerRef = useRef(null);
  const previousScreen = useRef(SCREENS.REGLES);
  const rulesButtonRef = useRef(null);

  /* À chaque changement d'écran : focus sur le titre + retour en haut du module.
     (Comparaison avec l'écran précédent : rien ne se passe au premier affichage,
     même si React exécute l'effet deux fois en mode strict.) */
  useEffect(() => {
    if (previousScreen.current === screen) return;
    previousScreen.current = screen;
    const heading = mainRef.current?.querySelector("[data-screen-title]");
    heading?.focus({ preventScroll: true });
    const top = rootRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) {
      rootRef.current.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    }
  }, [screen]);

  /* Annule une éventuelle requête en cours si le module est démonté. */
  useEffect(() => () => controllerRef.current?.abort(), []);

  /* Ouverture d'un dossier (texte saisi ou dossier de démonstration). */
  const openCase = useCallback((text, demoId = null) => {
    const clean = text.trim();
    setDraft(clean);
    setCaseInfo({
      number: demoId ?? generateCaseNumber(),
      demoId,
      text: clean,
      date: new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }),
    });
    setAnswers(EMPTY_ANSWERS);
    setResult(null);
    setScreen(SCREENS.DOSSIER);
  }, []);

  /* L'unique appel à l'API pour cette enquête. */
  const runAnalysis = useCallback(
    async (finalAnswers) => {
      if (!caseInfo) return;
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;

      setAnswers(finalAnswers);
      setResult(null);
      setAnalysis((prev) => ({ status: "loading", error: "", attempt: prev.attempt + 1 }));
      setScreen(SCREENS.ANALYSE);

      try {
        const request = fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: caseInfo.text, answers: finalAnswers }),
          signal: controller.signal,
        });
        const minDelay = prefersReducedMotion() ? MIN_ANALYSIS_MS_REDUCED : MIN_ANALYSIS_MS;
        const [res] = await Promise.all([request, wait(minDelay, controller.signal)]);
        const data = await res.json().catch(() => null);
        if (!res.ok || !data || typeof data.score !== "number") {
          throw new Error(data?.error || "L'expert n'a pas pu rendre son rapport.");
        }
        setResult(data);
        setAnalysis((prev) => ({ ...prev, status: "done" }));
        await wait(prefersReducedMotion() ? 0 : 650, controller.signal);
        setScreen(SCREENS.PIECES);
      } catch (err) {
        if (err?.name === "AbortError") return;
        const offline = err instanceof TypeError;
        setAnalysis((prev) => ({
          ...prev,
          status: "error",
          error: offline
            ? "Impossible de joindre le bureau de l'expert. Vérifiez votre connexion, puis réessayez."
            : err.message,
        }));
      }
    },
    [apiUrl, caseInfo],
  );

  /* Nouvelle enquête : réinitialise tout l'état. */
  const restart = useCallback(() => {
    controllerRef.current?.abort();
    setDraft("");
    setCaseInfo(null);
    setAnswers(EMPTY_ANSWERS);
    setResult(null);
    setAnalysis({ status: "idle", error: "", attempt: 0 });
    setScreen(SCREENS.ACCUEIL);
  }, []);

  const backToDesk = useCallback(() => {
    setScreen(SCREENS.ACCUEIL);
  }, []);

  let content;
  switch (screen) {
    case SCREENS.REGLES:
      content = <Regles onStart={() => setScreen(SCREENS.ACCUEIL)} />;
      break;
    case SCREENS.DOSSIER:
      content = (
        <OuvertureDossier
          caseInfo={caseInfo}
          onStart={() => setScreen(SCREENS.INTERROGATOIRE)}
          onBack={backToDesk}
        />
      );
      break;
    case SCREENS.INTERROGATOIRE:
      content = (
        <Interrogatoire
          caseNumber={caseInfo?.number}
          onSubmit={(a) => runAnalysis({ ...a, skipped: false })}
          onSkip={() => runAnalysis({ ...EMPTY_ANSWERS, skipped: true })}
        />
      );
      break;
    case SCREENS.ANALYSE:
      content = (
        <AnalyseExpert
          key={analysis.attempt}
          status={analysis.status}
          error={analysis.error}
          onRetry={() => runAnalysis(answers)}
          onRestart={restart}
        />
      );
      break;
    case SCREENS.PIECES:
      content = (
        <PiecesConviction
          text={caseInfo.text}
          result={result}
          answers={answers}
          onNext={() => setScreen(SCREENS.VERDICT)}
        />
      );
      break;
    case SCREENS.VERDICT:
      content = (
        <Verdict
          caseInfo={caseInfo}
          result={result}
          answers={answers}
          onRestart={restart}
        />
      );
      break;
    default:
      content = <Accueil draft={draft} onDraftChange={setDraft} onOpen={openCase} />;
  }

  return (
    <div
      ref={rootRef}
      className={[t.root, display.variable, ui.variable, mono.variable, arabic.variable, className].filter(Boolean).join(" ")}
      lang="fr"
    >
      <header className={s.masthead}>
        <div className={`${t.container} ${s.mastheadInner}`}>
          <div className={s.brand}>
            <svg className={s.logo} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
              <circle cx="17" cy="17" r="10" fill="none" stroke="currentColor" strokeWidth="2.6" />
              <path d="M24.5 24.5 L34 34" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M12 18.5c1.6-1.6 3.4-1.6 5 0s3.4 1.6 5 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
            </svg>
            <p className={s.brandName}>
              Info <span className={s.brandOu}>ou</span> Intox<span className={s.brandMark}> ?</span>
            </p>
            <p className={s.brandSub}>Le dossier d&apos;enquête</p>
          </div>
          <div className={s.mastheadSide}>
            <p className={s.mastheadMeta}>
              <span className={s.metaDot} aria-hidden="true" />
              Nuit de l&apos;Info 2026 · Défi A2TS
            </p>
            {screen !== SCREENS.REGLES && (
              <button
                ref={rulesButtonRef}
                type="button"
                className={s.rulesButton}
                aria-haspopup="dialog"
                onClick={() => setRulesOpen(true)}
              >
                <span aria-hidden="true">📜</span> Revoir les règles
              </button>
            )}
          </div>
        </div>
        {screen !== SCREENS.ACCUEIL && screen !== SCREENS.REGLES && (
          <div className={t.container}>
            <Progression screen={screen} />
          </div>
        )}
      </header>

      <div ref={mainRef} className={`${t.container} ${s.main}`}>
        <div key={screen} className={s.screen}>
          {content}
        </div>
      </div>

      <FenetreRegles open={rulesOpen} onClose={() => setRulesOpen(false)} returnFocusRef={rulesButtonRef} />
    </div>
  );
}
