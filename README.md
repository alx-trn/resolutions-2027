# Résolutions 2027

Application web en français pour tenir ses résolutions, sur mobile, tablette et PC.

## Lancer en local

```sh
npm install
npm run dev
```

`npm run build` vérifie les types puis construit l'app dans `dist/`.
`npm run build:apercu` produit un aperçu en un seul fichier dans `dist-apercu/`.

## Où se trouve quoi

- `src/scene/` : les décors dessinés et les particules (neige, pétales, feuilles, lumière)
- `src/styles.css` : les couleurs de chaque ambiance, puis la mise en page
- `src/theme.ts` : le choix de l'ambiance et de la saison
- `src/logic.ts` : séries, jokers, gouttes et niveaux (testé par `npm test`)
- `src/store.ts` : lecture et écriture des données
- `src/catalogue.ts` : les idées de résolutions
- `src/pages/` : les écrans

## Avancement

1. Base et design
2. Aujourd'hui et Résolutions
3. Jardin et Bilan
4. Interactions
5. Hors-ligne et mise en ligne
