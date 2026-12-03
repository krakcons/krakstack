---
slug: loading
path: /docs/loading
title: Chargement
description: Affichez un indicateur compact et un libellé visible et traduit pendant le chargement.
order: 4
locale: fr
section: components
type: reference
updatedAt: "2026-12-02"
---

# Chargement

Utilisez `Loading` dans une route en attente, une carte, un tableau ou une zone intégrée. La variante `inline` par défaut n’impose aucune hauteur minimale. Réservez `variant="centered"` à l’attente au niveau d’une route.

Définissez la langue de l’application avec `KrakstackProvider`, ou remplacez-la avec `locale`. Fournissez `label` pour un libellé propre à la tâche, ou personnalisez le message `loading` par langue. Une variante régionale exacte a priorité sur la langue de base ; les libellés intégrés sont en anglais et en français.

`className` cible le conteneur. L’indicateur affiche du texte, mais c’est à l’application de définir l’état `aria-busy` de la zone en cours de chargement.

Pour une installation par copie des sources, importez depuis `@/components/loading/react` ou `@/components/loading/html`. L’ancien chemin React `@/components/ui/loading` reste disponible.
