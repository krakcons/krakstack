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
updatedAt: "2026-12-02"
---

# Markdown

Exécutez `compileMarkdown` depuis `@/lib/markdown/server` sur un serveur Bun ou à l’étape de compilation. Le compilateur échappe le HTML brut, restreint les URL des liens et des images, et extrait les blocs de code. Transmettez les résultats `html` et `codeBlocks` ensemble à `MarkdownContent`, qui utilise `CodeBlock` pour la coloration syntaxique. Ne transmettez pas de HTML non fiable directement au composant.

L’installation du code source fournit le compilateur et le moteur de rendu choisi. Importez le composant depuis `@/components/markdown/react` ou `@/components/markdown/html` ; l’ancien chemin `@/lib/markdown/content` reste disponible pour React. Les points d’entrée npm contiennent les moteurs de rendu, pas le compilateur Bun.
