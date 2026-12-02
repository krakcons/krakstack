---
slug: editing-locale-switcher
path: /docs/editing-locale-switcher
title: Sélecteur de langue de modification
description: Choisissez la langue du contenu à modifier dans un formulaire multilingue.
order: 4
locale: fr
section: components
type: reference
---

# Sélecteur de langue de modification

Utilisez `EditingLocaleSwitcher` lorsque la langue du contenu à modifier peut différer de celle de l’interface. Utilisez `value` et `onValueChange` pour sélectionner l’entrée à modifier dans vos traductions. Le sélecteur ne change pas la langue de l’application et ne modifie pas les données enregistrées.

Utilisez `KrakstackProvider` ou passez directement `locale` et `locales`. Les noms des langues de modification peuvent être traduits dans la langue de l’interface. Fournissez `messages` pour ajouter ou personnaliser les libellés.
