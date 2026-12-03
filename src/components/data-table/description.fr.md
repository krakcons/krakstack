---
slug: data-table
path: /docs/data-table
title: "Tableau de données"
description: "Affichez des données tabulaires, avec tri, recherche et pagination en option."
order: 4
locale: fr
section: components
type: reference
---

# Tableau de données

## Effect UI HTML

Fournissez des colonnes et des lignes avec des identifiants stables. Chaque ligne contient un libellé et un objet `cells` indexé par les identifiants de colonne. Le tableau affiche du texte, des nombres, des références, des booléens et des listes. Activez `editable` pour modifier un booléen. Dans une colonne de liste, fournissez `options` pour ajouter des éléments et `allowRemove` pour les retirer.

L’application gère les données et la sélection. Reportez `SelectionChanged` dans `selection.selectedRowIds`. La case d’en-tête sélectionne les lignes sélectionnables actuellement fournies sans effacer celles des autres pages. `CellEditRequested`, `RowActionRequested` et `BulkActionRequested` transmettent des identifiants stables. L’application confirme et enregistre les changements, puis fournit les lignes mises à jour.

Sans `sort`, le tri est local. Pour contrôler le tri, transmettez `sort` et traitez `SortChanged`. Avec `sortMode: "server"`, le tableau conserve l’ordre fourni par l’application. Le menu d’en-tête choisit une seule colonne ou efface le tri.

La démonstration **Gérer les projets** est commune aux deux plateformes. La démonstration avancée est réservée à React. HTML ne fournit pas la recherche, les filtres, la pagination, la virtualisation, les regroupements, la galerie, l’export, les préférences de colonnes, le redimensionnement, la réorganisation, le rendu personnalisé React, le formatage avancé des dates, les clics sur les lignes ni les actions imbriquées sur les éléments de liste.

## Vue d’ensemble

`DataTable` s’appuie sur un atome Effect pour gérer l’état du tableau. Définissez vos colonnes et activez seulement les options nécessaires : tri, recherche, pagination, sélection, regroupement ou vue galerie. Pour un jeu de données distant, appliquez les filtres, le tri et la pagination côté serveur. La virtualisation limite le nombre de lignes rendues.
