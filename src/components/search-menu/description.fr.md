---
slug: search-menu
path: /docs/search-menu
title: Menu de recherche
description: Recherchez des pages et des actions dans une palette accessible au clavier.
order: 4
locale: fr
section: components
type: reference
---

# Menu de recherche

`SearchMenu` affiche une palette de commandes avec des résultats groupés. Chaque élément peut comporter une icône, une description, des mots-clés ou un libellé de raccourci. Utilisez `onSelect` sur l’élément pour lancer son action, ou sur le menu pour traiter la sélection au même endroit.

Pilotez l’ouverture avec `open` et `onOpenChange`. Si l’application fournit les résultats, combinez `shouldFilter={false}` avec `query` et `onQueryChange` pour éviter un second filtrage. Si un autre menu gère le raccourci global Commande/Ctrl+K, passez `enableShortcut={false}`.

Les libellés suivent `KrakstackProvider`, sauf si vous passez `locale`. Surchargez les libellés anglais et français avec `messages`.

Avec Effect UI HTML, traitez `Selected` (qui contient l’identifiant du résultat), `OpenChanged` et `QueryChanged`. Si vous pilotez `open` et `query`, appliquez les changements demandés dans le modèle de l’application.
