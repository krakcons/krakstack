---
slug: markdown
path: /docs/markdown
title: Markdown
description: Compilez le Markdown sur un serveur Bun et affichez le résultat avec React.
order: 4
locale: fr
section: libraries
type: reference
createdAt: "2026-08-27"
updatedAt: "2026-12-14"
---

# Markdown

Exécutez `compileMarkdown` depuis `@/lib/markdown/server` sur un serveur Bun ou à l’étape de compilation. Le compilateur échappe le HTML brut, restreint les URL des liens et des images, et extrait les blocs de code. Transmettez les résultats `html` et `codeBlocks` ensemble à `MarkdownContent`, qui utilise `CodeBlock` pour la coloration syntaxique. Ne transmettez pas de HTML non fiable directement au composant.

L’installation du code source fournit le compilateur et le moteur de rendu choisi. Importez le composant depuis `@/components/markdown/react` ou `@/components/markdown/html` ; l’ancien chemin `@/lib/markdown/content` reste disponible pour React. Les points d’entrée npm contiennent les moteurs de rendu, pas le compilateur Bun.

## Onglets

Un bloc `tabs` contient une liste YAML. Chaque champ `label` nomme un onglet et chaque champ `markdown` contient du Markdown standard. Utilisez une clôture externe plus longue si un onglet contient du code clôturé. Les groupes d’onglets imbriqués ne sont pas pris en charge.

~~~~text
````tabs
- label: Paquet
  markdown: |
    ```sh
    bun add @krak-stack/registry
    ```
- label: Code source
  markdown: |
    ```sh
    bunx shadcn@latest add @krak-stack/markdown
    ```
````
~~~~

````tabs
- label: Paquet
  markdown: |
    ```sh
    bun add @krak-stack/registry
    ```
- label: Code source
  markdown: |
    ```sh
    bunx shadcn@latest add @krak-stack/markdown
    ```
````
