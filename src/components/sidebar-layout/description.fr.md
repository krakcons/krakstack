---
slug: sidebar-layout
path: /docs/sidebar-layout
title: Disposition avec barre latérale
description: Créez une structure d’application TanStack Router avec une navigation groupée.
order: 4
locale: fr
section: components
type: reference
---

# Disposition avec barre latérale

Utilisez `SidebarLayout` comme structure d’une route TanStack Router. Fournissez les groupes de navigation dans `groups` et ajoutez les contrôles de l’application dans `sidebarHeader`, `sidebarFooter` ou `headerActions`. Le contenu provient de `children` ou, à défaut, de la route enfant.

Les liens de section restent actifs sur leurs sous-routes. Utilisez `exact: true` pour qu’un lien de vue d’ensemble ne reste pas actif sur toutes les sous-pages. Les paramètres de recherche ne changent pas la sélection et les liens externes ne deviennent jamais actifs.

La démonstration affiche `SidebarPageHeader`, qui propose un titre, une description, un badge et des actions. Placez la barre latérale complète dans une route de haut niveau, plutôt que dans une autre structure d’application.

Avec Effect UI HTML, transmettez le chemin courant du routeur dans `currentPath` et rendez la page active dans l’emplacement `content`. Fournissez l’en-tête, le pied de page et les actions dans leurs emplacements respectifs.
