---
title: Island
description: Intégrez React dans Effect UI HTML, ou Effect UI HTML dans React.
section: services
order: 10004
createdAt: 2026-12-18
---

# Island

Utilisez un îlot lorsqu’une partie de la page nécessite un autre moteur de rendu. Le chemin d’importation indique le **moteur hôte** : `island/html` pour les pages Effect UI HTML et `island/react` pour les pages React.

## React dans Effect UI HTML

Passez un composant React et ses props à `ReactIsland` dans votre vue Effect UI HTML. Le composant s’affiche dans le navigateur et sa racine React est démontée lorsque l’élément hôte est retiré. Utilisez `lazy()` de React pour charger le composant séparément.

```ts
import { ReactIsland } from "@krak-stack/registry/island/html";
import { Widget } from "./react-widget";

// Dans une vue Effect UI HTML :
ReactIsland(h, {
  component: Widget,
  props: { title: "Exemple" },
});
```

Ajoutez les fournisseurs React nécessaires à l’intérieur de l’îlot. Les props sont mises à jour sans remonter la racine React. Utilisez une nouvelle clé d’élément pour réinitialiser l’état local.

## Effect UI HTML dans React

Préparez le montage du composant Effect UI HTML avec `makeEffectHtmlIslandMount`. Créez-le hors de la fonction de rendu React si les paramètres sont fixes, ou utilisez `useMemo` s’ils changent.

```tsx
import {
  EffectHtmlIsland,
  makeEffectHtmlIslandMount,
} from "@krak-stack/registry/island/react";
import { Widget } from "./html-widget";

const mount = makeEffectHtmlIslandMount(Widget, {});

export const Page = () => (
  <EffectHtmlIsland
    mount={mount}
    locale="fr"
    messages={{
      fr: {
        loading: "Chargement du composant…",
        failed: "Impossible de charger le composant.",
      },
    }}
  />
);
```

Pour un composant rendu côté serveur, transmettez le résultat `{ html, state }` de `HtmlServer.renderToHtml` dans la prop `rendered`. L’îlot hydrate le HTML et conserve son état lorsque le parent effectue un nouveau rendu.

Les deux îlots acceptent `locale` et un objet `messages` indexé par langue, avec les champs facultatifs `loading` et `failed`. Les messages en français et en anglais sont intégrés.
