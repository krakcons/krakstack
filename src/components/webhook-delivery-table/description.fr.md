---
slug: webhook-delivery-table
path: /docs/webhook-delivery-table
title: Tableau des envois de webhooks
description: Consultez l’état des envois, les nouvelles tentatives et les données transmises.
order: 4
locale: fr
section: components
type: reference
createdAt: "2026-11-01"
updatedAt: "2026-12-02"
---

# Tableau des envois de webhooks

`WebhookDeliveryTable` affiche les envois, les détails des tentatives et les données JSON de l’envoi sélectionné. Après un échec, l’envoi reste affiché comme échoué jusqu’à la prochaine tentative. Transmettez uniquement les envois et les champs que la personne connectée peut consulter.

Fournissez la page actuelle dans `entries` et le nombre total de résultats dans `rowCount`. Utilisez `onStateChange` pour charger les résultats quand l’état du tableau change. Ajoutez `linksColumn` si votre application propose des liens associés aux envois. Les libellés français et anglais sont intégrés.

Après une installation du code source, importez le composant depuis `@/components/webhook-delivery-table/react`. Les anciens imports `@/services/webhooks/client/delivery-table` (source) et `@krak-stack/registry/webhooks/client` (paquet) restent disponibles.

Avec Effect UI HTML, traitez `QueryChanged` pour la recherche, les filtres et la pagination côté serveur. Fournissez `query`, les liens autorisés par identifiant et la page de résultats. Activez `canExport` uniquement si l’application traite `ExportRequested` en générant un CSV autorisé et correctement échappé.
