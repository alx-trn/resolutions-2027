#!/bin/sh
# Construit l'app et remplace le contenu de la branche gh-pages.
set -e
npm test
npm run build
depot=$(git remote get-url origin)
version=$(git rev-parse --short HEAD)
dossier=$(mktemp -d)
git clone -q --depth 1 --branch gh-pages "$depot" "$dossier"
git -C "$dossier" rm -rq --ignore-unmatch .
cp -r dist/. "$dossier"
touch "$dossier/.nojekyll"
git -C "$dossier" add -A
git -C "$dossier" diff --cached --quiet && { echo "Le site est déjà à jour."; exit 0; }
git -C "$dossier" commit -qm "Site construit depuis $version"
git -C "$dossier" push -q origin gh-pages
echo "Site envoyé."
