---
slug: webhook-delivery-table
path: /docs/webhook-delivery-table
title: Tableau des livraisons de webhooks
description: Consultez l’état des livraisons, les nouvelles tentatives et les charges utiles JSON.
order: 751
locale: fr
section: components
type: reference
---

# Tableau des livraisons de webhooks

Fournissez une page de livraisons et le nombre total de résultats. Les deux interfaces utilisent DataTable. React transmet la requête via `onStateChange`; Effect UI HTML émet `QueryChanged` avec `page`, `pageSize`, `globalFilter`, `filters` et `sort`. Utilisez cette requête pour récupérer les résultats autorisés et les transmettre au tableau.

Ne transmettez que les champs que la personne peut consulter. React exporte la page affichée. Pour HTML, activez `canExport` seulement si l’hôte traite `ExportRequested` avec un export autorisé. Consultez le [guide des webhooks](/docs/webhooks) pour configurer les livraisons et les nouvelles tentatives.
