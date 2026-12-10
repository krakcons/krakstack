---
slug: csv-column-mapper
path: /docs/csv-column-mapper
title: Association des colonnes CSV
description: Associez les colonnes CSV aux champs avant de prévisualiser un import.
order: 5
locale: fr
section: components
type: reference
createdAt: "2026-12-10"
updatedAt: "2026-12-10"
---

# Association des colonnes CSV

Chaque ligne affiche une colonne source numérotée, son en-tête et, si possible, un exemple sur une ligne distincte. Dans **Importer dans**, choisissez un champ de destination ou sélectionnez **— Ignorer —** pour exclure la colonne. Si le champ est déjà utilisé, son association est déplacée vers la ligne sélectionnée. Si les deux lignes ont déjà une association, celles-ci sont échangées.

Fournissez les colonnes dans l’ordre du fichier CSV. Utilisez `header` pour la cellule de la première ligne et `sample` pour un exemple tiré d’une ligne suivante. Si la première ligne contient des données, sa cellule sert d’exemple. La valeur contrôlée contient `hasHeader` et un objet `columns` qui associe les identifiants des champs aux indices des colonnes, à partir de zéro. Les champs sans association sont omis.

La propriété `required` affiche un avertissement lorsqu’un champ obligatoire n’a pas d’association. L’application analyse le fichier CSV, initialise les associations, valide les champs obligatoires et applique les associations à l’import. Utilisez les composants Select et Checkbox de shadcn basés sur Base UI. Les libellés suivent `KrakstackProvider`; utilisez `locale` ou `messages` pour les remplacer.
