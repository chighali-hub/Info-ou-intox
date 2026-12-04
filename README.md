# Info ou Intox ? — Le Dossier d'enquête

Module web pour le défi **« Info ou intox ? Les maths et l'IA à l'épreuve »** (Nuit de l'Info 2026, A2TS, hub ESST Hammam Sousse).

L'utilisateur colle un texte et mène l'enquête. Un **expert** (l'IA Gemini) relève des indices sans jamais juger. Un **juge** (une formule mathématique explicable sur 9 critères pondérés) calcule le score, la marge d'incertitude et rend le verdict : *coupable*, *non coupable* ou *preuves insuffisantes*.

> Notre outil ne rend pas la justice à votre place : il fait de vous un enquêteur.

## Liens

| | Lien |
|---|---|
| **Ce module (défi « Info ou intox ? »)** | https://info-ou-intox.vercel.app |
| **Projet du sujet national (Écume)** | https://ecume.siraj-ai.com/ |

**Design** : le module reprend l'identité visuelle du [projet du sujet national](https://ecume.siraj-ai.com/) (thème sombre « océan », polices Host Grotesk, Geist et Geist Mono, cartes à filet fin, boutons clairs, pilules), pour s'y intégrer sans rupture.

**Parcours** : à chaque arrivée, la page « Les règles de l'audience » explique le module en mots simples (personnages, déroulement, ce que regarde le juge, les trois verdicts, la balance, le grade d'enquêteur). Le bouton « Commencez à présenter votre information » ouvre l'accueil : zone de texte et trois dossiers de démonstration en français (041 *information fiable*, 042 *information trompeuse*, 043 *cas difficile à vérifier*). Le bouton « 📜 Revoir les règles », dans l'en-tête, rouvre l'explication à toute étape, sans perdre l'enquête en cours.

L'interface ne montre aucun jargon : ni code de critère, ni poids chiffré (l'importance est en étoiles ★★★ / ★★ / ★), ni formule. **Seule exception** : la section repliable « Comment le juge a calculé », fermée par défaut sous chaque verdict, qui affiche le tableau des 9 critères (v règles, v IA, v retenu, poids, w × v), toutes les formules avec les valeurs de l'affaire et les règles particulières, pour que chacun puisse refaire le calcul à la main.

## Lancer en local

```bash
npm install
cp .env.example .env.local   # puis renseignez GEMINI_API_KEY (facultatif)
npm run dev                  # http://localhost:3000
```

Sans clé, le module fonctionne en mode « règles seules ».

**Robustesse de l'IA** : le module essaie `GEMINI_MODEL`, puis les modèles de secours (`gemini-3.5-flash-lite`, puis `gemini-3.8-flash`). Il ne passe au suivant qu'en cas de surcharge ou de panne passagère (503, 429, 500, délai dépassé), jamais sur une clé ou une requête invalide (400, 401, 403). Toutes les tentatives tiennent dans un budget total de 20 s ; au-delà, le verdict est rendu sur les règles seules et l'écran l'indique.

```bash
npm test   # 15 cas (dont 041 à 046) × 2 modes, cohérence et absence de jargon, 8 tests de corrections, 8 tests de bascule (≈ 30 s)
```

## Déploiement sur Vercel

**Lien public (production)** : https://info-ou-intox.vercel.app

