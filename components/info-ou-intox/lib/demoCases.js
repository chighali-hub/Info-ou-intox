/**
 * Dossiers de démonstration (textes inventés, en français).
 * Le défi demande au moins trois exemples : une information fiable, une information
 * trompeuse et un cas difficile à vérifier. Chaque carte affiche le TYPE d'exemple
 * (« kind »), jamais le verdict, qui reste une surprise jusqu'à la fin de l'enquête.
 * Le verdict attendu (« expected ») sert à la vérification et à la présentation.
 *
 * Les dossiers 044 (tentative de corruption), 045 (anglais) et 046 (arabe) ne sont
 * plus affichés : ils restent dans les tests automatiques (tests/analyze.test.mjs).
 */
export const DEMO_CASES = [
  {
    id: "041",
    title: "La qualité de l'air",
    theme: "Environnement",
    kind: "Information fiable",
    tone: "green",
    lang: "fr",
    expected: "non_coupable",
    text: "Selon le rapport annuel publié le 12 novembre 2026 par l'observatoire régional de la qualité de l'air, la concentration moyenne de particules fines a baissé de 8 % entre 2024 et 2025 dans la ville. Le rapport, consultable en ligne, précise que la baisse varie selon les quartiers et devra être confirmée sur plusieurs années.",
  },
  {
    id: "042",
    title: "Le café du soir",
    theme: "Santé",
    kind: "Information trompeuse",
    tone: "red",
    lang: "fr",
    expected: "coupable",
    text: "CHOQUANT !!! Des experts affirment que boire du café après 18 h rend aveugle. 80 % des gens l'ignorent. Partagez vite avant que ce soit supprimé !",
  },
  {
    id: "043",
    title: "La bibliothèque municipale",
    theme: "Vie locale",
    kind: "Cas difficile à vérifier",
    tone: "amber",
    lang: "fr",
    expected: "preuves_insuffisantes",
    text: "D'après un message transmis par un voisin, la mairie aurait prévu de fermer la bibliothèque municipale le mois prochain pour des travaux. Aucune date précise n'a encore été communiquée.",
  },
];
