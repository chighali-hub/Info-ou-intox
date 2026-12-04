/**
 * Constantes partagées du module « Info ou Intox ? ».
 * Libellés d'interface, enchaînement des écrans, mapping choix → critères.
 * (Les poids sont FIXES et définis côté serveur. Ils ne sont jamais affichés
 *  en chiffres : l'interface montre l'importance en étoiles ★★★ / ★★ / ★.
 *  Les codes C1…C9 servent au code et à l'API, jamais à l'affichage.)
 */

export const TEXT_MIN = 20;
export const TEXT_MAX = 3000;
export const FREE_TEXT_MAX = 300;

/** Phrase signature du module. */
export const SIGNATURE =
  "Notre outil ne rend pas la justice à votre place : il fait de vous un enquêteur.";

/** Écrans du parcours (dans l'ordre). */
export const SCREENS = {
  REGLES: "regles",
  ACCUEIL: "accueil",
  DOSSIER: "dossier",
  INTERROGATOIRE: "interrogatoire",
  ANALYSE: "analyse",
  PIECES: "pieces",
  VERDICT: "verdict",
};

/** Étapes affichées dans l'indicateur de progression. */
export const PROGRESS_STEPS = [
  { id: "dossier", label: "Dossier", screens: [SCREENS.DOSSIER] },
  { id: "interrogatoire", label: "Interrogatoire", screens: [SCREENS.INTERROGATOIRE] },
  { id: "expertise", label: "Expertise", screens: [SCREENS.ANALYSE] },
  { id: "pieces", label: "Pièces", screens: [SCREENS.PIECES] },
  { id: "verdict", label: "Verdict", screens: [SCREENS.VERDICT] },
];

/** Question 1 : le pronostic de l'enquêteur. */
export const PROGNOSIS_OPTIONS = [
  { id: "doubt", label: "Oui, je doute" },
  { id: "trust", label: "Non, elle me semble fiable" },
  { id: "unknown", label: "Je ne sais pas" },
];

/** Question 2 (version « à charge ») : ce qui éveille les soupçons. */
export const DOUBT_OPTIONS = [
  { id: "C1", label: "Aucune source claire n'est citée" },
  { id: "C4", label: "Des mots exagérés ou alarmistes" },
  { id: "C3", label: "Des chiffres sans référence" },
  { id: "C8", label: "On me pousse à partager vite" },
];

/** Question 2 (version « à décharge ») : ce qui rassure. */
export const TRUST_OPTIONS = [
  { id: "C1", label: "Une source précise est citée" },
  { id: "C4", label: "Le ton est neutre et factuel" },
  { id: "C3", label: "Les chiffres sont référencés" },
  { id: "C2", label: "La date et le lieu sont précis" },
];

/** Chaque critère en mots simples : nom court, importance et pourquoi il compte. */
export const CRITERIA_INFO = {
  C1: { short: "Source", weight: 3, why: "c'est ce qui vous permet de vérifier par vous-même" },
  C2: { short: "Date et lieu", weight: 1, why: "sans date ni lieu, on ne peut pas retrouver l'événement" },
  C3: { short: "Chiffres", weight: 2, why: "un chiffre sans origine donne une fausse impression de sérieux" },
  C4: { short: "Ton", weight: 2, why: "l'émotion pousse à croire avant de réfléchir" },
  C5: { short: "Formulations vagues", weight: 2, why: "« des experts » ou « on dit que » ne désignent personne" },
  C6: { short: "Généralisations", weight: 1, why: "le réel est rarement « toujours » ou « jamais »" },
  C7: { short: "Raisonnement", weight: 2, why: "un raisonnement bancal peut rendre crédible une idée fausse" },
  C8: { short: "Partage pressé", weight: 1, why: "l'urgence empêche de prendre le temps de vérifier" },
  C9: { short: "Forme", weight: 1, why: "les majuscules et les « !!! » servent à crier plus qu'à informer" },
};

/** Importance d'un critère en étoiles (jamais de poids chiffré à l'écran). */
export function importanceOf(weight) {
  const n = Math.max(1, Math.min(3, weight ?? 1));
  return {
    stars: "★".repeat(n),
    label: n === 3 ? "importance très forte" : n === 2 ? "importance forte" : "importance normale",
  };
}

/** Côté d'un indice, en mots simples (la couleur n'est jamais le seul repère). */
export const SIDE_LABELS = {
  charge: "Contre l'information",
  decharge: "En faveur de l'information",
  neutre: "Ni pour ni contre",
};

/** Libellés des verdicts. */
export const VERDICTS = {
  coupable: {
    stamp: "COUPABLE",
    subtitle: "Information trompeuse",
    tone: "red",
    sentence: "Le juge estime que cette information est probablement trompeuse.",
  },
  non_coupable: {
    stamp: "NON COUPABLE",
    subtitle: "Information fiable",
    tone: "green",
    sentence: "Le juge estime que cette information présente les signes d'une information fiable.",
  },
  preuves_insuffisantes: {
    stamp: "PREUVES INSUFFISANTES",
    subtitle: "Difficile à vérifier",
    tone: "amber",
    sentence: "Le juge ne peut pas trancher : il manque des éléments pour conclure.",
  },
};

/** Étapes affichées pendant l'analyse de l'expert. */
export const ANALYSIS_STEPS = [
  "Recherche de la source…",
  "Analyse du ton…",
  "Vérification des chiffres…",
  "Détection des sophismes…",
];

/** Le texte contient-il de l'écriture arabe ? (choix de la police et de la taille d'affichage) */
export function containsArabic(text) {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text ?? "");
}

/** « arabe », « arabe et français »… à partir de result.language. */
export function describeLanguage(language) {
  if (!language) return "";
  const labels = (language.labels ?? [language.label]).filter((l) => l && l !== "une langue non reconnue");
  return labels.length <= 1 ? labels.join("") : `${labels.slice(0, -1).join(", ")} et ${labels.at(-1)}`;
}