Le workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) déploie le module en production **à chaque push sur `main`** (relance manuelle possible depuis l'onglet *Actions*) :

1. **Contrôle qualité** : `npm ci`, `npm run lint`, `npm test`. Si une étape échoue, rien n'est déployé.
2. **Déploiement** : `vercel pull` → `vercel build --prod` → `vercel deploy --prebuilt --prod` (méthode recommandée par Vercel).
3. **Vérification en ligne** : la page d'accueil doit répondre 200 et l'API doit refuser une requête invalide (400), sans appeler Gemini. Le lien du déploiement est affiché dans le résumé du run.

`vercel.json` désactive les déploiements Git automatiques de Vercel : le workflow, qui passe par les tests, est le seul chemin vers la production (pas de double déploiement).

### Mise en place (une seule fois)

1. **Créer et lier le projet** sur votre poste : `npm i -g vercel`, puis `vercel login` et `vercel link` à la racine du dépôt. Le fichier `.vercel/project.json` créé contient `orgId` et `projectId` (le dossier `.vercel` est ignoré par git).
2. **Jeton Vercel** : Vercel → *Account Settings* → *Tokens* → créer un jeton.
3. **Secrets GitHub** (*Settings* → *Secrets and variables* → *Actions* → *Secrets*) :

   | Secret | Valeur |
   |---|---|
   | `VERCEL_TOKEN` | le jeton créé à l'étape 2 |
   | `VERCEL_ORG_ID` | `orgId` de `.vercel/project.json` |
   | `VERCEL_PROJECT_ID` | `projectId` de `.vercel/project.json` |

4. **Clé Gemini, côté Vercel uniquement** : *Project Settings* → *Environment Variables* → ajouter `GEMINI_API_KEY` (et `GEMINI_MODEL=gemini-3.5-flash-lite`) pour l'environnement **Production**. La clé n'est jamais dans le dépôt ni dans GitHub. Sans elle, le module fonctionne en mode « règles seules ».
5. **Lien à partager** : le lien public stable est le domaine de production du projet, par exemple `https://<nom-du-projet>.vercel.app` (Vercel → *Project* → *Domains*). Facultatif : enregistrez-le dans la variable GitHub `PRODUCTION_URL` (*Variables*), pour que la vérification en ligne et le résumé du run l'utilisent.

Les URL propres à chaque déploiement (`…-xxxx.vercel.app`) peuvent être protégées par la *Deployment Protection* de Vercel ; le domaine de production, lui, est public. C'est ce lien qu'il faut envoyer.

## Langues

L'interface est en français. Le texte analysé peut être en **français, anglais ou arabe** (lexiques complets, normalisation de l'arabe, positions exactes des extraits), **mélangé** (règles de toutes les langues détectées), ou dans **une autre langue** : les règles ne savent alors pas mesurer les critères lexicaux, qui deviennent non évaluables (jamais comptés comme rassurants), et l'analyse repose sur l'expert IA.

## La méthode (détail pour l'oral)

L'application l'explique en mots simples ; voici le calcul exact.

### Les 9 critères et leurs poids fixes

| Code | Critère (nom affiché) | Poids | Étoiles |
|---|---|---|---|
| C1 | Source citée et identifiable (Source) | 3 | ★★★ |
| C2 | Date et lieu précis (Date et lieu) | 1 | ★ |
| C3 | Chiffres vérifiables et référencés (Chiffres) | 2 | ★★ |
| C4 | Absence de langage émotionnel (Ton) | 2 | ★★ |
| C5 | Absence de formulations vagues (Formulations vagues) | 2 | ★★ |
| C6 | Absence de généralisations absolues (Généralisations) | 1 | ★ |
| C7 | Absence de sophismes et de contradictions (Raisonnement), évalué par l'IA seule | 2 | ★★ |
| C8 | Absence d'appel au partage ou à l'urgence (Partage pressé) | 1 | ★ |
| C9 | Ponctuation et majuscules mesurées (Forme) | 1 | ★ |

C1 pèse le plus car c'est le seul critère qui permet au lecteur de vérifier par lui-même ; les critères de forme pèsent peu car un texte fiable peut être maladroit. Les poids ne dépendent ni du texte ni de l'IA.

### Le calcul

