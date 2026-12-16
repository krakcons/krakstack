# ClickHouse

Utilisez `ClickHouseOperator` pour installer le chart OCI amont `0.0.8`. Ce chart installe l’opérateur, pas une base de données.

<!-- service-setup -->

Utilisez `KeeperCluster` pour la coordination et `ClickHouseCluster` pour la base de données. Indiquez le nom de la ressource Keeper dans `keeperClusterRef.name`. Sauf indication contraire, la référence utilise l’espace de noms de la base de données.

Le chart ne publie pas de schéma pour ses valeurs Helm. Les ressources personnalisées disposent néanmoins de spécifications typées et de validateurs Effect. Consultez la [référence générée (en anglais)](https://github.com/krakcons/krakstack/blob/main/src/lib/providers/clickhouse/reference.generated.md).
