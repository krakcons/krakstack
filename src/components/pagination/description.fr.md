---
slug: pagination
path: /docs/pagination
title: Pagination
description: Changez de page ou de taille de page et affichez le nombre de résultats.
order: 4
locale: fr
section: components
type: reference
---

# Pagination

`Pagination` affiche des commandes de pagination pour les listes et les tableaux. L’application fournit `page` (indice commençant à zéro), `pageCount`, `pageSize` et `totalRows`, puis décide quels résultats charger. Revenez à une page valide lorsqu’un filtre ou un changement de taille réduit le nombre de pages.

Utilisez `compact` dans un panneau étroit, `selectedRows` pour afficher le nombre d’éléments sélectionnés ou `showResults={false}` si le total est déjà visible. Les libellés anglais et français suivent `KrakstackProvider`. Surchargez-les avec `locale` ou `messages`.
