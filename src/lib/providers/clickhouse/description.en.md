# ClickHouse

Use `ClickHouseOperator` to install the upstream OCI chart `0.0.8`. This installs the operator, not a database.

<!-- service-setup -->

Use `KeeperCluster` for coordination and `ClickHouseCluster` for the database. Set `keeperClusterRef.name` on the database to the Keeper resource’s name. The reference defaults to the database’s namespace unless you specify another.

The chart does not publish a Helm values schema. The custom resources still have typed specs and Effect validators. See the [generated reference](https://github.com/krakcons/krakstack/blob/main/src/lib/providers/clickhouse/reference.generated.md).
