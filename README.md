# Résolutions 2027

Application web en français pour tenir ses résolutions, sur mobile, tablette et PC.

## Lancer en local

```sh
npm install
npm run dev
```

`npm run build` vérifie les types puis construit l'app dans `dist/`.
`npm run build:apercu` produit un aperçu en un seul fichier dans `dist-apercu/`.

`scripts/parcours.mjs`, `jardin.mjs`, `interactions.mjs`, `hors-ligne.mjs`, `mobile.mjs` et `synchro.mjs` rejouent l'app dans Chrome. Le dernier demande les émulateurs Firebase et une version construite avec `npx vite build --mode emulateur`.

Le site est servi par GitHub Pages depuis la branche `gh-pages`, qui contient le résultat de `npm run build`. `npm run publier` la met à jour.

## Où se trouve quoi

- `src/scene/` : les décors dessinés et les particules (neige, pétales, feuilles, lumière)
- `src/styles.css` : les couleurs de chaque ambiance, puis la mise en page
- `src/theme.ts` : le choix de l'ambiance et de la saison
- `src/logic.ts` : séries, jokers, gouttes et niveaux (testé par `npm test`)
- `src/store.ts` : lecture et écriture des données
- `src/cloud.ts` : connexion et synchronisation Firebase, chargées à la demande
- `src/merge.ts` : réunion de deux appareils dans un même compte
- `firestore.rules` : chaque compte ne voit que ses données (à recopier dans la console Firebase)
- `src/install.ts` : installation, mode hors-ligne et mises à jour
- `scripts/sw.js` : modèle du service worker, complété par `vite.config.ts` à chaque construction
- `src/catalogue.ts` : les idées de résolutions
- `src/pages/` : les écrans

## Avancement

1. Base et design
2. Aujourd'hui et Résolutions
3. Jardin et Bilan
4. Interactions
5. Hors-ligne et mise en ligne
6. Refonte de la version téléphone (moins de 720 px)
