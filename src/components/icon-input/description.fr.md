---
slug: icon-input
path: /docs/icon-input
title: Sélecteur d’icône
description: Recherchez dans une collection Iconify et choisissez une icône par son nom.
order: 4
locale: fr
section: components
type: reference
updatedAt: "2026-12-02"
---

# Sélecteur d’icône

`IconInput` est un sélecteur contrôlé pour une collection [Iconify](https://icon-sets.iconify.design/). Il utilise `lucide` par défaut ; passez `collection` pour choisir une autre collection. `value` et `onValueChange` utilisent le nom de l’icône sans le préfixe de la collection, par exemple `circle-help`.

## Recherche

La saisie envoie la recherche et le nom de la collection à Iconify. La liste virtualise les résultats et permet la navigation au clavier. Une recherche vide affiche une invitation à saisir du texte et un lien vers la collection.

## Langue

Les libellés français et anglais suivent `KrakstackProvider`, sauf si vous indiquez `locale`. Pour les personnaliser, passez `messages` avec des clés de langue. Une variante exacte comme `fr-CA` prime sur la langue de base `fr`. L’anglais sert de langue de repli pour les langues non prises en charge.
