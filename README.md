# Contaminants alimentaires — Règlement (UE) 2023/915

Trouver, **pour un produit donné**, les teneurs maximales en contaminants qui le concernent.

- **Par produit** : « datte » → frais, séché, sirop, avec une carte par contaminant.
- **Changements à venir** : teneurs qui changent dans les 3 prochains mois, avec les produits concernés.
- **Tout le règlement** : filtre par mots, par famille, sélection et export.
- Valeur **en vigueur au jour de la consultation** ; les changements à venir sont signalés.
- Export Excel / CSV, impression, FR / EN, thème clair / sombre, adresses partageables.

> Le rattachement d'un produit aux lignes du règlement est une aide à la recherche, pas un texte officiel.
> Vérifiez le libellé affiché, ses exclusions et le [texte consolidé](https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:32023R0915).
> Les notes de bas de page du règlement (définitions des catégories) ne sont pas reprises dans l'application.

## Démarrer

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # contrôle des données et du catalogue
npm run lint
npm run build   # dossier dist/
```

## Données

| Fichier | Rôle |
|---|---|
| `data/limits.json` | **Généré** depuis le texte consolidé officiel (FR et EN). Ne pas modifier à la main. |
| `src/data/foods.ts` | Catalogue produit → lignes du règlement. Maintenu à la main. |
| `regulation-state.json` | Actes et version consolidée détectés par la veille. |

## Quand le règlement change

La veille GitHub Actions (chaque lundi) ouvre une Issue. Ensuite :

1. `npm run data` régénère `data/limits.json` pour la nouvelle version consolidée.
2. `npm test` signale les lignes nouvelles à rattacher dans `src/data/foods.ts` et les valeurs témoins modifiées.
3. Relire le diff de `data/limits.json`, puis reconstruire et déployer.
