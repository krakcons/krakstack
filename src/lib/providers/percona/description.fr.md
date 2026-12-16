# Percona Server for MySQL

Utilisez `PerconaOperator` pour installer le chart `ps-operator` en version `1.2.0`. Il installe l’opérateur de Percona Server for MySQL, pas celui de Percona XtraDB Cluster ni une base de données.

<!-- service-setup -->

Une fois l’opérateur et la CRD installés, utilisez `PerconaServerMySQL` pour déclarer une base dans un espace de noms surveillé par l’opérateur. Prévoyez le stockage persistant, les identifiants et les sauvegardes avant de déployer la base.

Le chart de l’opérateur ne publie pas de schéma pour ses valeurs Helm. La ressource de base de données fournit le type `PerconaServerMySQLSpec` et le validateur `PerconaServerMySQLSpecSchema`. Consultez la [référence générée (en anglais)](https://github.com/krakcons/krakstack/blob/main/src/lib/providers/percona/reference.generated.md).
