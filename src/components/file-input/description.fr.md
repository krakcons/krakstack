---
slug: file-input
path: /docs/file-input
title: Champ de sélection de fichiers
description: Choisissez un ou plusieurs fichiers dans une boîte de dialogue ou par glisser-déposer.
order: 4
locale: fr
section: components
type: reference
updatedAt: "2026-12-03"
---

# Champ de sélection de fichiers

`FileInput` est un champ contrôlé qui fonctionne sans bibliothèque de formulaires. L’utilisateur peut choisir un fichier dans la boîte de dialogue du système ou le déposer sur le sélecteur. Passez le `file` sélectionné au composant pour afficher son nom, son type et sa taille. Activez `canClear` pour afficher une action de suppression en mode fichier unique.

## Fichiers multiples et aperçus d’images

Pour la sélection multiple, passez `multiple`, `files` et `onFilesChange`. Les nouveaux fichiers sont ajoutés à la liste et chacun peut être retiré séparément. Utilisez la liste contrôlée pour préparer le téléversement : le champ natif est réinitialisé après chaque sélection multiple.

Pour une seule image, passez `image={{ alt, width, height, src }}`. La propriété facultative `src` permet d’afficher une image enregistrée jusqu’à ce que l’utilisateur choisisse un nouveau fichier.

## Validation et langue

`accept` guide la boîte de dialogue native, mais ne valide pas les fichiers. L’utilisateur peut également les déposer. Validez leur taille et leur type dans l’application et sur le serveur. Le sélecteur ne lance aucun téléversement.

Les libellés français et anglais suivent `KrakstackProvider`, sauf si vous indiquez `locale`. Utilisez `messages` avec des clés de langue pour personnaliser les libellés des actions.
