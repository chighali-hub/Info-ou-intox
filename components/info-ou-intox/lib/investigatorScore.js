/**
 * Score d'enquêteur (calculé côté client).
 *
 * Équité : on ne compte QUE les indices que l'enquêteur pouvait désigner, c'est-à-dire
 * les critères proposés en cases à cocher (selon son pronostic) et ceux reconnus dans
 * son texte libre. Les autres indices de l'expert restent affichés, sans être « manqués ».
 *
 *  - Indices attendus : critères désignables relevés par l'expert du côté choisi
 *    (contre l'information si l'enquêteur doute, en sa faveur s'il fait confiance).
 *  - Trouvés = désignés ∩ attendus ; fausses pistes = désignés hors attendus.
 *  - Grade : moyenne harmonique de « trouvés / attendus » et « justes / désignés »
 *    (calcul interne, jamais affiché : l'écran parle en mots simples).
 */
import { CRITERIA_INFO, DOUBT_OPTIONS, TRUST_OPTIONS } from "./constants";

const GRADES = [
  { min: 75, label: "Commissaire" },
  { min: 40, label: "Inspecteur" },
  { min: 0, label: "Inspecteur stagiaire" },
];

/**
 * Explication d'une fausse piste : ce que l'enquêteur pensait, et ce que l'expert a vu.
 * mode « charge » = l'enquêteur doutait ; « decharge » = il faisait confiance.
 */
const FALSE_LEAD = {
  charge: {
    C1: "Vous pensiez qu'aucune source n'était citée, mais le texte en cite une.",
    C3: "Vous pensiez les chiffres sans référence, mais leur origine est indiquée.",
    C4: "Vous trouviez le ton alarmiste, mais l'expert le juge plutôt calme.",
    C8: "Vous pensiez qu'on vous pressait de partager, mais l'expert n'a vu aucun appel de ce genre.",
  },
  decharge: {
    C1: "Vous pensiez que la source était claire, mais aucune source vérifiable n'est citée.",
    C2: "Vous pensiez la date et le lieu précis, mais l'expert ne les trouve pas dans le texte.",
    C3: "Vous pensiez les chiffres référencés, mais leur origine n'est pas indiquée.",
    C4: "Vous trouviez le ton neutre, mais l'expert y relève des mots qui jouent sur l'émotion.",
  },
};
const NO_NUMBERS = "Vous avez évoqué des chiffres, mais le texte n'en contient pas.";

function falseLeadSentence(id, mode, criterion) {
  if (id === "C3" && criterion && !criterion.evaluable) return NO_NUMBERS;
  if (FALSE_LEAD[mode][id]) return FALSE_LEAD[mode][id];
  const name = CRITERIA_INFO[id].short.toLowerCase();
  return mode === "charge"
    ? `Vous avez signalé un problème de « ${name} », mais l'expert ne l'a pas retenu.`
    : `Vous avez jugé rassurant le critère « ${name} », mais l'expert ne l'a pas retenu.`;
}

/**
 * @param {object} result  réponse de /api/analyze
 * @param {object} answers réponses de l'enquêteur
 * @returns {object|null}  null si l'enquêteur a passé les questions
 */
export function computeInvestigatorScore(result, answers) {
  if (!result || !answers || answers.skipped) return null;

  const mode = answers.prognosis === "trust" ? "decharge" : "charge";
  const byId = Object.fromEntries(result.criteria.map((c) => [c.id, c]));
  const freeTextIds = result.userFeedback?.criteria ?? [];
  const proposed = (mode === "decharge" ? TRUST_OPTIONS : DOUBT_OPTIONS).map((o) => o.id);
  const designatable = [...new Set([...proposed, ...freeTextIds])];

  const expected = designatable.filter((id) => byId[id]?.evaluable && byId[id].side === mode);
  const designated = [...new Set([...(answers.selected ?? []), ...freeTextIds])];

  const found = designated.filter((id) => expected.includes(id));
  const missed = expected.filter((id) => !designated.includes(id));
  const falseLeads = designated.filter((id) => !expected.includes(id));

  // Rien désigné : pas de note, un encouragement.
  if (designated.length === 0) {
    return {
      mode, expected, designated, found, missed, falseLeads,
      empty: true,
      grade: null,
      result: "",
      message: "Vous n'avez désigné aucun indice. La prochaine fois, essayez de repérer ce qui vous fait douter !",
    };
  }

  const recall = expected.length ? found.length / expected.length : found.length === designated.length ? 1 : 0;
  const precision = found.length / designated.length;
  const harmonic = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  const grade = GRADES.find((g) => harmonic * 100 >= g.min).label;

  const plural = (n, one, many) => (n > 1 ? many : one);
  const resultLines = [];
  if (expected.length > 0) {
    resultLines.push(`Vous avez repéré ${found.length} des ${expected.length} indice${plural(expected.length, "", "s")} que vous pouviez désigner.`);
  }
  resultLines.push(
    found.length === 0
      ? `Aucun de vos ${designated.length > 1 ? `${designated.length} choix` : "choix"} n'était juste.`
      : `${found.length} de vos ${designated.length} choix ${plural(found.length, "était juste", "étaient justes")}.`,
  );

  // Un seul message, court et bienveillant.
  let message;
  if (falseLeads.length > 0) {
    message = falseLeadSentence(falseLeads[0], mode, byId[falseLeads[0]]);
  } else if (missed.length > 0) {
    const top = [...missed].sort((a, b) => CRITERIA_INFO[b].weight - CRITERIA_INFO[a].weight)[0];
    message = `Un indice vous a échappé, « ${CRITERIA_INFO[top].short.toLowerCase()} » : ${CRITERIA_INFO[top].why}.`;
  } else {
    message = "Bravo : vous avez repéré tous les indices que vous pouviez désigner.";
  }

  return {
    mode, expected, designated, found, missed, falseLeads,
    empty: false,
    grade,
    result: resultLines.join(" "),
    message,
  };
}

/**
 * Compare le pronostic de la question 1 avec le verdict du juge (une phrase).
 */
export function comparePrognosis(prognosis, verdict) {
  if (!prognosis) return null;
  if (prognosis === "unknown") {
    if (verdict === "preuves_insuffisantes") {
      return "Vous n'aviez pas tranché, et le juge non plus : votre prudence était justifiée.";
    }
    return "Vous n'aviez pas tranché ; le juge, lui, a conclu : relisez les pièces pour voir ce qui a fait pencher la balance.";
  }
  if (prognosis === "doubt") {
    if (verdict === "coupable") return "Votre intuition était juste : vous doutiez, et le juge a conclu que l'information est trompeuse.";
    if (verdict === "non_coupable") return "Vous doutiez, mais le juge a trouvé l'information fiable : douter est sain, à condition de vérifier ensuite.";
    return "Vous doutiez, et le juge ne peut pas conclure : votre méfiance était légitime.";
  }
  if (verdict === "non_coupable") return "Votre intuition était juste : l'information vous semblait fiable, et le juge l'a confirmé.";
  if (verdict === "coupable") return "Attention : l'information vous semblait fiable, mais le juge l'a déclarée trompeuse.";
  return "L'information vous semblait fiable, mais le juge manque d'éléments pour l'affirmer.";
}
