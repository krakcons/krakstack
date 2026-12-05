---
slug: asset-table
path: /docs/asset-table
title: Tableau de fichiers
description: Parcourir et gérer les métadonnées des fichiers.
order: 24
locale: fr
section: components
type: reference
createdAt: "2026-12-05"
updatedAt: "2026-12-05"
---

# Tableau de fichiers

`AssetTable` affiche le nom, le type MIME, la taille et les dates des fichiers. Fournissez des entrées contenant `id`, `name`, `mimeType`, `byteSize`, `createdAt` et `updatedAt`. Les dates sont des valeurs `Date`. La recherche, le tri et la pagination s'appliquent aux lignes fournies.

Passez `status` pour signaler le chargement, une erreur ou une liste vide. Les actions d'aperçu, de téléchargement, de remplacement, de suppression et de suppression groupée s'affichent uniquement si vous fournissez les rappels correspondants.

L'application gère les autorisations, les confirmations, les liens signés et les modifications. Ne transmettez que les métadonnées que l'utilisateur est autorisé à voir, y compris lors d'un export CSV.
