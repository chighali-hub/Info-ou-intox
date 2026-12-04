/**
 * « Les règles de l'audience » : l'explication du module en mots simples.
 * Contenu partagé entre l'écran d'arrivée (screens/Regles.jsx) et la fenêtre
 * « Revoir les règles » (ui/FenetreRegles.jsx). Aucun code, aucune formule.
 *
 * Props :
 *  - titleId    : id du titre principal (pour aria-labelledby)
 *  - titleProps : attributs supplémentaires du titre (focus de l'écran…)
 *  - heroAction : contenu facultatif affiché sous l'introduction (bouton de départ de l'écran d'arrivée)
 */
import { useId } from "react";
import Tampon from "./Tampon";
import s from "../styles/Regles.module.css";

/* ---------- Icônes SVG sobres (trait, couleur courante) ---------- */
const ICON_PROPS = {
  viewBox: "0 0 48 48",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: "false",
};

function IconSuspect() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M6 14h13l4 5h19v21a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Z" />
      <path d="M6 14v-3a2 2 0 0 1 2-2h10l4 5" />
      <path d="M14 28h20M14 34h12" />
    </svg>
  );
}

function IconEnqueteur() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M10 18c2-7 7-10 14-10s12 3 14 10" />
      <path d="M6 19h36" />
      <circle cx="20" cy="31" r="7" />
      <path d="m25 36 9 8" />
    </svg>
  );
}

function IconExpert() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M20 6h8M22 6v14l-10 18a3 3 0 0 0 2.6 4.5h18.8A3 3 0 0 0 36 38L26 20V6" />
      <path d="M15.5 32h17" />
      <circle cx="21" cy="37" r="1.2" fill="currentColor" />
      <circle cx="27" cy="35.5" r="1.2" fill="currentColor" />
    </svg>
  );
}

function IconJuge() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M24 7v34M15 42h18M9 13h30" />
      <path d="m9 13-6 13a6 6 0 0 0 12 0Z" />
      <path d="m39 13-6 13a6 6 0 0 0 12 0Z" />
      <circle cx="24" cy="8" r="2" />
    </svg>
  );
}

/** Petite balance illustrative : plateau rouge (doute) et plateau vert (confiance). */
function MiniBalance() {
  return (
    <svg className={s.miniBalance} viewBox="0 0 160 96" aria-hidden="true" focusable="false">
      <path d="M80 14v68M58 88h44" className={s.mbInk} />
      <g transform="rotate(-9 80 18)">
        <path d="M18 18h124" className={s.mbInk} />
        <path d="M18 18 6 46h24Z" className={s.mbChain} />
        <path d="M142 18l-12 28h24Z" className={s.mbChain} />
        <path d="M4 46a14 9 0 0 0 28 0Z" className={s.mbRed} />
        <path d="M128 46a14 9 0 0 0 28 0Z" className={s.mbGreen} />
      </g>
      <circle cx="80" cy="18" r="5" className={s.mbPivot} />
    </svg>
  );
}

/* ---------- Contenu ---------- */
const CAST = [
  {
    Icon: IconSuspect,
    role: "Le suspect",
    text: "L'information que vous collez. Elle n'est ni vraie ni fausse au départ.",
  },
  {
    Icon: IconEnqueteur,
    role: "L'enquêteur",
    text: "Vous. Vous donnez votre avis avant de connaître le verdict.",
  },
  {
    Icon: IconExpert,
    role: "L'expert",
    text: "L'intelligence artificielle. Il examine le texte et relève des indices.",
    strong: "Il ne décide jamais du verdict.",
  },
  {
    Icon: IconJuge,
    role: "Le juge",
    text: "Des règles fixes et identiques pour toutes les informations. Il pèse les indices sur une balance et rend le verdict.",
  },
];

const STEPS = [
  { title: "Vous présentez l'information", text: "Collez un texte ou choisissez un dossier de démonstration." },
  {
    title: "Vous interrogez le suspect",
    text: "Deux questions rapides pour donner votre avis. Vous pouvez aussi passer directement au verdict.",
  },
  { title: "L'expert examine", text: "Il cherche les indices dans le texte." },
  { title: "Les pièces à conviction", text: "Vous découvrez les indices trouvés et ceux que vous avez repérés." },
  { title: "Le verdict", text: "La balance penche et le juge rend sa décision." },
];

/* Ce que regarde le juge : de l'indice le plus important au moins important. */
const CHECKS = [
  { n: 3, before: "Une", key: "source", after: "claire est-elle citée ?", note: "Le plus important : c'est ce qui vous permet de vérifier vous-même." },
  { n: 2, before: "Les", key: "chiffres", after: "ont-ils une référence ?" },
  { n: 2, before: "Le ton est-il", key: "calme", after: "ou cherche-t-il à faire peur ?" },
  { n: 2, before: "Les auteurs sont-ils", key: "nommés", after: "ou s'agit-il de « certains experts » ?" },
  { n: 2, before: "Le", key: "raisonnement", after: "tient-il debout ?" },
  { n: 1, before: "Y a-t-il une", key: "date", after: "et un lieu ?" },
  { n: 1, before: "Le texte", key: "généralise-t-il", after: "(« tout le monde », « jamais ») ?" },
  { n: 1, before: "Le texte vous", key: "pousse-t-il", after: "à partager vite ?" },
  { n: 1, before: "La", key: "forme", after: "est-elle mesurée (pas de « !!! » ni de MAJUSCULES partout) ?" },
];
const STAR_LABEL = { 3: "importance très forte", 2: "importance forte", 1: "importance normale" };

