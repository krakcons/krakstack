---
slug: form
path: /docs/form
title: "Formulaire"
description: "Composez des formulaires React avec TanStack Form et les champs KrakStack."
order: 4
locale: fr
section: components
type: reference
---

# Formulaire

## HTML Effect UI

Importez `Form` et `SubmitForm` depuis `@krak-stack/registry/form/html`.
Décrivez les groupes et les champs dans `props.groups` et enveloppez les
valeurs initiales avec `Redacted.make`. Fournissez le validateur Standard
Schema et l’effet de sauvegarde via `SubmitForm.layerFromSchema`. L’effet
reçoit les valeurs décodées. Le premier segment du chemin d’une erreur
identifie le champ; les autres erreurs s’affichent au niveau du formulaire.
Utilisez un nom unique de premier niveau pour chaque champ.

Les champs sont désactivés pendant la validation et l’enregistrement.
Un échec conserve le brouillon. `showReset` rétablit les dernières valeurs
enregistrées; `protectBeforeUnload` active l’avertissement natif du navigateur.
Les événements `DirtyChanged` et `Saved` permettent à l’application de gérer
la navigation interne ou de fermer une boîte de dialogue.

La version HTML propose des sélecteurs de fichier natifs, une liste à choix
simple et des cases à cocher pour le choix multiple, avec recherche locale
facultative. Elle ne fournit pas le hook React, la recherche distante ou
virtualisée, les rappels de fichier ni les emplacements React. Un fichier
effacé vaut `undefined`; une image effacée vaut `null`. Vérifiez la taille et
le contenu à part : `accept` n’est qu’une indication. Montez une nouvelle
instance avec une clé distincte pour changer de fiche.

## Vue d’ensemble

`useAppForm` compose des champs accessibles avec TanStack Form. Fournissez les valeurs initiales, les validateurs et la fonction de soumission dans l’application. Utilisez les champs intégrés pour les sélections et les fichiers, et activez la protection de navigation si les modifications non enregistrées doivent être conservées.
