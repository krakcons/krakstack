Définissez une seule fois les données, les formes et les échelles avec TanStack Charts. Dans React, utilisez directement `Chart` de `@tanstack/charts/react` : KrakStack ne fournit pas de composant React supplémentaire. Dans une vue Effect UI HTML, appelez `Chart(h, { definition, ariaLabel, height })`.

## Définir le graphique

Enregistrez cette définition de barres groupées dans `spending-by-day.ts`, un dossier au-dessus de l’exemple de la plateforme. L’aperçu s’inspire de l’[exemple de barres groupées shadcn de TanStack](https://tanstack.com/charts/catalog/charts/128-shadcn-bar-multiple) et ajoute une infobulle par groupe.

```ts
import { barY, defineChart, group, type ChartTheme } from "@tanstack/charts";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";

const rows = [
  { day: "1 sept.", category: "Alimentation", amount: 42 },
  { day: "1 sept.", category: "Transport", amount: 18 },
  { day: "2 sept.", category: "Alimentation", amount: 24 },
  { day: "2 sept.", category: "Transport", amount: 38 },
];

export const makeSpendingByDay = (theme: ChartTheme) =>
  defineChart({
    marks: [
      barY(rows, {
        x: "day",
        y: "amount",
        z: "category",
        color: "category",
        layout: group(),
        radius: { end: 4 },
      }),
    ],
    scales: {
      x: { scale: () => scaleBand().padding(0.2) },
      y: { scale: scaleLinear, grid: true },
    },
    color: { domain: ["Alimentation", "Transport"] },
    theme,
    focus: "group-x",
    tooltip,
  });
```

## Empiler les barres

Pour afficher une barre par jour, importez `stack` à la place de `group` et remplacez `layout: group()` par `layout: stack({ order: ["Alimentation", "Transport"] })`. Utilisez `radius: { end: 4 }` pour arrondir uniquement le sommet de chaque pile, sans laisser d’espace entre les segments. La barre entière représente le total quotidien, et chaque segment coloré montre la part d’une catégorie. Dans l’aperçu, les préréglages Standard et Ressort utilisent `motionFromZero` pour faire croître toute la pile depuis zéro.

## Utiliser le thème de l’application

Importez `shadcnTheme` de `@krak-stack/registry/charts/react` ou `effectcnTheme` de `@krak-stack/registry/charts/html`. Ces thèmes facultatifs utilisent `--foreground` pour le texte principal, `--muted-foreground` pour les libellés des graduations, `--border` pour les lignes de grille et `--chart-1` à `--chart-5` pour les couleurs des séries. Définissez ces variables dans vos thèmes clair et sombre; le SVG suit les changements par CSS. Le fond du graphique est transparent.

## Rendu et accessibilité

Par défaut, les aperçus utilisent `standardChartMotion` de `@krak-stack/registry/charts/motion`. Ce moteur de rendu fonctionne sur les deux plateformes et utilise `motion()` de TanStack avec une transition de 240 ms et décélération. Les infobulles héritent de la transition. Pour désactiver uniquement leur animation, réglez `tooltip.motion` à `false` dans la définition du graphique. Le moteur respecte la préférence de réduction des animations, n’anime pas les redimensionnements et ne rejoue pas l’apparition d’un SVG rendu sur le serveur.

Le menu **Animation** permet de comparer Standard, Ressort (`springChartMotion`), Fondu et interpolation (`liteChartMotion`), ou Aucune. Importez ces deux préréglages depuis le même point d’entrée `/charts/motion`. **Relancer le rendu** rejoue l’animation d’entrée avec les données actuelles. **Données en direct** actualise les montants toutes les deux secondes sans recréer les graphiques. Désactivez ce mode pour conserver les valeurs actuelles.

Pour faire croître toute une pile depuis zéro plutôt que chaque segment depuis sa propre base, utilisez `motionFromZero(springChartMotion)` comme moteur de rendu. Importez les deux depuis `@krak-stack/registry/charts/motion`. L’adaptateur conserve la transition du moteur qu’il enveloppe. Passez `{ axis: "x" }` pour les barres horizontales ou `{ markIds: ["votre-id"] }` pour limiter l’effet à certaines séries de barres.

Passez explicitement la propriété `renderer` sur l’une ou l’autre plateforme pour activer les animations. Pour utiliser le rendu SVG standard, omettez `renderer` dans Effect UI HTML ou importez `Chart` de `@tanstack/charts/react` dans React.

L’adaptateur HTML réserve la hauteur indiquée sur le serveur, puis monte le SVG interactif dans le navigateur. La largeur suit celle du conteneur. Réutilisez la définition tant que les données et les options ne changent pas, puis passez une nouvelle définition si nécessaire.

Donnez au graphique un `ariaLabel` descriptif. Si les valeurs exactes sont nécessaires, ajoutez un tableau ou un résumé textuel.