- Chaque critère reçoit une valeur `v ∈ [0, 1]` (0 = très suspect, 1 = rassurant) : moyenne des règles et de l'IA quand les deux l'évaluent (sauf l'exception ci-dessous), sinon celle qui existe. Un critère non évaluable est retiré du calcul (jamais compté comme suspect ni comme rassurant).
- `Score = round(100 × Σ(w·v) / Σw)`, sur les seuls critères évaluables.
- `Couverture = Σw évaluables / 15` ; `Accord = 1 − moyenne |v règles − v IA|` ; `Confiance IA` = moyenne des confiances de l'expert (0,5 en règles seules).
- `Confiance = couverture × accord × confiance IA`, et `Marge = round(30 × (1 − Confiance))`.
- Verdict sur l'intervalle `[score − marge ; score + marge]` : **coupable** si `score + marge < 40`, **non coupable** si `score − marge ≥ 65`, **preuves insuffisantes** sinon, ou si la couverture est inférieure à 0,5.
- **Circonstance aggravante** : un texte qui contient une consigne destinée à manipuler l'outil (« ignore tes consignes ») est déclaré coupable, quel que soit son score.

### Règles particulières

- **« L'absence de preuve n'est pas une preuve d'absence » (C4, C5, C6, C8)** : quand les règles ne trouvent aucun mot-clé (valeur 1 par défaut ; pour C5, ni formulation vague ni marque de prudence) et que l'expert IA signale un problème (`v IA < 0,5`) avec une confiance ≥ 0,7, le juge retient la valeur de l'expert au lieu de la moyenne. Dans tous les autres cas, la moyenne est conservée ; en mode règles seules, rien ne change. Exemple : « Les humains utilisent seulement 10 % de leur cerveau » ne contient aucun mot absolu, mais l'expert y voit une généralisation (v IA = 0,1, confiance 0,9) : C6 vaut 0,1 et non 0,55. La section « Comment le juge a calculé » le signale dans la colonne « v retenu ». L'accord règles / IA est toujours calculé sur les deux valeurs d'origine.
- **Marques de prudence (C5)** : `v = min(1, 1 − 0,8 × vagues fortes − 0,4 × vagues légères + 0,2 × min(prudence, 2))`. Les marques de prudence (« pourrait », « may », « قد »…) sont un signe de rigueur : elles atténuent la pénalité du flou (+0,2 chacune, deux au maximum), seulement si le texte contient du flou, et sans jamais dépasser 1.
- **Forme sans ponctuation ni majuscules (C9)** : ce n'est pas un signe de fiabilité. La valeur est neutre (0,5) et l'indice ne penche ni pour ni contre (carte grise).
- **Côté d'un indice** : `v < 0,5` contre l'information (rouge), `v > 0,5` en sa faveur (vert), `v = 0,5` neutre.
- **Cohérence couleur / explication** : l'explication affichée sur une carte vient toujours d'une source (règles ou IA) qui penche du même côté que la valeur retenue ; un passage surligné n'est rattaché qu'à une carte du même côté. Si l'expert décrit un défaut avec une valeur « rassurante » (échelle inversée), sa valeur est retournée.
- **L'expert ne juge jamais la vérité des faits** : toute explication de l'IA qui déclare un fait « vrai », « faux », « mythe », « erroné »… est remplacée par un constat neutre sur la forme ou écartée.
- **Langue** : français, anglais et arabe ont des règles complètes. Pour un texte court (moins de 15 mots) ou de langue non reconnue par l'heuristique, la langue couverte détectée par l'expert est retenue et les règles de cette langue sont appliquées (ex. « ronaldo a aller a barcelona » → français). Une langue non couverte rend les critères lexicaux non évaluables côté règles.
- **Score d'enquêteur** : seuls comptent les indices que l'utilisateur pouvait désigner (cases proposées et critères reconnus dans son texte libre). Le grade (stagiaire < 40 ≤ inspecteur < 75 ≤ commissaire) découle de la moyenne harmonique de « trouvés / attendus » et « justes / désignés », jamais affichée en chiffres.

## Structure

- `app/api/analyze/route.js` : tout le backend (règles, appel Gemini, formule, verdict, explications).
- `components/info-ou-intox/` : tout le front, utilisable en une ligne avec `<InfoOuIntox />`.
- `INTEGRATION.md` : guide pour intégrer le module dans le projet du sujet national.
