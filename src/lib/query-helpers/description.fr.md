# Outils de requête

Validez les filtres, le tri et la pagination avec les schémas Effect. Dans l’application, le tri reste un tableau structuré ; dans les paramètres HTTP, le codec l’encode sous une forme compacte comme `name,-createdAt`. Utilisez `PaginatedResponse(Item)` pour obtenir `{ data, meta }`.

`ListQuery` combine `FilterSchema`, `PaginationSchema` et le champ `sort` de `ViewSchema`. La disposition, le regroupement et la visibilité des colonnes restent des réglages d’affichage. Les modules `filter-button/schema`, `pagination/schema` et `view-button/schema` du paquet `@krak-stack/registry` sont utilisables sans charger de moteur de rendu.

<!-- service-setup -->

## Encodage HTTP

Passez `ListQuery` directement à `HttpApiEndpoint`. L’encodage omet les valeurs par défaut `page=0` et `pageSize=100`, et le décodage les rétablit. Un tableau de tri vide devient une chaîne vide ; un tri absent reste absent. Utilisez `SortParamFromString` ou `SortParamsFromString` pour convertir séparément un tri compact avec `Schema.encodeSync` ou `Schema.decodeUnknownSync`. Utilisez `FilterSchema` pour valider les filtres indépendamment du tri et de la pagination.

## Paramètres du routeur

Utilisez `ListQueryStandard` pour valider les paramètres de recherche de chaque route. Vous pouvez omettre les valeurs de pagination par défaut des URL générées avec `stripSearchParams` dans `__root.tsx`. Si les valeurs diffèrent selon les routes, limitez ce middleware aux routes qui partagent les mêmes valeurs par défaut. Les anciens noms `Query` sont toujours disponibles comme alias dépréciés.
