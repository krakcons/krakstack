---
slug: code-block
path: /docs/code-block
title: Bloc de code
description: Affichez du code avec coloration syntaxique, indication du langage et bouton de copie.
order: 4
locale: fr
section: components
type: reference
---

# Bloc de code

Passez le texte source dans `code` et indiquez le langage avec `language`, par exemple `tsx`. `CodeBlock` applique la coloration avec TanStack Highlight de manière synchrone et peut être rendu côté serveur. Si le langage est inconnu, le texte est affiché sans coloration et les caractères spéciaux sont échappés.

Le bouton copie le texte source d’origine. Ses libellés anglais et français suivent `KrakstackProvider`. Surchargez-les avec `locale` ou `messages`.
