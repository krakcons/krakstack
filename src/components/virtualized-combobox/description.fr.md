---
slug: virtualized-combobox
path: /docs/virtualized-combobox
title: "Liste déroulante virtualisée"
description: "Recherchez et sélectionnez des options dans une liste virtualisée."
order: 4
locale: fr
section: components
type: reference
---

# Liste déroulante virtualisée

## Vue d’ensemble

Ajoutez `description`, `imageSrc` ou `icon` directement à chaque option. L’image a priorité sur l’icône. En React, `icon` accepte un nœud React ; dans Effect UI HTML, il accepte une fonction de rendu d’icône Lucide.

`VirtualizedCombobox` accepte la sélection simple ou multiple. Fournissez des identifiants stables pour les options et contrôlez la recherche dans l’application si les résultats proviennent d’un serveur. Les libellés et le déclencheur peuvent être personnalisés sans remplacer la gestion du clavier.

En HTML, `ValueChanged` transmet des identifiants. Conservez les options sélectionnées dans l’application, même si elles ne figurent pas dans les derniers résultats. `SearchChanged` et `OpenChanged` demandent la mise à jour des propriétés contrôlées correspondantes. Si le serveur filtre déjà les options, utilisez `filter: "none"`. Utilisez `triggerLabel` pour changer le texte du bouton. Les déclencheurs et les options au rendu personnalisé, ainsi que la référence au virtualiseur TanStack, sont réservés à React. Pour personnaliser le libellé du nombre de sélections avec `messages` en HTML, utilisez une chaîne contenant `{count}`.
