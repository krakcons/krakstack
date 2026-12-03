---
slug: effect-form
path: /docs/effect-form
title: "Formulaire Effect"
description: "Composez des formulaires validés à partir de schémas Effect."
order: 4
locale: fr
section: components
type: reference
---

# Formulaire Effect

## HTML Effect UI

Utilisez `EffectForm` depuis `@krak-stack/registry/effect-form/html` et
fournissez `layerFromEffectSchema(schema, save)`. Le schéma valide et décode
le brouillon avant l’exécution de l’effet de sauvegarde. L’envoi est désactivé
tant que le brouillon n’a pas changé. Une sauvegarde réussie établit la
nouvelle référence. Utilisez `dirtyOnly: false` pour autoriser un envoi sans
modification.

La version HTML reprend les [champs de `Form`](/fr/docs/form), sans
`FormBuilder`, atomes ou adaptateurs React. Elle valide à l’envoi et utilise
des contrôles natifs avec une recherche locale. Les échecs affichent un
message générique, sauf si l’application fournit un `formatError` destiné à
l’affichage. Les statuts HTTP ne sont pas localisés automatiquement.

## Vue d’ensemble

Utilisez les champs KrakStack avec `@lucas-barake/effect-form-react`. Le schéma définit les valeurs et la validation ; l’application fournit le traitement de la soumission. Présentez les erreurs par champ lorsque c’est possible et affichez un message général pour les autres échecs.
