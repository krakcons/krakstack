---
slug: localization
locale: fr
title: "Localisation"
description: "Résolvez la langue d’une requête HTTP et choisissez une traduction sans dépendre d’un fournisseur i18n."
section: libraries
order: 620
type: reference
install:
  registryItem: localization
---

# Localisation

Résolvez la langue d’une requête HTTP et choisissez une traduction sans dépendre d’un fournisseur i18n. Le middleware consulte le paramètre `locale`, l’en-tête `locale`, le témoin `locale`, puis `Accept-Language`. Une variante comme `fr-CA` peut utiliser une traduction `fr`.

<!-- service-setup -->
