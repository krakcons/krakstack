# Percona Server for MySQL

Use `PerconaOperator` to install the `ps-operator` chart at version `1.2.0`. This installs the operator for Percona Server for MySQL, not the separate Percona XtraDB Cluster operator or a database.

<!-- service-setup -->

Once the operator and CRD are installed, use `PerconaServerMySQL` to declare a database in a namespace the operator watches. Plan persistent storage, credentials, and backups before deploying a database.

The operator chart does not publish a Helm values schema. The database resource has a typed `PerconaServerMySQLSpec` and a `PerconaServerMySQLSpecSchema` validator. See the [generated reference](https://github.com/krakcons/krakstack/blob/main/src/lib/providers/percona/reference.generated.md).
