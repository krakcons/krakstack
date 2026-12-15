---
slug: query-helpers
locale: fr
title: "Outils de requête"
description: "Validez les filtres, le tri et la pagination avec les schémas Effect."
section: libraries
order: 630
type: reference
install:
  registryItem: query-helpers
  packages: ["@krak-stack/registry", "effect@^4.2.0"]
  imports: { "@/lib/query": "@krak-stack/registry/query" }
---

# Outils de requête

Validez les filtres, le tri et la pagination avec les schémas Effect. Dans l’application, le tri reste un tableau structuré ; dans les paramètres HTTP, le codec l’encode sous une forme compacte comme `name,-createdAt`. Utilisez `PaginatedResponse(Item)` pour obtenir `{ data, meta }`.

<!-- service-setup -->

## Encodage HTTP

Passez `Query` directement à `HttpApiEndpoint`. L’encodage omet les valeurs par défaut `page=0` et `pageSize=100`, et le décodage les rétablit. Un tableau de tri vide devient une chaîne vide ; un tri absent reste absent. Utilisez `SortParamFromString` ou `SortParamsFromString` pour convertir séparément un tri compact avec `Schema.encodeSync` ou `Schema.decodeUnknownSync`.

## Paramètres du routeur

Utilisez `QueryStandard` pour valider les paramètres de recherche de chaque route. Vous pouvez omettre les valeurs de pagination par défaut des URL générées avec `stripSearchParams` dans `__root.tsx`. Si les valeurs diffèrent selon les routes, limitez ce middleware aux routes qui partagent les mêmes valeurs par défaut.
