# Intégrer « Info ou Intox ? » dans le projet du sujet national

Le module est autonome : un dossier de composants pour le front, un seul fichier pour le backend. Il n'ajoute aucune dépendance npm et aucun style global.

## 1. Fichiers à copier

| Rôle | Chemin source | Chemin cible dans le sujet national |
|---|---|---|
| Backend (fichier unique) | `app/api/analyze/route.js` | `app/api/analyze/route.js` |
| Front (dossier complet) | `components/info-ou-intox/` | `components/info-ou-intox/` |
| Modèle de configuration | `.env.example` | à fusionner dans votre `.env.example` |
| Tests (facultatif) | `tests/analyze.test.mjs` | à copier si vous voulez garder `npm test` |

La page « Les règles de l'audience » (premier écran) et la fenêtre « Revoir les règles » font partie du dossier `components/info-ou-intox/` : elles suivent le module sans rien ajouter.

Rien d'autre n'est nécessaire : les lexiques français, anglais et arabe, la détection de langue et la normalisation de l'arabe sont **dans `route.js`** ; la police arabe est chargée par `InfoOuIntox.jsx`.

Si votre projet utilise un dossier `src/`, placez-les sous `src/app/api/analyze/route.js` et `src/components/info-ou-intox/`. Les imports internes du module sont **relatifs**, aucun alias `@/` n'est nécessaire.

Si la route `/api/analyze` est déjà prise, copiez le fichier ailleurs (par ex. `app/api/info-ou-intox/route.js`) et passez la nouvelle URL au composant via `apiUrl`.

## 2. Variables d'environnement

Dans `.env.local` (jamais commité), ou dans les variables de votre hébergeur :

```
GEMINI_API_KEY=votre_cle_google_ai_studio
GEMINI_MODEL=gemini-3.5-flash-lite   # facultatif : modèle essayé en premier
```

- La clé est lue **uniquement** côté serveur dans `route.js`. N'ajoutez jamais le préfixe `NEXT_PUBLIC_`.
- **Bascule entre modèles** : le module essaie `GEMINI_MODEL` (s'il est défini), puis les modèles de secours de `FALLBACK_MODELS` dans `route.js` (`gemini-3.5-flash-lite`, puis `gemini-3.8-flash`), sans doublon.
  - On ne passe au modèle suivant qu'en cas d'erreur **503, 429, 500** ou de **délai dépassé**.
  - Une erreur **400, 401 ou 403** (requête ou clé invalide) n'entraîne aucune nouvelle tentative : verdict sur les règles seules.
  - **Budget total de 20 s** pour toutes les tentatives réunies : chaque tentative reçoit le temps restant.
  - La réponse indique le modèle réellement utilisé (`meta.model`, `null` sans IA) et le nombre de tentatives (`meta.attempts`). Pour changer la liste de secours, modifiez `FALLBACK_MODELS` en tête de `route.js`.
- Sans clé, le module fonctionne quand même : il passe en mode « règles seules » et l'indique à l'écran.

## 3. Afficher le module

Dans n'importe quelle page (Server Component ou Client Component) :

```jsx
import InfoOuIntox from "../components/info-ou-intox/InfoOuIntox"; // adaptez le chemin relatif

export default function Page() {
  return <InfoOuIntox />;
}
```

Props facultatives :

| Prop | Défaut | Rôle |
|---|---|---|
| `apiUrl` | `"/api/analyze"` | URL de la route d'analyse |
| `className` | `""` | classe ajoutée à la racine du module (par ex. pour `min-height: 100vh`) |

## 4. Points de compatibilité

- **Next.js App Router**, React 19, JavaScript. Testé avec Next.js 16.5.
- **Styles** : uniquement des CSS Modules. Toutes les variables (`--ioi-*`) sont déclarées sous la classe racine du module, rien ne fuit vers le reste du site. Aucune modification de `globals.css` n'est requise.
- **Identité visuelle** : le module reprend le design du projet du sujet national (thème sombre « océan », fond `#061218`, cartes `#0c1c22` à filet `#243a42`, accent `#95e4d6`, boutons clairs à rayon 8 px, pilules, surtitres en petites capitales). Les jetons sont dans `styles/tokens.module.css` (variables `--ioi-*`) : pour un ajustement, modifiez-les à cet endroit uniquement.
- **Polices** : les mêmes que le projet (Host Grotesk, Geist, Geist Mono, et IBM Plex Sans Arabic pour les textes en arabe, non préchargée : elle n'est téléchargée que si de l'arabe s'affiche), chargées par `next/font/google` dans `InfoOuIntox.jsx`. Elles sont auto-hébergées au build, sans requête vers Google depuis le navigateur. Si votre page les charge déjà, aucun conflit : le module utilise ses propres variables.
- **Langues** : l'interface est en français ; le texte analysé peut être en français, anglais ou arabe (règles complètes), mélangé, ou dans une autre langue (analyse par l'expert IA seul, critères lexicaux non évaluables par les règles).
- **`cacheComponents`** : si cette option est activée dans votre `next.config`, supprimez les deux lignes `export const runtime` et `export const dynamic` en tête de `route.js` (Next 16 les refuse dans ce mode). Une route `POST` est dynamique de toute façon.
- **HTML** : le module ne crée ni `<main>` ni `<h1>`, pour s'insérer sous la structure de votre page. Ses titres d'écran sont des `<h2>`.

## 5. Vérifier après intégration

```bash
npm run lint && npm run build && npm test
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"text":"CHOQUANT !!! Des experts affirment que boire du café après 18 h rend aveugle. 80 % des gens l'\''ignorent. Partagez vite avant que ce soit supprimé !","answers":{"skipped":true}}'
```

Résultat attendu : `"verdict":"coupable"`.