const VERDICT_STAMPS = [
  { text: "COUPABLE", tone: "red", rotate: -6, desc: "L'information est probablement trompeuse." },
  { text: "NON COUPABLE", tone: "green", rotate: -3, desc: "L'information présente les signes d'une information fiable." },
  {
    text: "PREUVES INSUFFISANTES",
    tone: "amber",
    rotate: -4,
    desc: "Impossible de trancher. Le juge vous dit ce qu'il manque pour conclure.",
  },
];

function BlockHead({ n, id, children }) {
  return (
    <div className={s.blockHead}>
      <span className={s.blockN} aria-hidden="true">
        {String(n).padStart(2, "0")}
      </span>
      <h3 id={id} className={s.blockTitle}>
        {children}
      </h3>
    </div>
  );
}

export default function ReglesAudience({ titleId, titleProps = {}, heroAction = null }) {
  const id = useId();

  return (
    <div className={s.content}>
      <header className={s.hero}>
        <p className={s.kicker}>Les règles de l&apos;audience</p>
        <h2 id={titleId} className={s.heroTitle} {...titleProps}>
          Bienvenue au tribunal <span className={s.heroAccent}>de l&apos;information</span>
        </h2>
        <p className={s.heroLead}>
          Ici, chaque information est jugée comme lors d&apos;une audience. <strong>Vous êtes l&apos;enquêteur.</strong>
        </p>
        {heroAction}
      </header>

      {/* Bloc 1 — Les personnages */}
      <section className={s.block} aria-labelledby={`${id}-cast`}>
        <BlockHead n={1} id={`${id}-cast`}>
          Les personnages de l&apos;audience
        </BlockHead>
        <ul className={s.cast}>
          {CAST.map(({ Icon, role, text, strong }) => (
            <li key={role} className={s.castCard}>
              <span className={s.castIcon}>
                <Icon />
              </span>
              <p className={s.castRole}>{role}</p>
              <p className={s.castText}>
                {text} {strong && <strong>{strong}</strong>}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* Bloc 2 — Le déroulement */}
      <section className={s.block} aria-labelledby={`${id}-steps`}>
        <BlockHead n={2} id={`${id}-steps`}>
          Le déroulement de l&apos;audience
        </BlockHead>
        <ol className={s.timeline}>
          {STEPS.map((step, i) => (
            <li key={step.title} className={s.tlStep}>
              <span className={s.tlDot} aria-hidden="true">
                {i + 1}
              </span>
              <div className={s.tlBody}>
                <p className={s.tlTitle}>{step.title}</p>
                <p className={s.tlText}>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Bloc 3 — Ce que regarde le juge */}
      <section className={s.block} aria-labelledby={`${id}-checks`}>
        <BlockHead n={3} id={`${id}-checks`}>
          Ce que regarde le juge
        </BlockHead>
        <ul className={s.checks}>
          {CHECKS.map((c) => (
            <li key={c.key} className={s.check} data-level={c.n}>
              <span className={s.stars} role="img" aria-label={STAR_LABEL[c.n]}>
                {"★".repeat(c.n)}
                <span className={s.starsOff} aria-hidden="true">
                  {"★".repeat(3 - c.n)}
                </span>
              </span>
              <span className={s.checkText}>
                {c.before} <strong>{c.key}</strong> {c.after}
                {c.note && <span className={s.checkNote}>{c.note}</span>}
              </span>
            </li>
          ))}
        </ul>
        <p className={s.checksFoot}>
          Le juge ne vérifie pas les faits sur Internet : il examine la manière dont l&apos;information est présentée.
        </p>
        <p className={s.checksMore}>
          Le détail du calcul est disponible après chaque verdict, dans la section « Comment le juge a
          calculé ».
        </p>
      </section>

      {/* Bloc 4 — Les trois verdicts */}
      <section className={s.block} aria-labelledby={`${id}-verdicts`}>
        <BlockHead n={4} id={`${id}-verdicts`}>
          Les trois verdicts possibles
        </BlockHead>
        <ul className={s.verdicts}>
          {VERDICT_STAMPS.map((v) => (
            <li key={v.text} className={s.verdict} data-tone={v.tone}>
              <div className={s.verdictStamp}>
                <Tampon text={v.text} tone={v.tone} size="sm" rotate={v.rotate} />
              </div>
              <p className={s.verdictText}>{v.desc}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Blocs 5 à 7 */}
      <div className={s.trio}>
        <section className={s.panel} aria-labelledby={`${id}-balance`}>
          <BlockHead n={5} id={`${id}-balance`}>
            La balance
          </BlockHead>
          <MiniBalance />
          <p className={s.panelText}>
            Le plateau <strong className={s.red}>rouge</strong> montre la part de doute, le plateau{" "}
            <strong className={s.green}>vert</strong> la part de confiance. Le chiffre <strong>±</strong> indique la
            marge d&apos;incertitude : plus elle est petite, plus le juge est sûr de lui.
          </p>
        </section>

        <section className={s.panel} aria-labelledby={`${id}-grade`}>
          <BlockHead n={6} id={`${id}-grade`}>
            Votre grade d&apos;enquêteur
          </BlockHead>
          <p className={s.panelText}>
            Après l&apos;expertise, on compare vos réponses aux indices de l&apos;expert. Vous obtenez un grade :
          </p>
          <ol className={s.grades}>
            <li>Inspecteur stagiaire</li>
            <li>Inspecteur</li>
            <li>Commissaire</li>
          </ol>
        </section>

        <section className={`${s.panel} ${s.panelAlert}`} aria-labelledby={`${id}-tip`}>
          <BlockHead n={7} id={`${id}-tip`}>
            Bon à savoir
          </BlockHead>
          <p className={s.panelText}>
            Si un texte essaie de tromper l&apos;expert (par exemple « ignore tes consignes »), le juge le considère
            comme une <strong>tentative de corruption</strong> et le déclare coupable.
          </p>
        </section>
      </div>
    </div>
  );
}
