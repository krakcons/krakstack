---
title: Éléments du registre
description: Générez des pages Docs à partir des descriptions, des exemples d’utilisation, des aperçus et des données d’installation.
section: services
order: 10003
createdAt: 2026-12-14
---

# Éléments du registre

Utilisez `@krak-stack/registry/docs/registry` dans votre script de compilation Bun. Il génère les pages que `Docs.layer({ contentDir })` sert avec les pages Markdown rédigées à la main. Les dossiers sources des éléments ne sont pas nécessaires en production.

## Générer les pages

Pour des composants distribués uniquement par npm, indiquez le dossier des composants dans `itemsDir` et définissez `packageName`. Par exemple, KrakStack Auth peut générer les pages de son SDK :

```ts
import { NodeRuntime, NodeServices } from "@effect/platform-node";
import { Effect } from "effect";
import {
  loadDocsItems,
  writeDocsItems,
} from "@krak-stack/registry/docs/registry";

NodeRuntime.runMain(
  Effect.gen(function* () {
    const pages = yield* loadDocsItems({
      itemsDir: "packages/sdk/src/components",
      packageName: "@krak-stack/auth",
      platforms: [
        { name: "React", value: "react" },
        { name: "HTML", value: "html" },
      ],
    });
    yield* writeDocsItems("public/content", pages);
  }).pipe(Effect.provide(NodeServices.layer)),
);
```

Exécutez le script depuis la racine du projet avant la compilation. Configurez le [service Docs](/fr/docs/docs) pour qu’il lise ce même dossier de contenu. Le script ne remplace que le sous-dossier généré `_registry` et refuse les conflits avec les pages rédigées à la main.

Le script inscrit les commandes d’installation, les exemples d’utilisation et les dépendances déclarées dans le registre directement dans le Markdown généré. Docs les affiche sans panneau propre à la route. Passez `{ includeSetup: false }` en troisième argument uniquement si votre site affiche déjà ses propres panneaux d’installation.

## Définir les métadonnées localisées

Placez les métadonnées communes dans `registry-item.json` et gardez `description.en.md` et `description.fr.md` en Markdown sans en-tête YAML. Le champ `name` sert d’identifiant à la page. Placez les deux traductions directement dans `meta.title` et `meta.description` :

```json
{
  "$schema": "https://ui.shadcn.com/schema/registry-item.json",
  "name": "signin",
  "type": "registry:component",
  "meta": {
    "title": { "en": "Sign in", "fr": "Connexion" },
    "description": { "en": "Render a sign-in form.", "fr": "Affichez un formulaire de connexion." },
    "section": "components",
    "order": 1
  }
}
```

Pour une page nommée `invite.description.fr.md`, utilisez `invite.registry-item.json`. Définissez `meta.slug` uniquement si l’identifiant de la page diffère du nom de l’élément. Si vous définissez aussi les champs `title` ou `description` à la racine pour shadcn, gardez-les sous forme de chaînes.

## Ajouter les commandes shadcn

Pour activer ces commandes, passez `registry: { path: "registry.json", namespace: "@example" }` à `loadDocsItems`. Pour chaque plateforme, le chargeur cherche `<élément>-<value>` dans cet index. Définissez `registrySuffix: ""` pour une plateforme qui utilise l’élément sans suffixe. Si le nom de base de l’élément diffère de l’identifiant de la page, indiquez-le dans `meta.install.registryItem`. Pour une installation uniquement via npm, omettez l’option `registry` et ne publiez pas l’élément dans un registre shadcn.

## Ajouter des exemples et des aperçus

Placez `description.en.md` et `description.fr.md` à la racine du composant. Placez les aperçus et les exemples dans les dossiers propres à chaque plateforme : `react/preview.tsx`, `react/usage.tsx`, `html/preview.ts` et `html/usage.ts`. Pour un fichier nommé `invite.description.fr.md`, utilisez aussi le préfixe `invite.` pour les aperçus et les exemples. Les anciens noms de fichiers comme `react.preview.tsx` restent compatibles, mais les fichiers des dossiers de plateforme ont priorité.

Le chargeur ne recherche que les plateformes indiquées. Pour un projet HTML uniquement, passez `platforms: [{ name: "HTML", value: "html" }]`. `value` est le nom du dossier de la plateforme et `name` le libellé affiché. Omettez `platforms` pour ignorer cette recherche.

La page utilise des [onglets Markdown](/fr/docs/markdown#onglets) quand plusieurs plateformes ont du contenu. Pour les aperçus statiques, utilisez des images Markdown. Pour un aperçu interactif, l’onglet généré porte une clé `preview`. Docs pour React peut retrouver le composant déjà enregistré par l’application avec `options.previewTabs.render`. Sans cette fonction, le même Markdown affiche toujours l’installation et l’utilisation. Le chargeur n’importe ni n’exécute les aperçus.

Utilisez le `previewFile` de la plateforme dans `page.itemExamples` pour retrouver son module dans la table d’imports différés de l’application. `PlatformPreview`, fourni par `@krak-stack/registry/docs/react`, affiche un élément React ou appelle la fonction de montage Effect UI HTML. Docs gère les onglets ; l’application gère les imports et les données de démonstration.

Pour les bibliothèques et les services, utilisez plutôt un fichier commun `usage.ts` et placez les éventuelles variantes d’installation dans `meta.install`. Utilisez `meta.install.imports` pour associer les chemins d’importation des fichiers sources à leurs équivalents npm. Lorsque les deux méthodes sont disponibles, le script génère deux onglets : paquet et code source.
